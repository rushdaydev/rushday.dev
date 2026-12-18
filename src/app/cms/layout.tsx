import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Rushday Studio",
    template: "%s — Rushday Studio",
  },
  description: "Private content management studio.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function CmsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
