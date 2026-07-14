import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProjectByShareId } from "../api/api";

export default function SharedProject() {
  const { shareId } = useParams();
  const [project, setProject] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getProjectByShareId(shareId);
        setProject(data.data);
      } catch {
        setError("This link is invalid or the project is no longer published.");
      }
    })();
  }, [shareId]);

  if (error) return <main className="page"><p className="state-msg state-msg--error">{error}</p></main>;
  if (!project) return <main className="page"><p className="state-msg">Loading…</p></main>;

  const images = project.images || [];

  return (
    <main className="page">
      <div className="shared-banner">
        <span className="navbar__mark">LD</span> Shared via Launch Deck
      </div>

      <div className="detail">
        <div className="detail__gallery">
          <div className="detail__main-image">
            {images.length ? (
              <img src={images[activeImage].url} alt={project.title} />
            ) : (
              <div className="ticket__placeholder">No image provided</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="detail__thumbs">
              {images.map((img, i) => (
                <button
                  key={img.filename}
                  className={`detail__thumb ${i === activeImage ? "detail__thumb--active" : ""}`}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={img.url} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail__info">
          <p className="hero__eyebrow">PROJECT FILE</p>
          <h1>{project.title}</h1>
          <p className="detail__author">
            {project.internName}
            {project.role ? ` · ${project.role}` : ""}
          </p>

          {project.tags?.length > 0 && (
            <div className="ticket__tags detail__tags">
              {project.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}

          <p className="detail__description">{project.description}</p>

          <div className="detail__links">
            {project.githubLink && (
              <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                View code
              </a>
            )}
            {project.liveLink && (
              <a href={project.liveLink} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                View live demo
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
