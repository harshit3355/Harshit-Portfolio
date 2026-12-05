import React, {useState} from "react";
import CertCards from "../../components/CertCards/CertCards";
import {
  IconActivity,
  IconCloud,
  IconCpu,
  IconGitBranch,
  IconGraduation,
  IconLayers,
  IconNetwork,
  IconShield
} from "../../components/Icons/Icons";
import SegmentedTabs, {
  useTabRoute
} from "../../components/SegmentedTabs/SegmentedTabs";
import {
  resumeSection,
  workExperiences,
  educationInfo,
  techStack,
  skillsSection,
  achievementSection
} from "../../portfolio";
import "./Resume.scss";

const TABS = [
  {
    id: "experience",
    label: "Experience",
    short: "Work",
    show: workExperiences.display
  },
  {
    id: "education",
    label: "Education",
    short: "Edu",
    show: educationInfo.display
  },
  {id: "skills", label: "Skills", short: "Skills", show: true},
  {
    id: "certifications",
    label: "Certifications",
    short: "Certs",
    show: achievementSection.display
  }
].filter(tab => tab.show);

const AREA_ICONS = {
  cloud: IconCloud,
  network: IconNetwork,
  layers: IconLayers,
  branch: IconGitBranch,
  shield: IconShield,
  cpu: IconCpu,
  activity: IconActivity,
  cap: IconGraduation
};

// Bullets shown before "Show more" on each job.
const FIRST_BULLETS = 4;

function Job({job}) {
  const [open, setOpen] = useState(false);
  const bullets = job.descBullets || [];
  const shown = open ? bullets : bullets.slice(0, FIRST_BULLETS);
  const hidden = bullets.length - FIRST_BULLETS;
  const listId = `job-${job.company.replace(/\W+/g, "-").toLowerCase()}`;

  return (
    <li className="timeline__item">
      <p className="timeline__when mono-label">{job.date}</p>
      <div className="timeline__body">
        <div className="timeline__head">
          {job.companylogo ? (
            <img
              className="logo-tile"
              src={job.companylogo}
              alt={`${job.company} logo`}
              width="40"
              height="40"
              loading="lazy"
            />
          ) : null}
          <div>
            <h3 className="timeline__role">{job.role}</h3>
            <p className="timeline__company">{job.company}</p>
          </div>
        </div>
        {job.desc ? <p className="timeline__desc">{job.desc}</p> : null}
        {bullets.length > 0 ? (
          <ul className="timeline__bullets" id={listId}>
            {shown.map(bullet => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        ) : null}
        {hidden > 0 ? (
          <button
            type="button"
            className="timeline__more"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(!open)}
          >
            {open ? "Show less" : `Show ${hidden} more`}
          </button>
        ) : null}
        {job.tech && job.tech.length > 0 ? (
          <ul className="chip-list timeline__tech" aria-label="Tools used">
            {job.tech.map(item => (
              <li className="chip" key={item}>
                {item}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

function Experience() {
  return (
    <ol className="timeline">
      {workExperiences.experience.map(job => (
        <Job job={job} key={`${job.company}-${job.date}`} />
      ))}
    </ol>
  );
}

function Education() {
  return (
    <ul className="card-grid">
      {educationInfo.schools.map(school => (
        <li className="info-card" key={school.schoolName}>
          <div className="info-card__head">
            {school.logo ? (
              <img
                className="logo-tile"
                src={school.logo}
                alt={`${school.schoolName} logo`}
                width="40"
                height="40"
                loading="lazy"
              />
            ) : null}
            <div>
              <h3 className="info-card__title">{school.schoolName}</h3>
              <p className="info-card__sub">{school.subHeader}</p>
            </div>
          </div>
          <p className="mono-label">{school.duration}</p>
          {school.desc ? (
            <p className="info-card__text">{school.desc}</p>
          ) : null}
          {school.descBullets ? (
            <ul className="timeline__bullets">
              {school.descBullets.map(bullet => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

// Areas of work: duotone icon tile, title with its tag, then the text.
function Areas() {
  return (
    <ul className="areas">
      {skillsSection.areas.map(area => {
        const Icon = AREA_ICONS[area.icon] || IconLayers;
        return (
          <li className="areas__row" key={area.title}>
            <span className="areas__icon" aria-hidden="true">
              <Icon size={20} />
            </span>
            <div className="areas__body">
              <h3 className="areas__title">
                {area.title} <span className="areas__tag">{area.tag}</span>
              </h3>
              {area.points.map(point => (
                <p className="areas__text" key={point}>
                  {point}
                </p>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Skills() {
  return (
    <div className="skills">
      {skillsSection.display ? (
        <>
          <h2 className="section-title">{skillsSection.title}</h2>
          <Areas />
        </>
      ) : null}
      {techStack.viewSkillBars ? (
        <ul className="skill-bars">
          {techStack.experience.map(item => (
            <li className="skill-bars__row" key={item.Stack}>
              <div className="skill-bars__label">
                <span>{item.Stack}</span>
                <span className="mono-label">{item.progressPercentage}</span>
              </div>
              <span className="skill-bars__track" aria-hidden="true">
                <span
                  className="skill-bars__fill"
                  style={{width: item.progressPercentage}}
                />
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <h2 className="section-title">Tools</h2>
      <ul className="chip-list skills__tools">
        {skillsSection.softwareSkills.map(skill => (
          <li className="chip" key={skill.skillName}>
            {skill.skillName}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PANELS = {
  experience: Experience,
  education: Education,
  skills: Skills,
  certifications: CertCards
};

export default function Resume({route}) {
  const [active, select] = useTabRoute("resume", TABS, route);
  const Panel = PANELS[active];

  return (
    <div className="resume">
      <div className="resume__intro">
        <p className="lead">{resumeSection.subtitle}</p>
      </div>
      <SegmentedTabs
        idPrefix="resume"
        label="Resume sections"
        tabs={TABS}
        active={active}
        onChange={select}
      >
        <Panel />
      </SegmentedTabs>
    </div>
  );
}
