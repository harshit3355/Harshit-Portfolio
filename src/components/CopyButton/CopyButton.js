import React, {useState} from "react";
import "./CopyButton.scss";

// Copies `text` and says "Copied" for 2 s. Hidden where the Clipboard API
// is missing (old browsers, non-HTTPS pages); a refused write (no focus or
// permission) leaves the label as it was.
export default function CopyButton({
  text,
  label = "Copy",
  className = "",
  ...rest
}) {
  const [copied, setCopied] = useState(false);
  if (!navigator.clipboard) return null;
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  return (
    <button
      type="button"
      className={`copy-btn ${className}`.trim()}
      onClick={copy}
      {...rest}
    >
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
