import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TagInput from "../components/TagInput";
import { createProject, getProjectById, updateProject } from "../api/api";

const emptyForm = {
  title: "",
  internName: "",
  role: "",
  description: "",
  githubLink: "",
  liveLink: "",
  tags: [],
};

export default function Editor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [existingImages, setExistingImages] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEditing) return;
    (async () => {
      try {
        const { data } = await getProjectById(id);
        const p = data.data;
        setForm({
          title: p.title,
          internName: p.internName,
          role: p.role || "",
          description: p.description,
          githubLink: p.githubLink || "",
          liveLink: p.liveLink || "",
          tags: p.tags || [],
        });
        setExistingImages(p.images || []);
      } catch {
        setError("Couldn't load this project for editing.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const totalCount = existingImages.length - removedImages.length + newImages.length + files.length;
    if (totalCount > 3) {
      setError("You can upload up to 3 images per project.");
      return;
    }
    setError("");
    setNewImages((prev) => [...prev, ...files]);
    setPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removeNewImage = (idx) => {
    setNewImages((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleRemoveExisting = (filename) => {
    setRemovedImages((prev) =>
      prev.includes(filename) ? prev.filter((f) => f !== filename) : [...prev, filename]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.internName || !form.description) {
      setError("Title, your name, and a description are required.");
      return;
    }

    setSubmitting(true);
    setError("");

    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("internName", form.internName);
    fd.append("role", form.role);
    fd.append("description", form.description);
    fd.append("githubLink", form.githubLink);
    fd.append("liveLink", form.liveLink);
    form.tags.forEach((tag) => fd.append("tags", tag));
    newImages.forEach((file) => fd.append("images", file));
    if (isEditing && removedImages.length) {
      fd.append("removedImages", JSON.stringify(removedImages));
    }

    try {
      const { data } = isEditing ? await updateProject(id, fd) : await createProject(fd);
      navigate(`/project/${data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong while saving your project.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="page"><p className="state-msg">Loading project…</p></main>;

  return (
    <main className="page page--narrow">
      <p className="hero__eyebrow">{isEditing ? "REVISE MANIFEST ENTRY" : "NEW MANIFEST ENTRY"}</p>
      <h1 className="editor__title">{isEditing ? "Edit your project" : "Add your project"}</h1>
      <p className="hero__subtitle">
        Fill in the details below. This becomes your public project page and shareable link.
      </p>

      <form className="editor-form" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <label className="field">
          <span>Project title *</span>
          <input name="title" value={form.title} onChange={handleChange} placeholder="Realtime Chat App" />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Your name *</span>
            <input name="internName" value={form.internName} onChange={handleChange} placeholder="Your full name" />
          </label>
          <label className="field">
            <span>Role / team</span>
            <input name="role" value={form.role} onChange={handleChange} placeholder="Frontend Intern" />
          </label>
        </div>

        <label className="field">
          <span>Description *</span>
          <textarea
            name="description"
            rows={6}
            value={form.description}
            onChange={handleChange}
            placeholder="What did you build, what problem did it solve, and what did you learn?"
          />
        </label>

        <label className="field">
          <span>Tags / skills</span>
          <TagInput tags={form.tags} onChange={(tags) => setForm((p) => ({ ...p, tags }))} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>GitHub link</span>
            <input name="githubLink" value={form.githubLink} onChange={handleChange} placeholder="https://github.com/…" />
          </label>
          <label className="field">
            <span>Live demo link</span>
            <input name="liveLink" value={form.liveLink} onChange={handleChange} placeholder="https://…" />
          </label>
        </div>

        <div className="field">
          <span>Project images (up to 3)</span>
          <label className="file-drop">
            <input type="file" accept="image/*" multiple onChange={handleFileSelect} hidden />
            Click to choose images, or drag them here
          </label>

          <div className="image-preview-grid">
            {existingImages.map((img) => (
              <div
                key={img.filename}
                className={`image-preview ${removedImages.includes(img.filename) ? "image-preview--removed" : ""}`}
              >
                <img src={img.url} alt="Project" />
                <button type="button" onClick={() => toggleRemoveExisting(img.filename)}>
                  {removedImages.includes(img.filename) ? "Undo" : "Remove"}
                </button>
              </div>
            ))}
            {previews.map((src, i) => (
              <div key={src} className="image-preview">
                <img src={src} alt="New upload preview" />
                <button type="button" onClick={() => removeNewImage(i)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="editor-form__actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? "Saving…" : isEditing ? "Save changes" : "Publish project"}
          </button>
        </div>
      </form>
    </main>
  );
}
