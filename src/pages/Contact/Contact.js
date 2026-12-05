import React from "react";
import {
  IconMail,
  IconPhone,
  IconArrowUpRight
} from "../../components/Icons/Icons";
import CopyButton from "../../components/CopyButton/CopyButton";
import {getSocialLinks} from "../../components/SocialLinks/SocialLinks";
import {contactInfo} from "../../portfolio";
import "./Contact.scss";

// "+91-8445371903" -> "+918445371903" for the tel: link
const telHref = number => `tel:${number.replace(/[^\d+]/g, "")}`;

export default function Contact() {
  // Email has its own card below, so the profile lists skip it.
  const external = getSocialLinks().filter(link => link.external);
  const profiles = external.filter(link => link.group === "main");
  const practice = external.filter(link => link.group === "practice");
  // Break the address only after the "@" on narrow screens.
  const [user, domain] = (contactInfo.email_address || "").split("@");

  return (
    <div className="contact">
      <p className="lead">{contactInfo.subtitle}</p>

      <ul className="contact__direct">
        {contactInfo.email_address ? (
          <li className="contact-card contact-card--email">
            <a
              className="contact-card__link"
              href={`mailto:${contactInfo.email_address}`}
              data-goatcounter-click="mailto"
            >
              <span className="contact-card__icon">
                <IconMail size={20} />
              </span>
              <span className="contact-card__text">
                <span className="mono-label">Email</span>
                <span className="contact-card__value">
                  {user}@<wbr />
                  {domain}
                </span>
              </span>
            </a>
            <CopyButton
              text={contactInfo.email_address}
              aria-label="Copy the email address"
            />
          </li>
        ) : null}
        {contactInfo.number ? (
          <li>
            <a className="contact-card" href={telHref(contactInfo.number)}>
              <span className="contact-card__icon">
                <IconPhone size={20} />
              </span>
              <span className="contact-card__text">
                <span className="mono-label">Phone</span>
                <span className="contact-card__value">
                  {contactInfo.number}
                </span>
              </span>
            </a>
          </li>
        ) : null}
      </ul>

      {profiles.length > 0 ? (
        <section aria-labelledby="profiles-title">
          <h2 className="section-title" id="profiles-title">
            Profiles
          </h2>
          <ul className="contact__profiles">
            {profiles.map(({key, label, Icon, href, text}) => (
              <li key={key}>
                <a
                  className="profile-link"
                  href={href}
                  target="_blank"
                  rel="me noopener noreferrer"
                  data-spotlight=""
                  data-goatcounter-click={
                    key === "linkedin" ? "linkedin" : undefined
                  }
                >
                  <Icon className="profile-link__icon" size={18} />
                  <span className="profile-link__text">
                    <span className="profile-link__name">{label}</span>
                    <span className="profile-link__url">{text}</span>
                  </span>
                  <IconArrowUpRight className="profile-link__arrow" size={16} />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {practice.length > 0 ? (
        <p className="contact__practice">
          <span className="contact__practice-label">Coding practice:</span>{" "}
          {practice.map(({key, label, Icon, href}, i) => (
            <React.Fragment key={key}>
              {i > 0 ? <span aria-hidden="true"> · </span> : null}
              <a
                className="practice-link"
                href={href}
                target="_blank"
                rel="me noopener noreferrer"
              >
                <Icon className="practice-link__icon" size={16} />
                {label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </React.Fragment>
          ))}
        </p>
      ) : null}
    </div>
  );
}
