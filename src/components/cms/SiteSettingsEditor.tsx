"use client";

import { useState, useTransition } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { SiteSettings } from "@/lib/content.type";
import { updateSiteSettingsAction } from "@/app/cms/actions";
import { hasUnsavedChanges } from "@/lib/cms/quickWins";
import { CmsToast, type ToastState } from "./CmsToast";
import { R2ImageUploadButton } from "./R2ImageUploadButton";
import { useUnsavedGuard } from "./useUnsavedGuard";

type SiteSettingsEditorProps = {
  initialSettings: SiteSettings;
  r2UploadEnabled?: boolean;
};

type SectionTab = "profile" | "hero" | "about" | "work" | "skills" | "contact";

const TABS: { id: SectionTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "hero", label: "Hero" },
  { id: "about", label: "About" },
  { id: "work", label: "Work Intro" },
  { id: "skills", label: "Skills Intro" },
  { id: "contact", label: "Contact" },
];

const INPUT_CLASS =
  "mt-1.5 block w-full border border-white/15 bg-ink px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none";

const LABEL_CLASS = "block text-xs font-medium text-white/80";

export function SiteSettingsEditor({
  initialSettings,
  r2UploadEnabled = false,
}: SiteSettingsEditorProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>("profile");
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [savedSnapshot, setSavedSnapshot] =
    useState<SiteSettings>(initialSettings);
  const [avatarError, setAvatarError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastState>(null);
  const [isPending, startTransition] = useTransition();

  const isDirty = hasUnsavedChanges(savedSnapshot, form);
  useUnsavedGuard(isDirty);

  const handleSave = () => {
    setFieldErrors({});
    startTransition(async () => {
      const result = await updateSiteSettingsAction(form);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setToast({
          tone: "error",
          message: result.error ?? "Failed to save site content.",
        });
        return;
      }

      const nextSaved: SiteSettings = {
        ...form,
        updatedAt: result.data?.updatedAt ?? form.updatedAt,
      };
      setForm(nextSaved);
      setSavedSnapshot(nextSaved);
      setToast({
        tone: "success",
        message: "Site content saved and published live.",
      });
    });
  };

  const resolvePreviewUrl = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "";
    if (
      trimmed.startsWith("https://") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("/")
    ) {
      return trimmed;
    }
    const base = process.env.NEXT_PUBLIC_ASSET_BASE_URL?.trim().replace(
      /\/+$/,
      "",
    );
    return base ? `${base}/${trimmed.replace(/^\/+/, "")}` : "/media/avatar.jpg";
  };

  const previewAvatarSrc = resolvePreviewUrl(form.about.avatarUrl);

  return (
    <div className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Site Content
          </h1>
          <p className="mt-1.5 text-sm text-white/60">
            Manage profile identity, hero copy, biography, section intros, and
            contact details.
          </p>
        </div>
        <div className="flex items-center gap-4">
          {isDirty && (
            <span className="text-xs font-medium text-amber-400 whitespace-nowrap">
              Unsaved changes
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-2 bg-accent px-5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            <Save size={15} aria-hidden="true" />
            <span>{isPending ? "Saving..." : "Save & Publish"}</span>
          </button>
        </div>
      </div>

      {/* Segmented Section Tabs */}
      <div
        role="tablist"
        aria-label="Site content sections"
        className="flex flex-wrap gap-1 border border-white/10 bg-surface p-1"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-9 cursor-pointer px-3.5 text-xs font-medium transition-colors whitespace-nowrap ${
                selected
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Section Panel */}
      <div className="border border-white/10 bg-surface p-6 md:p-8">
        {activeTab === "profile" && (
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={LABEL_CLASS}>
                Full Name
              </label>
              <input
                id="profile-name"
                value={form.profile.name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, name: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
              {fieldErrors["profile.name"] && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors["profile.name"]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-email" className={LABEL_CLASS}>
                Public Contact Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={form.profile.email}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, email: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
              {fieldErrors["profile.email"] && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors["profile.email"]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-location" className={LABEL_CLASS}>
                Location
              </label>
              <input
                id="profile-location"
                value={form.profile.location}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, location: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="profile-timezone" className={LABEL_CLASS}>
                Timezone Label
              </label>
              <input
                id="profile-timezone"
                value={form.profile.timezone}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, timezone: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="profile-availability" className={LABEL_CLASS}>
                Availability Notice (Hero Top Bar)
              </label>
              <input
                id="profile-availability"
                value={form.profile.availability}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, availability: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="profile-github" className={LABEL_CLASS}>
                GitHub URL
              </label>
              <input
                id="profile-github"
                type="url"
                value={form.profile.github}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, github: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              {fieldErrors["profile.github"] && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors["profile.github"]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="profile-fiverr" className={LABEL_CLASS}>
                Fiverr / Secondary Profile URL
              </label>
              <input
                id="profile-fiverr"
                type="url"
                value={form.profile.fiverr}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, fiverr: e.target.value },
                  }))
                }
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
              {fieldErrors["profile.fiverr"] && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors["profile.fiverr"]}
                </p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="profile-intro" className={LABEL_CLASS}>
                Short Bio / Metadata Intro
              </label>
              <textarea
                id="profile-intro"
                rows={2}
                value={form.profile.intro}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    profile: { ...p.profile, intro: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}

        {activeTab === "hero" && (
          <div className="space-y-6">
            <div>
              <label htmlFor="hero-subtitle" className={LABEL_CLASS}>
                Hero Subheadline
              </label>
              <textarea
                id="hero-subtitle"
                rows={3}
                value={form.hero.subtitle}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    hero: { ...p.hero, subtitle: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className={LABEL_CLASS}>
                  Rotating Accent Words (&ldquo;Building digital ___&rdquo;)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      hero: {
                        ...p.hero,
                        rotatingWords: [...p.hero.rotatingWords, "SYSTEMS"],
                      },
                    }))
                  }
                  disabled={form.hero.rotatingWords.length >= 8}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1 text-xs text-accent hover:text-accent-hover disabled:opacity-40"
                >
                  <Plus size={14} />
                  <span>Add word</span>
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {form.hero.rotatingWords.map((word, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="w-7 font-mono text-xs tabular-nums text-white/40">
                      0{index + 1}
                    </span>
                    <input
                      value={word}
                      onChange={(e) => {
                        const next = [...form.hero.rotatingWords];
                        next[index] = e.target.value.toUpperCase();
                        setForm((p) => ({
                          ...p,
                          hero: { ...p.hero, rotatingWords: next },
                        }));
                      }}
                      className="block flex-1 border border-white/15 bg-ink px-3 py-2 font-mono text-sm uppercase text-white focus:border-accent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (form.hero.rotatingWords.length <= 1) return;
                        setForm((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            rotatingWords: p.hero.rotatingWords.filter(
                              (_, i) => i !== index,
                            ),
                          },
                        }));
                      }}
                      disabled={form.hero.rotatingWords.length <= 1}
                      aria-label={`Remove rotating word ${word}`}
                      className="grid size-9 cursor-pointer place-items-center border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "about" && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="about-eyebrow" className={LABEL_CLASS}>
                  Section Eyebrow
                </label>
                <input
                  id="about-eyebrow"
                  value={form.about.eyebrow}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, eyebrow: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="about-portrait-label" className={LABEL_CLASS}>
                  Portrait Caption
                </label>
                <input
                  id="about-portrait-label"
                  value={form.about.portraitLabel}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, portraitLabel: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label htmlFor="about-h1" className={LABEL_CLASS}>
                  Heading Line 1
                </label>
                <input
                  id="about-h1"
                  value={form.about.headingLine1}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, headingLine1: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="about-h2" className={LABEL_CLASS}>
                  Heading Line 2
                </label>
                <input
                  id="about-h2"
                  value={form.about.headingLine2}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, headingLine2: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="about-h3" className={LABEL_CLASS}>
                  Heading Accent Word
                </label>
                <input
                  id="about-h3"
                  value={form.about.headingAccent}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, headingAccent: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid gap-6 border-t border-white/10 pt-6 md:grid-cols-[1fr_140px]">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="about-avatar" className={LABEL_CLASS}>
                    Portrait URL or R2 Object Key
                  </label>
                  <R2ImageUploadButton
                    enabled={r2UploadEnabled}
                    folder="media"
                    slugHint="avatar"
                    onUploaded={(url) => {
                      setAvatarError(false);
                      setForm((p) => ({
                        ...p,
                        about: { ...p.about, avatarUrl: url },
                      }));
                      setToast({
                        tone: "success",
                        message:
                          "Portrait uploaded to R2. Remember to Save & Publish.",
                      });
                    }}
                    onError={(message) => setToast({ tone: "error", message })}
                  />
                </div>
                <input
                  id="about-avatar"
                  value={form.about.avatarUrl}
                  onChange={(e) => {
                    setAvatarError(false);
                    setForm((p) => ({
                      ...p,
                      about: { ...p.about, avatarUrl: e.target.value },
                    }));
                  }}
                  placeholder="https://assets.rushday.dev/media/avatar.jpg"
                  className={`${INPUT_CLASS} font-mono text-xs`}
                />
                <p className="mt-1.5 text-xs text-white/45">
                  Accepts full <code className="font-mono">https://</code> URL,{" "}
                  <code className="font-mono">/media/...</code> local path, or R2
                  key like <code className="font-mono">media/avatar.jpg</code>.
                </p>
                {fieldErrors["about.avatarUrl"] && (
                  <p className="mt-1 text-xs text-red-400">
                    {fieldErrors["about.avatarUrl"]}
                  </p>
                )}
              </div>
              <div className="flex h-36 w-full items-center justify-center overflow-hidden border border-white/10 bg-ink">
                {previewAvatarSrc && !avatarError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewAvatarSrc}
                    alt="Portrait preview"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="px-2 text-center font-mono text-[11px] text-white/40">
                    No preview
                  </span>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="about-lead" className={LABEL_CLASS}>
                Lead Statement
              </label>
              <textarea
                id="about-lead"
                rows={2}
                value={form.about.lead}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    about: { ...p.about, lead: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className={LABEL_CLASS}>Biography Paragraphs</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        paragraphs: [...p.about.paragraphs, ""],
                      },
                    }))
                  }
                  disabled={form.about.paragraphs.length >= 6}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1 text-xs text-accent hover:text-accent-hover disabled:opacity-40"
                >
                  <Plus size={14} />
                  <span>Add paragraph</span>
                </button>
              </div>
              <div className="mt-3 space-y-3">
                {form.about.paragraphs.map((paragraph, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <textarea
                      rows={3}
                      value={paragraph}
                      onChange={(e) => {
                        const next = [...form.about.paragraphs];
                        next[index] = e.target.value;
                        setForm((p) => ({
                          ...p,
                          about: { ...p.about, paragraphs: next },
                        }));
                      }}
                      className="block flex-1 border border-white/15 bg-ink px-3.5 py-2.5 text-sm text-white focus:border-accent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (form.about.paragraphs.length <= 1) return;
                        setForm((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            paragraphs: p.about.paragraphs.filter(
                              (_, i) => i !== index,
                            ),
                          },
                        }));
                      }}
                      disabled={form.about.paragraphs.length <= 1}
                      aria-label={`Remove paragraph ${index + 1}`}
                      className="grid size-9 shrink-0 cursor-pointer place-items-center border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "work" && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="work-topbar-label" className={LABEL_CLASS}>
                  Topbar Label
                </label>
                <input
                  id="work-topbar-label"
                  value={form.workIntro.topbarLabel}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      workIntro: { ...p.workIntro, topbarLabel: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="work-topbar-meta" className={LABEL_CLASS}>
                  Topbar Metadata
                </label>
                <input
                  id="work-topbar-meta"
                  value={form.workIntro.topbarMeta}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      workIntro: { ...p.workIntro, topbarMeta: e.target.value },
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="work-eyebrow" className={LABEL_CLASS}>
                Work Section Eyebrow
              </label>
              <input
                id="work-eyebrow"
                value={form.workIntro.eyebrow}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    workIntro: { ...p.workIntro, eyebrow: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="work-description" className={LABEL_CLASS}>
                Work Section Introduction
              </label>
              <textarea
                id="work-description"
                rows={3}
                value={form.workIntro.description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    workIntro: { ...p.workIntro, description: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className={LABEL_CLASS}>Focus Pillars</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      workIntro: {
                        ...p.workIntro,
                        facts: [...p.workIntro.facts, ""],
                      },
                    }))
                  }
                  disabled={form.workIntro.facts.length >= 6}
                  className="inline-flex min-h-8 cursor-pointer items-center gap-1 text-xs text-accent hover:text-accent-hover disabled:opacity-40"
                >
                  <Plus size={14} />
                  <span>Add focus</span>
                </button>
              </div>
              <div className="mt-3 space-y-2.5">
                {form.workIntro.facts.map((fact, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      value={fact}
                      onChange={(e) => {
                        const next = [...form.workIntro.facts];
                        next[index] = e.target.value;
                        setForm((p) => ({
                          ...p,
                          workIntro: { ...p.workIntro, facts: next },
                        }));
                      }}
                      className="block flex-1 border border-white/15 bg-ink px-3 py-2 text-sm text-white focus:border-accent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (form.workIntro.facts.length <= 1) return;
                        setForm((p) => ({
                          ...p,
                          workIntro: {
                            ...p.workIntro,
                            facts: p.workIntro.facts.filter(
                              (_, i) => i !== index,
                            ),
                          },
                        }));
                      }}
                      disabled={form.workIntro.facts.length <= 1}
                      aria-label={`Remove focus ${index + 1}`}
                      className="grid size-9 cursor-pointer place-items-center border border-white/10 text-white/50 hover:border-red-500/40 hover:text-red-400 disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div className="space-y-6">
            <div>
              <label htmlFor="skills-eyebrow" className={LABEL_CLASS}>
                Capabilities Eyebrow
              </label>
              <input
                id="skills-eyebrow"
                value={form.skillsIntro.eyebrow}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    skillsIntro: { ...p.skillsIntro, eyebrow: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="skills-description" className={LABEL_CLASS}>
                Capabilities Intro Copy
              </label>
              <textarea
                id="skills-description"
                rows={3}
                value={form.skillsIntro.description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    skillsIntro: {
                      ...p.skillsIntro,
                      description: e.target.value,
                    },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}

        {activeTab === "contact" && (
          <div className="space-y-6">
            <div>
              <label htmlFor="contact-eyebrow" className={LABEL_CLASS}>
                Contact Section Eyebrow
              </label>
              <input
                id="contact-eyebrow"
                value={form.contact.eyebrow}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    contact: { ...p.contact, eyebrow: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="contact-description" className={LABEL_CLASS}>
                Closing Call-to-Action Copy
              </label>
              <textarea
                id="contact-description"
                rows={3}
                value={form.contact.description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    contact: { ...p.contact, description: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="contact-footer" className={LABEL_CLASS}>
                Footer Sign-Off Note
              </label>
              <input
                id="contact-footer"
                value={form.contact.footerNote}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    contact: { ...p.contact, footerNote: e.target.value },
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
        )}
      </div>

      {form.updatedAt && (
        <p className="font-mono text-xs tabular-nums text-white/40">
          Last published:{" "}
          {new Intl.DateTimeFormat("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "UTC",
          }).format(new Date(form.updatedAt))}{" "}
          UTC
        </p>
      )}

      <CmsToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
