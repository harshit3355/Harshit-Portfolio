import React, {useEffect, useRef, useState} from "react";
import {getSocialLinks} from "../../components/SocialLinks/SocialLinks";
import {downloadCV, hasCV} from "../../components/DownloadCV/DownloadCV";
import {repoSlug, repoUrl, splitStack} from "../../utils/projects";
import {
  greeting,
  bigProjects,
  achievementSection,
  contactInfo
} from "../../portfolio";
import "./Terminal.scss";

const PROMPT = "harshit@portfolio:~$";
const projects = bigProjects.display ? bigProjects.projects : [];
const tools = projects.filter(p => p.kind === "tool");
const certs = achievementSection.achievementsCards.filter(card => !card.award);
const certCount = certs.filter(card => !card.course).length;
const socials = getSocialLinks().filter(link => link.external);

// Everything `open` knows: repo slugs, then profile names.
const TARGETS = [
  ...projects.map(p => ({name: repoSlug(p), url: repoUrl(p)})),
  ...socials.map(link => ({name: link.key, url: link.href}))
].filter(target => target.url);

const COMMANDS = [
  ["help", "list the commands"],
  ["whoami", "name and role"],
  ["about", "short summary"],
  ["ls projects", "every project, by repo name"],
  ["kubectl get tools", "the DevOps tools and their measured result"],
  ["open <name>", "open a repo or profile (github, linkedin, leetcode ...)"],
  ["certs", "certifications with verify links"],
  ["resume", "download the CV (PDF)"],
  ["contact", "email and profiles"],
  ["clear", "clear the screen"]
];

const Ext = ({href, children}) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

function ToolsTable() {
  return (
    <div className="term__scroll">
      <table className="term__table">
        <thead>
          <tr>
            <th scope="col">NAME</th>
            <th scope="col">STACK</th>
            <th scope="col">RESULT</th>
          </tr>
        </thead>
        <tbody>
          {tools.map(tool => (
            <tr key={tool.projectName}>
              <td>
                <Ext href={repoUrl(tool)}>{repoSlug(tool)}</Ext>
              </td>
              <td>{splitStack(tool.projectDesc).stack[0]}</td>
              <td>{tool.headline}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Returns the output for one command line, or null for "clear".
function run(line) {
  const [cmd = "", ...args] = line.trim().split(/\s+/);
  const arg = args.join(" ");

  if (/^rm\s+-(rf|fr)\s+\/\*?$/.test(line.trim())) {
    return "nice try. This site is immutable infrastructure.";
  }

  switch (cmd) {
    case "":
      return "";
    case "help":
      return (
        <dl className="term__help">
          {COMMANDS.map(([name, text]) => (
            <div key={name}>
              <dt>
                {/* Click handled in Terminal: runs it, or types it if it
                    needs an argument. */}
                <button type="button" className="term__run" data-cmd={name}>
                  {name}
                </button>
              </dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      );
    case "whoami":
      return `${greeting.username} · ${greeting.role}`;
    case "about":
      return [
        greeting.subTitle,
        `${greeting.location} · ${greeting.experience}`
      ]
        .filter(Boolean)
        .join("\n");
    case "ls":
      if (arg && arg !== "projects") {
        return `ls: cannot access '${arg}': No such file or directory`;
      }
      return (
        <ul className="term__list">
          {projects.map(p => (
            <li key={p.projectName}>
              <span className="term__accent">{repoSlug(p)}</span>
              <span className="term__muted">
                {" "}
                {bigProjects.kindLabels[p.kind] || "DevOps tool"}
              </span>
            </li>
          ))}
        </ul>
      );
    case "kubectl":
      if (args[0] !== "get" || !args[1]) {
        return "usage: kubectl get tools";
      }
      if (args[1] !== "tools") {
        return `error: the server doesn't have a resource type "${args[1]}"`;
      }
      return <ToolsTable />;
    case "open": {
      const target = TARGETS.find(t => t.name === arg.toLowerCase());
      if (!target) {
        return arg
          ? `open: ${arg}: not found. Try 'ls projects'.`
          : "usage: open <name>   (Tab completes the name)";
      }
      window.open(target.url, "_blank", "noopener,noreferrer");
      return (
        <>
          opening <Ext href={target.url}>{target.url}</Ext>
        </>
      );
    }
    case "certs":
      return (
        <ul className="term__list">
          {certs.map(card => (
            <li key={card.title}>
              {card.title}
              {card.footerLink && card.footerLink[0] ? (
                <>
                  {"  "}
                  <Ext href={card.footerLink[0].url}>
                    [{card.footerLink[0].name.toLowerCase()}]
                  </Ext>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      );
    case "resume":
      if (!hasCV) {
        return "resume: no CV published";
      }
      downloadCV();
      return `downloading ${greeting.resumeFileName}`;
    case "contact":
      return (
        <ul className="term__list">
          <li>
            email{"    "}
            <a href={`mailto:${contactInfo.email_address}`}>
              {contactInfo.email_address}
            </a>
          </li>
          {socials
            .filter(link => link.group === "main")
            .map(link => (
              <li key={link.key}>
                {link.key.padEnd(8)} <Ext href={link.href}>{link.text}</Ext>
              </li>
            ))}
        </ul>
      );
    case "clear":
      return null;
    case "sudo":
      return "harshit is not in the sudoers file. This incident will be reported 🙂";
    default:
      return `${cmd}: command not found. Type 'help' for the list.`;
  }
}

// Words Tab can complete after the text typed so far.
function candidates(value) {
  const parts = value.replace(/^\s+/, "").split(/\s+/);
  if (parts.length <= 1) {
    const names = [...new Set(COMMANDS.map(([name]) => name.split(" ")[0]))];
    return {head: "", options: [...names, "sudo"]};
  }
  const head = parts.slice(0, -1).join(" ") + " ";
  if (parts[0] === "open" && parts.length === 2) {
    return {head, options: TARGETS.map(t => t.name)};
  }
  if (parts[0] === "ls" && parts.length === 2) {
    return {head, options: ["projects"]};
  }
  if (parts[0] === "kubectl") {
    if (parts.length === 2) return {head, options: ["get"]};
    if (parts.length === 3) return {head, options: ["tools"]};
  }
  return {head, options: []};
}

const commonPrefix = words =>
  words.reduce((prefix, word) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === word[i]) i += 1;
    return prefix.slice(0, i);
  });

const BANNER = `${greeting.username} · ${tools.length} DevOps tools · ${
  projects.length - tools.length
} prototypes and labs · ${certCount} certifications
Type 'help' to see the commands. Tab completes, ↑ and ↓ walk the history.`;

// One-tap commands under the window (typing is slow on a phone).
const QUICK = ["help", "kubectl get tools", "ls projects", "certs", "contact"];

let nextId = 0;

export default function Terminal() {
  const [lines, setLines] = useState([{id: nextId++, out: BANNER}]);
  const [value, setValue] = useState("");
  const past = useRef([]);
  const cursor = useRef(0);
  const inputRef = useRef(null);
  const screenRef = useRef(null);

  useEffect(() => {
    const screen = screenRef.current;
    if (screen) {
      screen.scrollTop = screen.scrollHeight;
    }
  }, [lines]);

  const exec = line => {
    setValue("");
    if (line.trim()) {
      past.current.push(line);
    }
    cursor.current = past.current.length;
    const out = run(line);
    if (out === null) {
      setLines([]);
      return;
    }
    setLines(prev => [...prev, {id: nextId++, cmd: line, out}]);
  };

  const complete = () => {
    const {head, options} = candidates(value);
    const word = value.slice(head.length).trimStart();
    const matches = options.filter(option => option.startsWith(word));
    if (matches.length === 1) {
      setValue(`${head}${matches[0]} `);
    } else if (matches.length > 1) {
      const prefix = commonPrefix(matches);
      if (prefix.length > word.length) {
        setValue(head + prefix);
      } else {
        setLines(prev => [
          ...prev,
          {id: nextId++, cmd: value, out: matches.join("  ")}
        ]);
      }
    }
  };

  const onKeyDown = event => {
    if (event.key === "Enter") {
      event.preventDefault();
      exec(value);
    } else if (event.key === "Tab" && value.trim()) {
      // An empty line lets Tab move focus on, so the input is never a trap.
      event.preventDefault();
      complete();
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const list = past.current;
      if (list.length === 0) {
        return;
      }
      event.preventDefault();
      const step = event.key === "ArrowUp" ? -1 : 1;
      cursor.current = Math.min(
        Math.max(cursor.current + step, 0),
        list.length
      );
      setValue(list[cursor.current] || "");
    } else if (event.key === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  const onWindowClick = event => {
    // A command name in the help output: run it, or type it when it needs
    // an argument ("open <name>" becomes "open ").
    const run = event.target.closest("[data-cmd]");
    if (run) {
      const cmd = run.getAttribute("data-cmd");
      if (cmd.includes("<")) {
        setValue(cmd.split("<")[0]);
      } else {
        exec(cmd);
      }
      inputRef.current.focus();
      return;
    }
    // Keep link clicks and text selection working.
    if (!event.target.closest("a") && !window.getSelection().toString()) {
      inputRef.current.focus();
    }
  };

  return (
    <div className="term">
      <p className="lead">
        A small shell over this site. Type <code>help</code>, or try{" "}
        <code>kubectl get tools</code>.
      </p>
      {/* Clicking anywhere in the window focuses the prompt (mouse only;
          keyboard users reach the input directly). */}
      <div className="term__window" onClick={onWindowClick}>
        <div className="term__bar">
          <span className="term__dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="term__title">harshit@portfolio: ~</span>
        </div>
        <div className="term__screen" ref={screenRef}>
          <div className="term__log" role="log" aria-live="polite">
            {lines.map(line => (
              <div className="term__entry" key={line.id}>
                {line.cmd !== undefined ? (
                  <p className="term__cmd">
                    <span className="term__prompt">{PROMPT}</span> {line.cmd}
                  </p>
                ) : null}
                {line.out !== "" ? (
                  <div className="term__out">{line.out}</div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="term__input-row">
            <label className="visually-hidden" htmlFor="term-input">
              Terminal command
            </label>
            <span className="term__prompt" aria-hidden="true">
              {PROMPT}
            </span>
            <input
              ref={inputRef}
              id="term-input"
              className="term__input"
              type="text"
              value={value}
              onChange={event => setValue(event.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck="false"
            />
          </div>
        </div>
      </div>
      <div className="term__quick" role="group" aria-label="Run a command">
        {QUICK.map(cmd => (
          <button
            key={cmd}
            type="button"
            className="chip term__chip"
            onClick={() => exec(cmd)}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
