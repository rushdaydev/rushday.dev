export const profile = {
  name: "Rusydi Ahmad Azwari",
  location: "Bogor, Indonesia",
  email: "rusdaii.html@gmail.com",
  github: "https://github.com/rusdaii",
  fiverr: "https://www.fiverr.com/s/lr3zPY2",
  intro: "I make digital things move, work, and feel like they belong.",
};

export const projects = [
  {
    number: "01",
    title: "Explainer Engine",
    category: "CREATIVE AUTOMATION",
    year: "2025",
    description:
      "A code-driven video pipeline turning articles and scripts into polished, paced explainer films. Built with Remotion, Voicebox TTS, and FFmpeg.",
    tags: ["Remotion", "React", "FFmpeg"],
    href: profile.fiverr,
    image: "/media/fiverr-showreel-poster.png",
    media: "/media/fiverr-showreel-16x9.mp4",
    theme: "film",
  },
  {
    number: "02",
    title: "Accounting UI",
    category: "WEB APPLICATION",
    year: "2024",
    description:
      "A responsive frontend for structured financial data entry, ledger workflows, and reporting—connected to REST APIs.",
    tags: ["React", "JavaScript", "REST API"],
    href: profile.github,
    image: null,
    media: null,
    theme: "ledger",
  },
  {
    number: "03",
    title: "RUSYDI.DEV / v1",
    category: "PORTFOLIO SYSTEM",
    year: "2026",
    description:
      "A personal developer studio with a Supabase CMS, project publishing, and asynchronous client inquiries.",
    tags: ["Next.js", "TypeScript", "Supabase"],
    href: profile.github,
    image: null,
    media: null,
    theme: "studio",
  },
];

export const skills = [
  {
    group: "Build",
    items: "Next.js · React · TypeScript · Node.js · REST APIs",
  },
  {
    group: "Shape",
    items: "UI systems · Tailwind CSS · shadcn/ui · Responsive design",
  },
  { group: "Move", items: "GSAP · ScrollTrigger · Remotion · FFmpeg" },
  {
    group: "Operate",
    items: "Supabase · Postgres · RLS · Git · Async delivery",
  },
];
