import type { FeaturedProject, SupportingProject } from "./content.type";

export const profile = {
  name: "Rusydi Ahmad Azwari",
  location: "Bogor, Indonesia",
  email: "rusdaii.html@gmail.com",
  github: "https://github.com/rushdaydev",
  fiverr: "https://www.fiverr.com/s/lr3zPY2",
  intro: "I make digital things move, work, and feel like they belong.",
};

export const projects: [FeaturedProject, ...SupportingProject[]] = [
  {
    number: "01",
    title: "Explainer Engine",
    category: "CREATIVE AUTOMATION",
    year: "2025",
    description:
      "A code-driven workflow for turning written articles and scripts into paced explainer videos.",
    tags: ["Remotion", "React", "FFmpeg"],
    href: profile.fiverr,
    image: "https://assets.rushday.dev/projects/explainer-engine-showreel.avif",
    media: "https://assets.rushday.dev/projects/explainer-engine-showreel.mp4",
    theme: "film",
    featured: true,
    featuredLabel: "Code-driven video",
    linkLabel: "Fiverr project",
    heading: "Explainer",
    subheading: "Engine.",
    duration: "40.6 seconds",
    specs: "1920 × 1080 · 30 fps",
    note: "Click Play Showreel above to watch the 40.6s 1080p sample directly on this page.",
    visual: {
      description:
        "Static thumbnail preview of the Explainer Engine programmatic showreel.",
      transition: "Article → video",
      title: "From words",
      titleAccent: "to motion.",
      steps: ["Article", "Script", "Explainer"],
      category: "Creative automation",
      caption: "Conceptual preview",
    },
  },
  {
    number: "02",
    title: "Rushday.dev",
    category: "PERSONAL WEBSITE",
    year: "2026",
    description:
      "My personal website, built with Next.js App Router, TypeScript, Tailwind CSS, and GSAP.",
    tags: ["Next.js", "TypeScript", "GSAP"],
    href: profile.github,
    image: "https://assets.rushday.dev/projects/rushday.dev.avif",
    media: null,
    theme: "ledger",
    featured: false,
    brief:
      "My personal website, built end to end with Next.js App Router, TypeScript, Tailwind CSS, and GSAP. The project preview shows the hero section of the site.",
    labels: {
      index: "Portfolio system",
      action: "Personal website",
      artworkTop: "Personal site",
      artworkBottom: "Hero",
      artworkDescription:
        "Screenshot of the hero section of the RUSYDI.DEV personal website.",
      link: "GitHub profile",
    },
  },
  {
    number: "03",
    title: "Tengen Hekaru",
    category: "ILLUSTRATION PORTFOLIO",
    year: "2025",
    description:
      "A personal website for illustrator Tengen Hekaru to showcase illustration work. I built the site with Next.js, TypeScript, and Sanity CMS.",
    tags: ["Next.js", "TypeScript", "Sanity CMS"],
    href: "https://hekaru.vercel.app/",
    image: "https://assets.rushday.dev/projects/tegen-hekaru.avif",
    media: null,
    theme: "ledger",
    featured: false,
    brief:
      "A personal illustration portfolio built end to end with Next.js, TypeScript, and Sanity CMS. It gives Tengen Hekaru a website to showcase illustration work. The preview is an abstract visual representation, not a screenshot of the website.",
    labels: {
      index: "Personal website",
      action: "Illustration portfolio",
      artworkTop: "Illustration",
      artworkBottom: "Portfolio",
      artworkDescription:
        "Abstract artwork for the Tengen Hekaru illustration portfolio, not a screenshot of the website.",
      link: "Visit website",
    },
  },
  {
    number: "04",
    title: "Internal Business App",
    category: "WEB APPLICATION",
    year: "2024",
    description:
      "Frontend engineering for an internal business application that processes company data and calculates taxes. I integrated REST APIs and collaborated daily with the backend team. The application includes role-based access control (RBAC).",
    tags: ["React", "JavaScript", "REST API"],
    href: profile.github,
    image: "https://assets.rushday.dev/projects/internal-business-app.avif",
    media: null,
    theme: "ledger",
    featured: false,
    brief:
      "I worked on the frontend of an internal business application for processing company data and calculating taxes, integrating REST APIs and collaborating daily with the backend team. The application includes role-based access control (RBAC). Note: The thumbnail is an original conceptual illustration only, not a screenshot of the actual application.",
    labels: {
      index: "Internal web application",
      action: "Internal tool",
      artworkTop: "Business app",
      artworkBottom: "Web app",
      artworkDescription:
        "Conceptual illustration representing an internal business and tax ledger application — illustration only, not an actual screenshot.",
      artworkDisclaimer: "Illustration only",
      link: "GitHub profile",
    },
  },
];

export const skills = [
  {
    id: "develop",
    number: "01",
    group: "Develop",
    items: "React · Next.js App Router · TypeScript · Tailwind CSS",
    summary:
      "Building responsive web interfaces and interactive experiences with modern frontend technologies.",
  },
  {
    id: "engineer",
    number: "02",
    group: "Engineer",
    items: "Node.js · Express.js · Supabase Postgres · REST APIs · RLS",
    summary:
      "Developing application logic, APIs, and data layers to support reliable digital products.",
  },
  {
    id: "animate",
    number: "03",
    group: "Animate",
    items: "GSAP · ScrollTrigger · Lenis · Remotion",
    summary:
      "Bringing interfaces and visuals to life through purposeful motion, animation, and code-driven video.",
  },
  {
    id: "explore",
    number: "04",
    group: "Explore",
    items: "Voicebox TTS · FFmpeg · 16:9 / 9:16 pipelines",
    summary:
      "Experimenting with creative automation, generated narration, and repeatable media production workflows.",
  },
  {
    id: "design",
    number: "05",
    group: "Design",
    items: "Responsive UI systems · shadcn/ui · Visual storyboarding",
    summary:
      "Shaping clear and consistent interfaces through layout, visual hierarchy, and practical design decisions.",
  },
];
