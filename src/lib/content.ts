import type {
  FeaturedProject,
  SiteSettings,
  SkillItem,
  SupportingProject,
} from "./content.type";

export const profile = {
  name: "Rusydi Ahmad Azwari",
  location: "Bogor, Indonesia",
  email: "hi@rushday.dev",
  github: "https://github.com/rushdaydev",
  fiverr: "https://www.fiverr.com/s/lr3zPY2",
  intro: "I make digital things move, work, and feel like they belong.",
};

export const defaultSiteSettings: SiteSettings = {
  profile: {
    ...profile,
    timezone: "UTC+7",
    availability: "Available for selected projects",
  },
  hero: {
    rotatingWords: ["EXPERIENCE", "WEBSITE", "APPLICATION", "VIDEOS"],
    subtitle:
      "I build company profiles, web applications, and code-driven visuals through clean engineering, thoughtful interface work, and purposeful motion.",
  },
  about: {
    eyebrow: "01 / A little about me",
    headingLine1: "Design",
    headingLine2: "meets",
    headingAccent: "delivery.",
    avatarUrl: "media/avatar.a61dd48cdb14.jpg",
    portraitLabel: "RUSYDI AHMAD AZWARI / BOGOR, ID",
    lead: "I’m Rusydi, a developer who cares about how digital things work and how they make people feel.",
    paragraphs: [
      "My work spans web development, interface design, and code-driven visuals. I can take a project from an early idea or visual reference through to a working digital experience.",
      "I focus on clear layouts, useful interactions, and the systems that make each experience work. Before moving into development, I worked in telecom infrastructure, where I learned to solve problems under SLA deadlines during long afternoon-to-night shifts. That experience still shapes how I approach development: investigate the issue, understand the constraints, and build a reliable solution.",
    ],
  },
  workIntro: {
    topbarLabel: "02 / Selected work",
    topbarMeta: "Web applications · Interfaces · Creative tools",
    eyebrow: "Selected work / 2024—2026",
    description:
      "A selection of web applications, interfaces, and creative tools. The projects range from an illustration portfolio and internal business software to a workflow for turning articles and scripts into explainer videos.",
    facts: ["Web applications", "Creative tooling", "Interface systems"],
  },
  skillsIntro: {
    eyebrow: "04 / Capabilities",
    description:
      "I choose tools to suit the work, from building web applications to adding motion and developing visual ideas.",
  },
  contact: {
    eyebrow: "05 / Available for Web Projects",
    description:
      "Need a company profile, landing page, or web application for your business? Send your brief by email—clear scope, clean code, and reliable delivery.",
    footerNote: "Designed with intention / Built with care ❤️",
  },
};

export const projects: [FeaturedProject, ...SupportingProject[]] = [
  {
    number: "01",
    title: "Kestrel Build",
    category: "B2B COMPANY PROFILE",
    year: "2026",
    description:
      "A conversion-focused company profile for Kestrel Build, a commercial architecture and design-build firm. Built with React, TypeScript, and Tailwind CSS to showcase turnkey capabilities, project case studies, and lead generation.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Vite"],
    href: "https://kestrel.rushday.dev/",
    image: "https://assets.rushday.dev/projects/kerstrel.avif",
    media: null,
    featured: true,
    theme: "film", // sesuaikan jika ada opsi FeaturedProjectTheme lain
    featuredLabel: "Featured Project",
    linkLabel: "Visit live demo",
    heading: "Kestrel",
    subheading: "Build.",
    duration: "B2B Flagship",
    specs: "React • TypeScript • Tailwind",
    note: "Designed with a modern Swiss editorial system—combining fixed-cost transparency messaging, filterable case studies, and a discovery call booking flow.",
    visual: {
      description:
        "Preview of the Kestrel Build commercial architecture and design-build company profile.",
      transition: "Concept to Live Demo",
      title: "COMMERCIAL",
      titleAccent: "DESIGN-BUILD",
      steps: [
        "Swiss Editorial UI",
        "Filterable Case Studies",
        "Discovery Call Flow",
      ],
      category: "B2B ARCHITECTURE • NY / ATX",
      caption: "98.4% On-Schedule Delivery • $180M+ Value Delivered",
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
    title: "Orago",
    category: "E-COMMERCE STOREFRONT",
    year: "2024",
    description:
      "A full-stack organic grocery e-commerce storefront built for the Indonesian market. Engineered with Next.js, TypeScript, and Tailwind CSS with dynamic catalog filtering, cart management, and end-to-end checkout.",
    tags: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase Postgres",
      "REST API",
    ],
    href: "https://orago.rushday.dev/",
    image: "https://assets.rushday.dev/projects/orago.avif",
    media: null,
    theme: "ledger",
    featured: false,
    brief:
      "A fully operational organic grocery storefront built end to end with Next.js, TypeScript, and Tailwind CSS. Combines a warm editorial visual direction with practical e-commerce flows including category and price-range filters, wishlist, and cart management.",
    labels: {
      index: "E-commerce storefront",
      action: "Full-stack online store",
      artworkTop: "Orago",
      artworkBottom: "Grocer",
      artworkDescription:
        "Preview of the Orago organic grocery e-commerce storefront.",
      link: "Visit website",
    },
  },
  {
    number: "04",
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
    number: "05",
    title: "Internal Business App",
    category: "WEB APPLICATION",
    year: "2024",
    description:
      "Frontend engineering for an internal business application that processes company data and calculates taxes. I integrated REST APIs and collaborated daily with the backend team. The application includes role-based access control (RBAC).",
    tags: ["Next.js", "TypeScript", "REST API"],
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
  // {
  //   number: "06",
  //   title: "Explainer Engine",
  //   category: "CREATIVE AUTOMATION",
  //   year: "2025",
  //   description:
  //     "A code-driven workflow for turning written articles and scripts into paced explainer videos.",
  //   tags: ["Remotion", "React", "FFmpeg"],
  //   href: profile.fiverr,
  //   image: "https://assets.rushday.dev/projects/explainer-engine-showreel.avif",
  //   media: "https://assets.rushday.dev/projects/explainer-engine-showreel.mp4",
  //   theme: "film",
  //   featured: false,
  //   featuredLabel: "Code-driven video",
  //   linkLabel: "Fiverr project",
  //   heading: "Explainer",
  //   subheading: "Engine.",
  //   duration: "40.6 seconds",
  //   specs: "1920 × 1080 · 30 fps",
  //   note: "Click Play Showreel above to watch the 40.6s 1080p sample directly on this page.",
  //   visual: {
  //     description:
  //       "Static thumbnail preview of the Explainer Engine programmatic showreel.",
  //     transition: "Article → video",
  //     title: "From words",
  //     titleAccent: "to motion.",
  //     steps: ["Article", "Script", "Explainer"],
  //     category: "Creative automation",
  //     caption: "Conceptual preview",
  //   },
  // },
];

export const skills: SkillItem[] = [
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
