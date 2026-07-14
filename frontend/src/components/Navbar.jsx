import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        <span className="navbar__mark">LD</span>
        <span>
          Launch Deck
          <small>Intern Project Showcase</small>
        </span>
      </Link>
      <button className="btn btn--primary" onClick={() => navigate("/editor")}>
        + New project
      </button>
    </header>
  );
}
