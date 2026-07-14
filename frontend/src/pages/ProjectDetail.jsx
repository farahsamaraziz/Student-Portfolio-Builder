import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import ShareModal from "../components/ShareModal";
import { deleteProject, getProjectById } from "../api/api";

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [showShare, setShowShare] = useState(false);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getProjectById(id);
        setProject(data.data);
      } catch {
        setError("This project could not be found.");
      }
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Remove this project from the manifest? This cannot be undone.")) return;
    await deleteProject(id);
    navigate("/");
  };

  if (error) return <main className="page"><p className="state-msg state-msg--error">{error}</p></main>;
  if (!project) return <main className="page"><p className="state-msg">Loading…</p></main>;

  const images = project.images || [];

  return (
    <main className="page">
      <Link to="/" className="back-link">
        ← Back to manifest
      </Link>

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

          <div className="detail__actions">
            <button className="btn btn--primary" onClick={() => setShowShare(true)}>
              Share project
            </button>
            <button className="btn btn--ghost" onClick={() => navigate(`/editor/${project._id}`)}>
              Edit
            </button>
            <button className="btn btn--danger" onClick={handleDelete}>
              Delete
            </button>
          </div>
        </div>
      </div>

      {showShare && <ShareModal shareUrl={project.shareUrl} onClose={() => setShowShare(false)} />}
    </main>
  );
}
