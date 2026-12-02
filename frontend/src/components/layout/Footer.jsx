import React from "react";
import { CodeIcon, GitHubIcon, MailIcon } from "../ui/Icons";

export default function Footer() {
  return (
    <footer className="app-footer no-print">
      <div className="footer-identity">
        <div className="footer-avatar">R</div>
        <div>
          <div className="footer-title-row">
            <strong>Rashid</strong>
            <span className="footer-role">Full-Stack Developer</span>
            <span className="footer-stack">React · Flask · SQLite</span>
          </div>
          <p className="footer-copy">
            Designed &amp; built for Grand Horizon Hotel Booking System
          </p>
        </div>
      </div>

      <div className="footer-links">
        <a
          href="mailto:mrrashidk007@gmail.com"
          className="footer-pill"
          title="Send email to mrrashidk007@gmail.com"
        >
          <MailIcon />
          <span>mrrashidk007@gmail.com</span>
        </a>
        <a
          href="https://github.com/RASHII-sus"
          target="_blank"
          rel="noreferrer"
          className="footer-pill"
        >
          <GitHubIcon />
          <span>@RASHII-sus</span>
        </a>
        <a
          href="https://github.com/RASHII-sus/Hotel-Booking-System-"
          target="_blank"
          rel="noreferrer"
          className="footer-pill footer-pill-accent"
        >
          <CodeIcon />
          <span>Source Repo</span>
        </a>
      </div>
    </footer>
  );
}
