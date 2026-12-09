import { readdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicRoot = path.join(root, "public");
const webRoot = path.join(publicRoot, "web-media");
const imageExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".svg",
  ".avif",
  ".bmp",
  ".tif",
  ".tiff",
]);
const videoExtensions = new Set([".mp4", ".webm", ".m4v", ".ogv"]);

function listFiles(directory, extensions) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return listFiles(fullPath, extensions);
      return extensions.has(path.extname(entry.name).toLowerCase()) ? [fullPath] : [];
    })
    .map((fullPath) => publicUrl(fullPath))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function publicUrl(fullPath, baseDirectory = webRoot) {
  const encodedPath = path
    .relative(baseDirectory, fullPath)
    .split(path.sep)
    .map((segment) => encodeURI(segment).replace(/#/g, "%23").replace(/\?/g, "%3F"))
    .join("/");
  return `/${encodedPath}`;
}

function listVideos(directory) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return listVideoFiles(fullPath);
      return videoExtensions.has(path.extname(entry.name).toLowerCase()) ? [fullPath] : [];
    })
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((fullPath) => {
      const posterPath = path.join(
        videoRoot,
        "posters",
        `${path.basename(fullPath, path.extname(fullPath))}.webp`
      );
      const probe = spawnSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-select_streams",
          "v:0",
          "-show_entries",
          "stream=width,height",
          "-of",
          "csv=s=x:p=0",
          fullPath,
        ],
        { encoding: "utf8", windowsHide: true }
      );
      const [width, height] = (probe.stdout ?? "")
        .trim()
        .split("x")
        .map(Number);

      return {
        src: publicUrl(fullPath),
        poster: existsSync(posterPath) ? publicUrl(posterPath) : null,
        width: Number.isFinite(width) && width > 0 ? width : null,
        height: Number.isFinite(height) && height > 0 ? height : null,
      };
    });
}

function listReels() {
  const reelDirectory = path.join(publicRoot, "videos", "Reel");
  if (!existsSync(reelDirectory)) return [];

  return readdirSync(reelDirectory, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        videoExtensions.has(path.extname(entry.name).toLowerCase())
    )
    .map((entry) => ({
      src: publicUrl(path.join(reelDirectory, entry.name), publicRoot),
      poster: null,
      width: null,
      height: null,
      preload: "metadata",
    }))
    .sort((a, b) => a.src.localeCompare(b.src, undefined, { numeric: true }));
}

function listVideoFiles(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listVideoFiles(fullPath);
    return videoExtensions.has(path.extname(entry.name).toLowerCase()) ? [fullPath] : [];
  });
}

function listGroups(directory, extensions, excludedNames = new Set()) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !excludedNames.has(entry.name))
    .map((entry) => ({
      name: entry.name,
      images: listFiles(path.join(directory, entry.name), extensions),
    }))
    .filter((group) => group.images.length > 0);
}

let duplicatesRemoved = 0;

function dedupeGroups(groups) {
  const seen = new Set();
  return groups.map((group) => ({
    ...group,
    images: group.images.filter((image) => {
      const filePath = path.join(
        webRoot,
        ...new URL(image, "http://localhost")
          .pathname.split("/")
          .filter(Boolean)
          .map(decodeURIComponent)
      );
      const hash = createHash("sha256").update(readFileSync(filePath)).digest("hex");
      if (seen.has(hash)) {
        duplicatesRemoved += 1;
        return false;
      }
      seen.add(hash);
      return true;
    }),
  })).filter((group) => group.images.length > 0);
}

const mediaRoot = webRoot;
const graphicsRoot = path.join(mediaRoot, "images", "creatives_and_graphic");
const photographyRoot = path.join(mediaRoot, "images", "photography");
const videoRoot = path.join(mediaRoot, "videos");
const graphicsProjectsRoot = path.join(graphicsRoot, "creative-projects");
const videoDirectories = [
  ...new Set([
    "intro",
    "meme",
    "music-merging",
    "setups-performance",
    "vfas",
    "motion-graphics",
    "full-videos",
    ...(existsSync(videoRoot)
      ? readdirSync(videoRoot, { withFileTypes: true })
          .filter((entry) => entry.isDirectory() && entry.name !== "posters")
          .map((entry) => entry.name)
      : []),
  ]),
];
const resumeFiles = listFiles(path.join(webRoot, "documents"), new Set([".pdf"]));
const illustratorArtwork = listFiles(
  path.join(graphicsRoot, "illustrator"),
  imageExtensions
);

const projectGroups = dedupeGroups(
  listGroups(graphicsProjectsRoot, imageExtensions, new Set(["public"]))
);

const basicPhotography = dedupeGroups(
  listGroups(path.join(photographyRoot, "basic"), imageExtensions)
);
const creativePhotography = dedupeGroups(
  listGroups(path.join(photographyRoot, "Creativity"), imageExtensions)
);

const manifest = {
  logos: listFiles(path.join(mediaRoot, "images", "LOGOS"), imageExtensions),
  graphics: {
    branding: listFiles(path.join(graphicsRoot, "branding"), imageExtensions),
    moviePosters: listFiles(path.join(graphicsRoot, "movie-poster"), imageExtensions),
    thumbnails: listFiles(path.join(graphicsRoot, "youtube-thumbnail"), imageExtensions),
    socialMedia: listFiles(path.join(graphicsRoot, "social-media"), imageExtensions),
    posters: listFiles(path.join(graphicsRoot, "poster"), imageExtensions),
    illustratorArtwork,
    projects: projectGroups,
  },
  photography: {
    basic: basicPhotography,
    creative: creativePhotography,
  },
  videos: {
    ...Object.fromEntries(
      videoDirectories.map((directory) => [
        directory,
        listVideos(path.join(videoRoot, directory)),
      ])
    ),
    reels: listReels(),
  },
  resume: resumeFiles[0] ?? null,
};

const output = `export const mediaManifest = ${JSON.stringify(manifest, null, 2)} as const;\n`;
const outputPath = path.join(root, "src", "data", "mediaManifest.ts");
writeFileSync(outputPath, output);
console.log(
  `Generated ${path.relative(root, outputPath)} from public media assets; removed ${duplicatesRemoved} duplicate photography/project references.`
);
