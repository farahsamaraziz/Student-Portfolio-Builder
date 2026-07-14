import React, { useState } from "react";

export default function TagInput({ tags, onChange }) {
  const [draft, setDraft] = useState("");

  const commitTag = () => {
    const clean = draft.trim().toLowerCase();
    if (clean && !tags.includes(clean) && tags.length < 15) {
      onChange([...tags, clean]);
    }
    setDraft("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitTag();
    } else if (e.key === "Backspace" && !draft && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (tag) => onChange(tags.filter((t) => t !== tag));

  return (
    <div className="tag-input">
      {tags.map((tag) => (
        <span key={tag} className="tag tag--removable">
          {tag}
          <button type="button" aria-label={`Remove ${tag}`} onClick={() => removeTag(tag)}>
            ×
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commitTag}
        placeholder={tags.length ? "" : "e.g. react, figma, data-viz"}
      />
    </div>
  );
}
