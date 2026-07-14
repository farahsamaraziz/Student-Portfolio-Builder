import React from "react";
import { Link } from "react-router-dom";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

export default function ProjectCard({ project, index }) {
  const cover = project.images && project.images[0];
  const serial = String(index + 1).padStart(3, "0");

  return (
    <Link to={`/project/${project._id}`} className="ticket">
      <div className="ticket__image">
        {cover ? (
          <img src={cover.url} alt={project.title} loading="lazy" />
        ) : (
          <div className="ticket__placeholder">No image</div>
        )}
        <span className="ticket__serial">NO. {serial}</span>
      </div>

      <div className="ticket__perforation" aria-hidden="true" />

      <div className="ticket__body">
        <h3 className="ticket__title">{project.title}</h3>
        <p className="ticket__author">
          {project.internName}
          {project.role ? ` · ${project.role}` : ""}
        </p>
        <p className="ticket__desc">{project.description}</p>

        {project.tags && project.tags.length > 0 && (
          <div className="ticket__tags">
            {project.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="ticket__footer">
          <span>LAUNCHED {formatDate(project.createdAt)}</span>
          <span className="ticket__status">● LIVE</span>
        </div>
      </div>
    </Link>
  );
}
