import React, { useState } from "react";

export default function ShareModal({ shareUrl, onClose }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Share this project</h3>
        <p className="modal__hint">
          Anyone with this link can view the project — perfect for a resume, LinkedIn, or an email to a
          recruiter.
        </p>
        <div className="modal__link-row">
          <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} />
          <button className="btn btn--primary" onClick={handleCopy}>
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <button className="btn btn--ghost modal__close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
