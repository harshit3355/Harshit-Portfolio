import React from "react";
import {IconDownload} from "../Icons/Icons";
import {greeting} from "../../portfolio";

export const hasCV = Boolean(greeting.showResumeButton && greeting.resumeFile);

// Start the download from code (terminal "resume" command, search palette).
export function downloadCV() {
  if (!hasCV) {
    return;
  }
  const link = document.createElement("a");
  link.href = greeting.resumeFile;
  link.download = greeting.resumeFileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Downloads the CV bundled with the site (src/assets/resume.pdf). Hidden when
// greeting.showResumeButton is false.
export default function DownloadCV({className = ""}) {
  if (!hasCV) {
    return null;
  }
  return (
    <a
      className={`btn btn--primary ${className}`.trim()}
      href={greeting.resumeFile}
      download={greeting.resumeFileName}
      data-goatcounter-click="cv"
    >
      <IconDownload />
      Download CV
    </a>
  );
}
