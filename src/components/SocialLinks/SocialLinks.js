import React from "react";
import {
  IconCodeChef,
  IconDevTo,
  IconGitHub,
  IconHackerRank,
  IconHashnode,
  IconLeetCode,
  IconLinkedIn,
  IconMail,
  IconMedium
} from "../Icons/Icons";
import {socialMediaLinks} from "../../portfolio";
import "./SocialLinks.scss";

// Every network the site shows, in display order. Only the ones set in
// socialMediaLinks (src/portfolio.js) appear. group "practice" (coding
// practice) stays out of the header row and gets its own block on Contact.
const NETWORKS = [
  {key: "github", label: "GitHub", Icon: IconGitHub},
  {key: "linkedin", label: "LinkedIn", Icon: IconLinkedIn},
  {key: "medium", label: "Medium", Icon: IconMedium},
  {key: "devto", label: "DEV", Icon: IconDevTo},
  {key: "hashnode", label: "Hashnode", Icon: IconHashnode},
  {key: "leetcode", label: "LeetCode", Icon: IconLeetCode, group: "practice"},
  {
    key: "hackerrank",
    label: "HackerRank",
    Icon: IconHackerRank,
    group: "practice"
  },
  {key: "codechef", label: "CodeChef", Icon: IconCodeChef, group: "practice"},
  {key: "gmail", label: "Email", Icon: IconMail, email: true}
];

// rel="me" tells identity checkers these profiles belong to this site's owner.
export const EXTERNAL_REL = "me noopener noreferrer";

// [{key, label, Icon, href, text, external, group}] for the links that are set.
export function getSocialLinks() {
  if (!socialMediaLinks.display) {
    return [];
  }
  return NETWORKS.filter(network => socialMediaLinks[network.key]).map(
    network => {
      const value = socialMediaLinks[network.key];
      return {
        key: network.key,
        label: network.label,
        Icon: network.Icon,
        group: network.group || "main",
        href: network.email ? `mailto:${value}` : value,
        // Short form for display, e.g. "github.com/harshit3355"
        text: network.email
          ? value
          : value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
        external: !network.email
      };
    }
  );
}

// Row of icon links in the header card: the main profiles and email.
export default function SocialLinks({className = ""}) {
  const links = getSocialLinks().filter(link => link.group === "main");
  if (links.length === 0) {
    return null;
  }
  return (
    <ul className={`social-links ${className}`.trim()}>
      {links.map(({key, label, Icon, href, external}) => (
        <li key={key}>
          <a
            className="social-links__link"
            href={href}
            aria-label={label}
            title={label}
            {...(external ? {target: "_blank", rel: EXTERNAL_REL} : {})}
          >
            <Icon size={17} />
          </a>
        </li>
      ))}
    </ul>
  );
}
