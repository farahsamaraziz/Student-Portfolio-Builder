import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Editor from "./pages/Editor";
import ProjectDetail from "./pages/ProjectDetail";
import SharedProject from "./pages/SharedProject";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="/editor/:id" element={<Editor />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/share/:shareId" element={<SharedProject />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
