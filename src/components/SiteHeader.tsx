"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { href: "#work", label: "WORK" },
  { href: "#about", label: "ABOUT" },
  { href: "#playground", label: "PLAYGROUND" },
  { href: "#contact", label: "CONTACT" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  return (
    <header className="page-gutter fixed inset-x-0 top-0 z-50 flex h-[4.5rem] items-center justify-between border-b border-white/10 bg-ink/90 backdrop-blur-sm">
      <a
        href="#top"
        className="font-mono text-sm tracking-tight"
        aria-label="Rusydi home"
      >
        R<span className="text-accent">.</span>A
        <span className="ml-2 text-xs text-white/60">/ CREATIVE DEVELOPER</span>
      </a>
      <nav
        className="hidden items-center gap-8 md:flex"
        aria-label="Main navigation"
      >
        {links.map((link) => (
          <a
            key={link.href}
            className="site-header-link font-mono text-[11px] tracking-widest text-white/70 transition-colors hover:text-accent"
            href={link.href}
          >
            {link.label}
          </a>
        ))}
        <a
          href="mailto:rusdaii.html@gmail.com"
          className="flex min-h-11 items-center gap-2 font-mono text-[11px] text-accent"
        >
          LET’S TALK <ArrowUpRight size={14} />
        </a>
      </nav>
      <button
        ref={menuButtonRef}
        type="button"
        className="grid size-11 place-items-center md:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls={open ? "mobile-navigation" : undefined}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <nav
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-b border-white/10 bg-ink px-5 py-4 md:hidden"
          aria-label="Mobile navigation"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          {links.map((link) => (
            <a
              onClick={() => setOpen(false)}
              key={link.href}
              className="flex min-h-12 items-center border-b border-white/10 font-mono text-sm"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
