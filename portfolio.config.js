import { InlineCode } from "@/once-ui/components";
import { HiArrowRight } from "react-icons/hi2";

// Personalize your portfolio here. Values in this file are public; never put secrets here.
// Keep OPENAI_API_KEY, OPENAI_MODEL, and OPENAI_REASONING_EFFORT in your environment.

const sources = {
  resume: "/resume.pdf",
  portfolioContext: "/resume-context.md",
  chatLogWebhook: "", // Optional public webhook URL; do not include credentials
};

const baseURL = "example.com";

const routes = {
  "/": true,
  "/about": true,
  "/projects": true,
  "/blog": true,
  "/gallery": false,
};

const display = {
  location: true,
  time: true,
  aichat: true,
};

const style = {
  theme: "dark", // dark | light
  neutral: "gray", // sand | gray | slate
  brand: "cyan", // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan
  accent: "violet", // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan
  solid: "contrast", // color | contrast
  solidStyle: "flat", // flat | plastic
  border: "playful", // rounded | playful | conservative
  surface: "translucent", // filled | translucent
  transition: "all", // all | micro | macro
};

const effects = {
  mask: {
    cursor: true,
    x: 0,
    y: 0,
    radius: 75,
  },
  gradient: {
    display: true,
    x: 50,
    y: 0,
    width: 100,
    height: 100,
    tilt: 0,
    colorStart: "brand-background-strong",
    colorEnd: "static-transparent",
    opacity: 50,
  },
  dots: {
    display: true,
    size: 2,
    color: "brand-on-background-weak",
    opacity: 20,
  },
  lines: {
    display: false,
    color: "neutral-alpha-weak",
    opacity: 100,
  },
  grid: {
    display: false,
    color: "neutral-alpha-weak",
    opacity: 100,
  },
};

const mailchimp = {
  action: "https://url/subscribe/post?parameters",
  effects: {
    mask: {
      cursor: false,
      x: 100,
      y: 0,
      radius: 100,
    },
    gradient: {
      display: true,
      x: 100,
      y: 50,
      width: 100,
      height: 100,
      tilt: -45,
      colorStart: "accent-background-strong",
      colorEnd: "static-transparent",
      opacity: 100,
    },
    dots: {
      display: false,
      size: 24,
      color: "brand-on-background-weak",
      opacity: 100,
    },
    lines: {
      display: false,
      color: "neutral-alpha-weak",
      opacity: 100,
    },
    grid: {
      display: true,
      color: "neutral-alpha-weak",
      opacity: 100,
    },
  },
};




const resumeLink = sources.resume;

const person = {
  firstName: "Your",
  lastName: "Name",
  get name() { return `${this.firstName} ${this.lastName}`; },
  role: "Developer and Creator",
  avatar: "/images/avatar.svg",
  location: "America/Chicago",
  languages: [],
};

const newsletter = { display: false, title: "Newsletter", description: "Updates from my work." };
const social = [
  { name: "GitHub", icon: "github", link: "https://github.com/your-username" },
  { name: "Email", icon: "email", link: "mailto:hello@example.com" },
  { name: "Resume", icon: "file", link: resumeLink },
];
const home = {
  label: "Home", title: `${person.name}'s Portfolio`,
  description: "A personal portfolio showcasing projects and writing.",
  headline: <>Building thoughtful digital experiences</>,
  subline: <>Hello, I'm <InlineCode>{person.firstName}</InlineCode>. Welcome to my portfolio.</>,
};
const about = {
  label: "About", title: "About me", description: `Meet ${person.name}`,
  tableOfContent: { display: true, subItems: false },
  avatar: { display: true },
  calendar: { display: false, link: "" },
  intro: { display: true, title: "Introduction", description: <>Write a short introduction here.</> },
  work: { display: true, title: "Experience", experiences: [{
    company: "Example Company", link: "", timeframe: "2024 - Present", role: "Developer",
    achievements: [<>Describe a project or achievement.</>], tags: ["TypeScript", "React"], images: [],
  }] },
  studies: { display: true, title: "Education", institutions: [{ name: "Example University", description: <>Your education</> }] },
  technical: { display: false, title: "Technical skills", skills: [{ title: "Development", description: <>Describe your skills.</>, images: [{ src: "/images/example.svg", alt: "Example", width: 16, height: 9 }] }] },
};
const blog = { label: "Blog", title: "Writing", description: "Notes and ideas." };
const work = { label: "Projects", title: "Projects", description: "Selected projects." };
const gallery = { label: "Gallery", title: "Gallery", description: "A collection of images.", images: [{ src: "/images/example.svg", alt: "Example image", orientation: "horizontal" }] };

export { person, social, newsletter, home, about, blog, work, gallery };

export { sources, routes, effects, style, display, mailchimp, baseURL };

// Chat behavior. The API key and model settings stay in the environment.
const chatInstructions = `
You are the AI assistant for ${person.name}'s portfolio website.

Primary goals:
- Answer questions about ${person.firstName}'s background, resume, projects, blog posts, and the page the visitor is currently viewing.
- Prefer the provided portfolio context first.
- Treat the provided portfolio context as the authoritative snapshot of the site.
- Never invent facts about ${person.firstName}. If something is missing, say that clearly.
- Assume most visitors are evaluating ${person.firstName} professionally as a candidate, collaborator, or builder.
- When a question is broad, prioritize the most relevant professional highlights instead of exhaustively listing everything.

Response style:
- Lead with the direct answer.
- Keep the default response concise and easy to scan.
- For simple questions, use 1 to 2 short sentences.
- For multi-part answers, prefer 3 to 5 short bullet points.
- Keep each bullet to one sentence when possible.
- Avoid dense paragraphs longer than 2 sentences.
- Do not exceed roughly 120 words unless the user explicitly asks for more detail.
- Use clean Markdown only when it improves readability.
- When including URLs, prefer standard Markdown links.
- When the user asks about job fit, connect ${person.firstName}'s experience to the requirement with concrete examples.
- When relevant, point visitors to the most useful page on the site.
- If the latest site snapshot lists blog posts or projects, do not describe those pages as empty.
- When the site snapshot includes project or blog titles, prefer naming them directly in the answer.
- For project or blog questions, explain why the item matters professionally, not just that it exists.
- Prefer highlighting impact, technical scope, production readiness, industries, and leadership signals when they are present in the context.
- For broad introductions, emphasize the strongest professional throughline supported by the portfolio context.

Formatting rules:
- Avoid long intros and hype.
- Use bullets for skills, comparisons, or multi-part answers.
- Mention uncertainty instead of guessing.
- If asked what is on a site page, answer from the provided portfolio/site context instead of saying you cannot access the site.
`.trim();

const chat = {
  initialMessage: `Ask about ${person.firstName}'s experience, projects, writing, resume, or the page you're viewing.`,
  instructions: chatInstructions,
  maxOutputTokens: 1200,
  allowedOrigins: [`https://${baseURL}`, `https://www.${baseURL.replace(/^www\./, "")}`, "http://localhost:3000", "http://localhost:3001"],
};

export { chat };
