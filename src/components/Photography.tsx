import { useState } from "react";
import { mediaManifest } from "../data/mediaManifest";

type PhotographyCategory = "basic" | "creative";

function folderTitle(name: string) {
  return name
    .replace(/mkdir$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const Photography = () => {
  const [activeCategory, setActiveCategory] =
    useState<PhotographyCategory>("basic");
  const collections = mediaManifest.photography[activeCategory];

  return (
    <section className="section-shell photography-section" id="photography">
      <div className="section-kicker">04 / Photography</div>
      <div className="section-heading-row">
        <h2 className="section-title">
          Still life, <span>in focus.</span>
        </h2>
        <p>
          Product and creative image studies shaped by light, texture and
          composition, preserving the character of every original collection.
        </p>
      </div>
      <div className="gallery-tabs" aria-label="Photography categories">
        <button
          type="button"
          className={activeCategory === "basic" ? "active" : ""}
          aria-pressed={activeCategory === "basic"}
          onClick={() => setActiveCategory("basic")}
        >
          Basic
        </button>
        <button
          type="button"
          className={activeCategory === "creative" ? "active" : ""}
          aria-pressed={activeCategory === "creative"}
          onClick={() => setActiveCategory("creative")}
        >
          Creative
        </button>
      </div>
      <div className="photo-collection-grid">
        {collections.map((collection) => (
          <details className="photo-collection" key={collection.name}>
            <summary>
              <img
                src={collection.images[0]}
                alt=""
                loading="lazy"
                decoding="async"
              />
              <span>
                <small>{activeCategory === "basic" ? "Basic" : "Creative"}</small>
                <strong>{folderTitle(collection.name)}</strong>
                <em>{collection.images.length} images</em>
              </span>
              <i aria-hidden="true">+</i>
            </summary>
            <div className="album-images photo-album-images">
              {collection.images.slice(1).map((image) => (
                <a
                  href={image}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${folderTitle(collection.name)} photography image in a new tab`}
                  key={image}
                >
                  <img
                    src={image}
                    alt={`${folderTitle(collection.name)} photography`}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
};

export default Photography;
