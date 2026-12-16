export type ProjectTheme = "film" | "ledger";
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
    artworkDisclaimer?: string;
    link: string;
  };
}

export type Project = FeaturedProject | SupportingProject;
