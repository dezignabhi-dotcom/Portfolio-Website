import {
  copyFileSync,
  createReadStream,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const reelAssetsDirectory = path.join(projectRoot, "public", "videos", "Reel");
const compatibleReelAssetsDirectory = path.join(
  projectRoot,
  "public",
  "web-media",
  "videos",
  "Reel"
);
const reelVideoExtensions = new Set([".mp4"]);

function getReelVideoFiles(): string[] {
  if (!existsSync(reelAssetsDirectory)) {
    throw new Error(
      `Local Reel videos are required at "${reelAssetsDirectory}" for this build.`
    );
  }

  const files = readdirSync(reelAssetsDirectory, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        reelVideoExtensions.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => entry.name);

  if (files.length === 0) {
    throw new Error(`No Reel video files were found in "${reelAssetsDirectory}".`);
  }

  return files;
}

function getReelAssetPath(filename: string): string {
  const compatiblePath = path.join(compatibleReelAssetsDirectory, filename);
  return existsSync(compatiblePath)
    ? compatiblePath
    : path.join(reelAssetsDirectory, filename);
}

function localReelAssets(): Plugin {
  let buildOutputDirectory: string | undefined;

  return {
    name: "local-reel-assets",
    configResolved(config) {
      if (config.command === "build") {
        buildOutputDirectory = path.resolve(
          config.root,
          config.build.outDir,
          "videos",
          "Reel"
        );
      }
    },
    configureServer(server) {
      const reelFiles = new Set(getReelVideoFiles());

      server.middlewares.use("/videos/Reel", (request, response, next) => {
        if (request.method !== "GET" && request.method !== "HEAD") {
          return next();
        }

        let filename: string;
        try {
          filename = decodeURIComponent(
            new URL(request.url ?? "/", "http://localhost").pathname.replace(
              /^\/+/,
              ""
            )
          );
        } catch {
          response.writeHead(400);
          response.end();
          return;
        }

        if (!reelFiles.has(filename)) {
          return next();
        }

        const filePath = getReelAssetPath(filename);
        const fileSize = statSync(filePath).size;
        const rangeHeader = request.headers.range;
        let start = 0;
        let end = fileSize - 1;
        const rejectRange = (): void => {
          response.writeHead(416, {
            "Content-Range": `bytes */${fileSize}`,
          });
          response.end();
        };

        if (rangeHeader) {
          const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
          if (!range || (!range[1] && !range[2])) {
            rejectRange();
            return;
          }

          if (!range[1]) {
            start = Math.max(fileSize - Number(range[2]), 0);
          } else {
            start = Number(range[1]);
            if (range[2]) {
              end = Math.min(Number(range[2]), fileSize - 1);
            }
          }

          if (
            !Number.isSafeInteger(start) ||
            !Number.isSafeInteger(end) ||
            start >= fileSize ||
            start > end
          ) {
            rejectRange();
            return;
          }
        }

        response.writeHead(rangeHeader ? 206 : 200, {
          "Accept-Ranges": "bytes",
          "Content-Length": String(end - start + 1),
          "Content-Type": "video/mp4",
          ...(rangeHeader
            ? { "Content-Range": `bytes ${start}-${end}/${fileSize}` }
            : {}),
        });

        if (request.method === "HEAD") {
          response.end();
          return;
        }

        createReadStream(filePath, { start, end })
          .on("error", next)
          .pipe(response);
      });
    },
    closeBundle() {
      if (!buildOutputDirectory) {
        return;
      }

      mkdirSync(buildOutputDirectory, { recursive: true });
      for (const filename of getReelVideoFiles()) {
        copyFileSync(
          getReelAssetPath(filename),
          path.join(buildOutputDirectory, filename)
        );
      }
    },
  };
}

export default defineConfig({
  publicDir: "public/web-media",
  plugins: [react(), localReelAssets()],
});
