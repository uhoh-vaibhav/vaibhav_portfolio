import { socialLinkSchema } from "./schemas";
import { z } from "zod";

/**
 * Central social/contact configuration (decision 6). A profile renders only once it has a `url`.
 * Instagram, X and others are optional: add a `url` to switch one on.
 */
export const socialLinks = z.array(socialLinkSchema).parse([
  {
    id: "github",
    label: "GitHub profile",
    url: "https://github.com/uhoh-vaibhav",
    placements: ["header", "footer", "contact", "home"],
  },
  {
    id: "linkedin",
    label: "LinkedIn profile",
    url: "https://www.linkedin.com/in/vaibhav-sahu8840",
    placements: ["header", "footer", "contact", "home"],
  },
  {
    id: "email",
    label: "Email",
    url: "mailto:vaibhavsahu8840@gmail.com",
    placements: ["footer", "contact", "home"],
  },
  { id: "instagram", label: "Instagram profile", placements: ["footer"] },
  { id: "x", label: "X (Twitter) profile", placements: ["footer"] },
]);
