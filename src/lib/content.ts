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
    id: "develop",
    number: "01",
    group: "Develop",
    items: "React · Next.js App Router · TypeScript · Tailwind CSS",
    summary:
      "Responsive interfaces, composed for real products and real screens.",
  },
  {
    id: "engineer",
    number: "02",
    group: "Engineer",
    items: "Node.js · Express.js · Supabase Postgres · REST APIs · RLS",
    summary:
      "Practical application logic and data layers with access rules in mind.",
  },
  {
    id: "animate",
    number: "03",
    group: "Animate",
    items: "GSAP · ScrollTrigger · Lenis · Remotion",
    summary:
      "Motion for interfaces and code-driven video, shaped around the story.",
  },
  {
    id: "explore",
    number: "04",
    group: "Explore",
    items: "Voicebox TTS · FFmpeg · 16:9 / 9:16 pipelines",
    summary:
      "Experimenting with automated story formats, narration, and delivery.",
  },
  {
    id: "design",
    number: "05",
    group: "Design",
    items: "Responsive UI systems · shadcn/ui · Visual storyboarding",
    summary:
      "Clear hierarchy and visual structure, from screen layouts to storyboards.",
  },
];
