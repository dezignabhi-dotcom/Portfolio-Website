import { mediaManifest } from "../data/mediaManifest";

type VideoAsset = {
  readonly src: string;
  readonly poster: string | null;
  readonly width: number | null;
  readonly height: number | null;
  readonly preload?: "none" | "metadata";
};
type VideoItem = {
  id: string;
  title: string;
  category: string;
  description?: string;
  assets: readonly VideoAsset[];
};

const videoDetails: Record<string, { title: string; description: string }> = {
  "INTRO 01.mp4": {
    title: "Illuminated Display — Intro",
    description:
      "A presenter introduces a multi-panel display, with close framing that draws attention to its construction and light strips.",
  },
  "prt-2886-A-458-MTV 5 SETUP-MTV-.mp4": {
    title: "Glassware Setup — Monochrome Cut",
    description:
      "A black-and-white product sequence studies the glass components and assembly through measured, detail-led shots.",
  },
  "prt-2890-A-459-MTV 5 SETUP-MTV-.mp4": {
    title: "Glassware Handling — Close-Up Edit",
    description:
      "Close handling shots focus on the shape and finish of a glass piece, keeping the product details in view.",
  },
  "FINAL PERFORMANCE WITH BGM (1).mp4": {
    title: "Light & Smoke — Performance Cut",
    description:
      "Colored LEDs and drifting smoke frame the setup in a moody product sequence paced to music.",
  },
  "final performance with bgm.mp4": {
    title: "Decorative HMD — Performance Edit",
    description:
      "A vertical product study pairs a detailed HMD close-up with rising smoke and a warm, patterned backdrop.",
  },
  "FINAL VIEW WITH BGM (1).mp4": {
    title: "Final Product Display — Setup Edit",
    description:
      "A hand arranges several product pieces on a tabletop, bringing the setup together in a clear final view.",
  },
  "prt-158-R-38-30-05-2026-full_setup_of_R-38-30-05-2026_spiwood.mp4": {
    title: "R-38 Spiwood — Complete Setup",
    description:
      "A full R-38 setup sequence presents the complete arrangement, finish and supporting details.",
  },
  "prt-178-R-45-02-06-2026-full_setup_of_R-45-02-06-2026_zafira_gold.mp4": {
    title: "R-45 Zafira Gold — Complete Setup",
    description:
      "A detailed setup edit highlights the Zafira Gold configuration and its finished product presentation.",
  },
  "prt-320-R-136-16-06-2026-full_setup_R-136-16-06-2026.mp4": {
    title: "R-136 — Full Setup",
    description:
      "A complete R-136 product setup is shown through close details and a paced overview.",
  },
  "prt-341-R-137-17-06-2026-full_setup_R-137-17-06-2026.mp4": {
    title: "R-137 — Full Setup",
    description:
      "A full R-137 setup sequence focuses on assembly, presentation and the final visual arrangement.",
  },
  "SETUP FINAL VIEW WITH BGM.mp4": {
    title: "Final Setup — Music Edit",
    description:
      "The final product arrangement is presented in a polished music-led setup edit.",
  },
  "CORE_ONE_VOICE_OVER_EDITED_BY_ABHISHEK_SIR.mp4": {
    title: "Core One — Voice-over Product Demo",
    description:
      "A presenter lays out the product and accessories in a direct demonstration, supported by voice-over-led pacing.",
  },
  "Gen X bowl voice over Abhishek sir.mp4": {
    title: "Gen X Bowl — Voice-over Demo",
    description:
      "A presenter brings the bowl and related pieces into view in a straightforward, product-focused walkthrough.",
  },
  "Hookah Water Pressure & Splashing Explained VFAS -3.mp4": {
    title: "Hookah Water Pressure & Splashing",
    description:
      "An explanatory VFAS edit explores water pressure and splashing in a hookah setup, using close product views.",
  },
  "ISTANBUL KI SHAAM-HUKSHA.mp4": {
    title: "Istanbul at Dusk — Huksha",
    description:
      "A vertical night-time city sequence follows waterfront lights, the bridge and their reflections across the water.",
  },
  "Kab 1kg coal, 1kg coal nahi… commitment lagne lagta hai_” 😄.mp4": {
    title: "One Kilo of Coal — A Playful Product Moment",
    description:
      "A presenter-led coal moment uses a conversational Hindi caption and an easy, social-first rhythm.",
  },
  "SAMPLE 01.mp4": {
    title: "Product Demonstration — Sample Cut",
    description:
      "A presenter shows two small product pieces against a colorful shop display, with close framing and showroom lighting.",
  },
  "loading bar_1080p60.mp4": {
    title: "Loading Bar — Motion Study",
    description:
      "A percentage bar fills across a neon grid, using restrained movement and a crisp, loop-friendly composition.",
  },
};

function individualItems(
  assets: readonly VideoAsset[],
  category: string
): VideoItem[] {
  return assets.map((asset) => {
    const filename = decodeURIComponent(asset.src.split("/").pop() ?? asset.src);
    const details = videoDetails[filename];
    if (!details) {
      throw new Error(`Add a title and description for video "${filename}".`);
    }

    return {
      id: asset.src,
      category,
      ...details,
      assets: [asset],
    };
  });
}

const videoItems: VideoItem[] = [
  ...individualItems(mediaManifest.videos.intro, "Intro"),
  ...individualItems(mediaManifest.videos["music-merging"], "Music merging"),
  ...individualItems(
    mediaManifest.videos["setups-performance"],
    "Setups & performance"
  ),
  ...individualItems(mediaManifest.videos.vfas, "VFAS"),
  ...individualItems(
    mediaManifest.videos["motion-graphics"],
    "Motion graphics"
  ),
];

const reelItems: VideoItem[] = mediaManifest.videos.reels.map((asset) => {
  const filename = decodeURIComponent(asset.src.split("/").pop() ?? asset.src);

  return {
    id: asset.src,
    title: filename.replace(/\.[^.]+$/, ""),
    category: "Reel",
    assets: [asset],
  };
});

const VideoCardGrid = ({
  items,
  className = "video-grid",
}: {
  items: VideoItem[];
  className?: string;
}) => (
  <div className={className}>
    {items.map((item) => (
      <article className="video-card" key={item.id}>
        <div className="video-card-heading">
          <span>{item.category}</span>
          <span>
            {item.category === "Reel" ? "Reel preview" : "Project preview"}
          </span>
        </div>
        {item.assets.map((asset, index) => (
          <div
            className="video-player-wrap"
            key={asset.src}
            style={
              asset.width && asset.height
                ? { aspectRatio: `${asset.width} / ${asset.height}` }
                : undefined
            }
          >
            <video
              src={asset.src}
              poster={asset.poster ?? undefined}
              width={asset.width ?? undefined}
              height={asset.height ?? undefined}
              controls
              preload={asset.preload ?? "none"}
              playsInline
              aria-label={`${item.title}${item.assets.length > 1 ? `, version ${index + 1}` : ""}`}
            />
          </div>
        ))}
        <div className="video-card-copy">
          <h3>{item.title}</h3>
          {item.description && <p>{item.description}</p>}
        </div>
      </article>
    ))}
  </div>
);

const VideoEditing = () => {
  const unavailableFolders = [
    { name: "meme", count: mediaManifest.videos.meme.length },
    { name: "full-videos", count: mediaManifest.videos["full-videos"].length },
  ]
    .filter((folder) => folder.count === 0)
    .map((folder) => folder.name);

  return (
    <section className="section-shell video-section" id="video">
      <div className="section-kicker">05 / Video editing</div>
      <div className="section-heading-row">
        <h2 className="section-title">
          Motion with <span>meaning.</span>
        </h2>
        <p>
          Original edits built around rhythm, pacing and visual atmosphere.
          Explore the supplied projects with native playback controls.
        </p>
      </div>
      <div className="video-subsection">
        <div className="video-subsection-heading">
          <div>
            <span className="video-subsection-label">01 / Projects</span>
            <h3>Videos</h3>
          </div>
          <span className="video-subsection-count">
            {videoItems.length} projects
          </span>
        </div>
        <VideoCardGrid items={videoItems} />
      </div>
      <div className="video-subsection video-reels-subsection">
        <div className="video-subsection-heading">
          <div>
            <span className="video-subsection-label">02 / Short-form</span>
            <h3>Reels</h3>
          </div>
          <span className="video-subsection-count">
            {reelItems.length} reels
          </span>
        </div>
        <VideoCardGrid items={reelItems} className="video-grid reel-grid" />
      </div>
      {unavailableFolders.length > 0 && (
        <p className="video-archive-note">
          No video files were present in: {unavailableFolders.join(" and ")}.
        </p>
      )}
    </section>
  );
};

export default VideoEditing;
