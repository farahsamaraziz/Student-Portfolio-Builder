import React, { useEffect, useState } from "react";
import ProjectCard from "../components/ProjectCard";
import { getProjects } from "../api/api";

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProjects = async (query) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getProjects(query ? { search: query } : {});
      setProjects(data.data);
    } catch (err) {
      setError("Couldn't reach the showcase server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProjects(search);
  };

  return (
    <main className="page">
      <section className="hero">
        <p className="hero__eyebrow">FLIGHT MANIFEST · {new Date().getFullYear()}</p>
        <h1 className="hero__title">
          Every internship
          <br />
          deserves a <span className="hero__accent">launch pad.</span>
        </h1>
        <p className="hero__subtitle">
          Browse the projects interns have shipped this cycle, or add your own to the manifest and
          generate a link recruiters can open in one tap.
        </p>
        <form className="hero__search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search by title, tag, or keyword…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn--primary" type="submit">
            Search
          </button>
        </form>
      </section>

      <section className="grid-section">
        <div className="grid-section__header">
          <h2>Manifest</h2>
          <span className="grid-section__count">{projects.length} projects</span>
        </div>

        {loading && <p className="state-msg">Loading the manifest…</p>}
        {!loading && error && <p className="state-msg state-msg--error">{error}</p>}
        {!loading && !error && projects.length === 0 && (
          <div className="empty-state">
            <p>No projects on the manifest yet.</p>
            <p className="empty-state__sub">Be the first intern to launch one.</p>
          </div>
        )}

        <div className="ticket-grid">
          {projects.map((project, i) => (
            <ProjectCard key={project._id} project={project} index={i} />
          ))}
        </div>
      </section>
    </main>
  );
}
