import { MdArrowOutward } from "react-icons/md";
import {
  FaDownload,
  FaEnvelope,
  FaInstagram,
} from "react-icons/fa6";
import { SiBehance } from "react-icons/si";
import { mediaManifest } from "../data/mediaManifest";

const socialLinks = [
  {
    name: "Email",
    href: "mailto:dezign.abhi@gmail.com",
    icon: <FaEnvelope aria-hidden="true" />,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/dezign.abhi/",
    icon: <FaInstagram aria-hidden="true" />,
    external: true,
  },
  {
    name: "Behance",
    href: "https://www.behance.net/dezignabhi",
    icon: <SiBehance aria-hidden="true" />,
    external: true,
  },
];

const Contact = () => {
  return (
    <footer className="contact-section" id="contact">
      <div className="section-shell contact-inner">
        <div className="section-kicker">08 / Contact</div>
        <div className="contact-main">
          <div>
            <p className="eyebrow">Have a good one in mind?</p>
            <h2>
              Let&apos;s make <span>something matter.</span>
            </h2>
          </div>
          <div className="contact-links">
            <p>Find me on</p>
            {socialLinks.map((link) => (
              <a
                href={link.href}
                key={link.name}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
                aria-label={
                  link.name === "Email"
                    ? "Email Abhishek Kumar"
                    : `${link.name} profile (opens in a new tab)`
                }
              >
                <span className="contact-link-label">
                  {link.icon}
                  {link.name}
                </span>
                <MdArrowOutward aria-hidden="true" />
              </a>
            ))}
            {mediaManifest.resume && (
              <a
                className="resume-download"
                href={mediaManifest.resume}
                download="Canva.pdf"
                aria-label="Download Resume PDF"
              >
                <span className="contact-link-label">
                  <FaDownload aria-hidden="true" />
                  Download Resume
                </span>
              </a>
            )}
          </div>
        </div>
        <div className="contact-bottom">
          <a className="contact-signature" href="#home">
            ABHISHEK <span>KUMAR</span>
          </a>
          <span>Senior Graphic Designer &amp; Video Editor</span>
          <a href="#home" className="back-to-top">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
