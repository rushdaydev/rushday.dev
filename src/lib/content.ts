export const profile = {
  name: "Rusydi Ahmad Azwari",
  location: "Bogor, Indonesia",
  email: "rusdaii.html@gmail.com",
  github: "https://github.com/rusdaii",
  fiverr: "https://www.fiverr.com/s/lr3zPY2",
  intro: "I make digital things move, work, and feel like they belong.",
};

export type ProjectTheme = "film" | "ledger" | "studio";
export type FeaturedProjectTheme = Extract<ProjectTheme, "film">;
export type SupportingProjectTheme = Exclude<
  ProjectTheme,
  FeaturedProjectTheme
>;

interface ProjectBase {
  number: string;
  title: string;
  category: string;
  year: string;
  description: string;
  tags: string[];
  href: string;
  image: string | null;
  media: string | null;
}

export interface FeaturedProject extends ProjectBase {
  featured: true;
  theme: FeaturedProjectTheme;
  featuredLabel: string;
  linkLabel: string;
  heading: string;
  subheading: string;
  duration: string;
  specs: string;
  note: string;
  visual: {
    description: string;
    transition: string;
    title: string;
    titleAccent: string;
    steps: [string, string, string];
    category: string;
    caption: string;
  };
}

export interface SupportingProject extends ProjectBase {
  featured: false;
  theme: SupportingProjectTheme;
  brief: string;
  labels: {
    index: string;
    action: string;
    artworkTop: string;
    artworkBottom: string;
    artworkDescription: string;
    link: string;
  };
}

export type Project = FeaturedProject | SupportingProject;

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
    image: "/media/fiverr-showreel-poster.png",
    media: "/media/fiverr-showreel-16x9.mp4",
    theme: "film",
    featured: true,
    featuredLabel: "Creative tooling",
    linkLabel: "Fiverr project",
    heading: "Explainer",
    subheading: "Engine.",
    duration: "40.6 seconds",
    specs: "1920 × 1080 · 30 fps",
    note: "The visual above is a designed project graphic, not a screenshot of the application.",
    visual: {
      description:
        "Conceptual artwork illustrating a workflow from article and script to explainer video. This is not an application screenshot.",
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
    title: "Accounting UI",
    category: "WEB APPLICATION",
    year: "2024",
    description:
      "An internal accounting interface focused on ledger workflows, financial reporting, and REST API integration.",
    tags: ["React", "JavaScript", "REST API"],
    href: profile.github,
    image: null,
    media: null,
    theme: "ledger",
    featured: false,
    brief:
      "The project focuses on ledger-oriented workflows and reporting. Public interface screenshots are not available, so the preview is presented as a visual abstraction rather than a screenshot of the internal application.",
    labels: {
      index: "Internal web application",
      action: "Internal tool",
      artworkTop: "Ledger",
      artworkBottom: "Web app",
      artworkDescription:
        "Abstract ledger-inspired project artwork, not a screenshot of the accounting application.",
      link: "GitHub profile",
    },
  },
  {
    number: "03",
    title: "RUSYDI.DEV / v1",
    category: "PORTFOLIO SYSTEM",
    year: "2026",
    description:
      "An earlier iteration of my personal website, with a Supabase CMS for publishing projects and handling asynchronous inquiries.",
    tags: ["Next.js", "TypeScript", "Supabase"],
    href: profile.github,
    image: null,
    media: null,
    theme: "studio",
    featured: false,
    brief:
      "A personal web presence with project publishing and asynchronous inquiry handling, supported by a Supabase CMS. The preview is a typographic project graphic rather than a screenshot of the website.",
    labels: {
      index: "Portfolio system",
      action: "Personal website",
      artworkTop: "Personal site",
      artworkBottom: "V1",
      artworkDescription:
        "Abstract typographic artwork for the earlier RUSYDI.DEV personal website, not a website screenshot.",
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
