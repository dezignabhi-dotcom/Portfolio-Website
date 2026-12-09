import { useState } from "react";
import { mediaManifest } from "../data/mediaManifest";

type GraphicCategory =
  | "all"
  | "branding"
  | "moviePoster"
  | "youtubeThumbnail"
  | "socialMedia"
  | "poster"
  | "illustrator";

const categories: { key: GraphicCategory; label: string }[] = [
  { key: "all", label: "ALL" },
  { key: "branding", label: "Branding" },
  { key: "moviePoster", label: "Movie Poster" },
  { key: "youtubeThumbnail", label: "YouTube Thumbnail" },
  { key: "socialMedia", label: "Social Media" },
  { key: "poster", label: "Poster" },
  { key: "illustrator", label: "Illustrator" },
];

function displayName(path: string) {
  const filename = decodeURIComponent(path.split("/").pop() ?? path);
  return filename.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
}

const GraphicGallery = () => {
  const [activeCategory, setActiveCategory] =
    useState<GraphicCategory>("all");

  const categoryItems =
    activeCategory === "all"
      ? [
          ...mediaManifest.graphics.branding,
          ...mediaManifest.graphics.moviePosters,
          ...mediaManifest.graphics.thumbnails,
          ...mediaManifest.graphics.socialMedia,
          ...mediaManifest.graphics.posters,
          ...mediaManifest.graphics.illustratorArtwork,
        ]
      : activeCategory === "moviePoster"
        ? mediaManifest.graphics.moviePosters
        : activeCategory === "youtubeThumbnail"
          ? mediaManifest.graphics.thumbnails
        : activeCategory === "socialMedia"
          ? mediaManifest.graphics.socialMedia
          : activeCategory === "poster"
            ? mediaManifest.graphics.posters
            : activeCategory === "illustrator"
              ? mediaManifest.graphics.illustratorArtwork
              : mediaManifest.graphics.branding;
  const activeItems = Array.from(new Set(categoryItems));

  return (
    <section className="section-shell gallery-section" id="graphics">
      <div className="section-kicker">03 / Creative designs &amp; graphics</div>
      <div className="section-heading-row">
        <h2 className="section-title">
          Ideas made <span>visual.</span>
        </h2>
        <p>
          Graphic work gathered from the existing project folders—brand
          visuals, poster artwork, thumbnails and product campaigns.
        </p>
      </div>
      <div className="gallery-tabs" aria-label="Graphic work categories">
        {categories.map((category) => (
          <button
            type="button"
            className={activeCategory === category.key ? "active" : ""}
            aria-pressed={activeCategory === category.key}
            onClick={() => setActiveCategory(category.key)}
            key={category.key}
          >
            {category.label}
          </button>
        ))}
      </div>
      {activeItems.length > 0 ? (
        <div className="graphic-grid">
          {activeItems.map((image) => (
            <figure className="graphic-tile" key={image}>
              <a
                href={image}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open ${displayName(image)} image in a new tab`}
              >
                <img
                  src={image}
                  alt={displayName(image)}
                  loading="lazy"
                  decoding="async"
                />
              </a>
              <figcaption>{displayName(image)}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <p className="empty-gallery">
          No image files were found for this category in the supplied project.
        </p>
      )}

      <div className="project-archive">
        <div className="archive-heading">
          <div>
            <span className="eyebrow">From the existing creative folder</span>
            <h3>Product &amp; campaign projects</h3>
          </div>
          <span>{mediaManifest.graphics.projects.length} collections</span>
        </div>
        <div className="project-album-grid">
          {mediaManifest.graphics.projects.map((project) => (
            <details className="project-album" key={project.name}>
              <summary>
                <img
                  src={project.images[0]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <strong>{project.name}</strong>
                  <small>{project.images.length} images · View collection</small>
                </span>
                <i aria-hidden="true">+</i>
              </summary>
              <div className="album-images">
                {project.images.map((image) => (
                  <a
                    href={image}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Open ${project.name} project image in a new tab`}
                    key={image}
                  >
                    <img
                      src={image}
                      alt={`${project.name} project`}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GraphicGallery;
