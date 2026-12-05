import React from "react";
import {IconArrowUpRight, IconAward} from "../Icons/Icons";
import {achievementSection} from "../../portfolio";
import "./CertCards.scss";

// Certification, course and award badges with their Verify links (Resume).
export default function CertCards() {
  return (
    <ul className="card-grid">
      {achievementSection.achievementsCards.map(card => (
        <li
          className={card.award ? "info-card info-card--award" : "info-card"}
          key={card.title}
        >
          <div className="info-card__head">
            <span className="icon-tile" aria-hidden="true">
              <IconAward />
            </span>
            <span className="mono-label">
              {card.award ? "Award" : card.course ? "Course" : "Certification"}
            </span>
          </div>
          <h3 className="info-card__title">{card.title}</h3>
          <p className="info-card__sub">{card.subtitle}</p>
          {card.validTo ? (
            <p className="info-card__valid">Valid to {card.validTo}</p>
          ) : null}
          {card.footerLink && card.footerLink.length > 0 ? (
            <ul className="info-card__links">
              {card.footerLink.map(link => (
                <li key={link.url}>
                  <a
                    className="text-link"
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {link.name}
                    <IconArrowUpRight />
                    <span className="visually-hidden">
                      {" "}
                      {card.title} (opens in a new tab)
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
