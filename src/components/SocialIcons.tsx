import {
  FaBehance,
  FaInstagram,
} from "react-icons/fa6";
import "./styles/SocialIcons.css";
import { TbNotes } from "react-icons/tb";
import { useEffect } from "react";
import HoverLinks from "./HoverLinks";
import { mediaManifest } from "../data/mediaManifest";

const socialLinks = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/dezign.abhi/",
    icon: <FaInstagram aria-hidden="true" />,
  },
  {
    name: "Behance",
    href: "https://www.behance.net/dezignabhi",
    icon: <FaBehance aria-hidden="true" />,
  },
];

const SocialIcons = () => {
  useEffect(() => {
    const social = document.getElementById("social");
    if (!social) return;

    const cleanups: (() => void)[] = [];

    social.querySelectorAll("span").forEach((elem) => {
      const link = elem.querySelector("a");
      if (!link) return;

      const rect = elem.getBoundingClientRect();
      let mouseX = rect.width / 2;
      let mouseY = rect.height / 2;
      let currentX = 0;
      let currentY = 0;
      let frameId = 0;

      const updatePosition = () => {
        currentX += (mouseX - currentX) * 0.1;
        currentY += (mouseY - currentY) * 0.1;

        link.style.setProperty("--siLeft", `${currentX}px`);
        link.style.setProperty("--siTop", `${currentY}px`);

        frameId = requestAnimationFrame(updatePosition);
      };

      const onMouseMove = (e: MouseEvent) => {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (x < 40 && x > 10 && y < 40 && y > 5) {
          mouseX = x;
          mouseY = y;
        } else {
          mouseX = rect.width / 2;
          mouseY = rect.height / 2;
        }
      };

      document.addEventListener("mousemove", onMouseMove);
      frameId = requestAnimationFrame(updatePosition);
      cleanups.push(() => {
        document.removeEventListener("mousemove", onMouseMove);
        cancelAnimationFrame(frameId);
      });
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  return (
    <div className="icons-section">
      <div className="social-icons" data-cursor="icons" id="social">
        {socialLinks.map((link) => (
          <span key={link.name}>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={link.name}
            >
              {link.icon}
            </a>
          </span>
        ))}
      </div>
      {mediaManifest.resume && (
        <a
          className="resume-button"
          href={mediaManifest.resume}
          download
          aria-label="Download resume PDF"
        >
          <HoverLinks text="RESUME" />
          <span>
            <TbNotes aria-hidden="true" />
          </span>
        </a>
      )}
    </div>
  );
};

export default SocialIcons;
