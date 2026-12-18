import { z } from "zod";
import { isSafeLinkUrl, isSafeMediaReference } from "@/lib/supabase/config";

const safeUrlSchema = z
  .string()
  .trim()
  .min(1, "URL is required.")
  .refine(isSafeLinkUrl, {
    message: "Must be a valid https://, http://, or root-relative / URL.",
  });

const optionalSafeMediaSchema = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .refine((val) => val === null || isSafeMediaReference(val), {
    message:
      "Must be an https:// URL, root-relative /path, or R2 object key (e.g. projects/cover.avif).",
  });

const requiredSafeMediaSchema = z
  .string()
  .trim()
  .min(1, "Asset URL or R2 key is required.")
  .refine(isSafeMediaReference, {
    message:
      "Must be an https:// URL, root-relative /path, or R2 object key (e.g. media/avatar.jpg).",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const siteSettingsSchema = z.object({
  profile: z.object({
    name: z.string().trim().min(1, "Name is required.").max(120),
    location: z.string().trim().min(1, "Location is required.").max(120),
    timezone: z.string().trim().min(1, "Timezone is required.").max(40),
    email: z.string().trim().email("Enter a valid contact email."),
    github: safeUrlSchema,
    fiverr: safeUrlSchema,
    intro: z.string().trim().min(1, "Intro is required.").max(280),
    availability: z
      .string()
      .trim()
      .min(1, "Availability label is required.")
      .max(120),
  }),
  hero: z.object({
    rotatingWords: z
      .array(z.string().trim().min(1).max(32))
      .min(1, "Add at least one rotating hero word.")
      .max(8, "Maximum 8 rotating words."),
    subtitle: z.string().trim().min(1, "Hero subtitle is required.").max(400),
  }),
  about: z.object({
    eyebrow: z.string().trim().min(1, "Eyebrow is required.").max(80),
    headingLine1: z.string().trim().min(1, "Required.").max(40),
    headingLine2: z.string().trim().min(1, "Required.").max(40),
    headingAccent: z.string().trim().min(1, "Required.").max(40),
    avatarUrl: requiredSafeMediaSchema,
    portraitLabel: z.string().trim().min(1, "Portrait label is required.").max(120),
    lead: z.string().trim().min(1, "Lead statement is required.").max(360),
    paragraphs: z
      .array(z.string().trim().min(1).max(1200))
      .min(1, "Add at least one about paragraph.")
      .max(6, "Maximum 6 paragraphs."),
  }),
  workIntro: z.object({
    topbarLabel: z.string().trim().min(1).max(80),
    topbarMeta: z.string().trim().min(1).max(160),
    eyebrow: z.string().trim().min(1).max(80),
    description: z.string().trim().min(1).max(600),
    facts: z
      .array(z.string().trim().min(1).max(60))
      .min(1, "Add at least one work focus item.")
      .max(6),
  }),
  skillsIntro: z.object({
    eyebrow: z.string().trim().min(1).max(80),
    description: z.string().trim().min(1).max(400),
  }),
  contact: z.object({
    eyebrow: z.string().trim().min(1).max(80),
    description: z.string().trim().min(1).max(500),
    footerNote: z.string().trim().min(1).max(160),
  }),
});

export const featuredMetaSchema = z.object({
  featuredLabel: z.string().trim().min(1, "Featured label is required.").max(80),
  linkLabel: z.string().trim().min(1, "Link label is required.").max(80),
  heading: z.string().trim().min(1, "Heading is required.").max(60),
  subheading: z.string().trim().max(60),
  duration: z.string().trim().min(1, "Sample output label is required.").max(80),
  specs: z.string().trim().min(1, "Specs label is required.").max(120),
  note: z.string().trim().min(1, "Note is required.").max(400),
  visual: z.object({
    description: z.string().trim().min(1).max(300),
    transition: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1).max(60),
    titleAccent: z.string().trim().min(1).max(60),
    steps: z.tuple([
      z.string().trim().min(1).max(60),
      z.string().trim().min(1).max(60),
      z.string().trim().min(1).max(60),
    ]),
    category: z.string().trim().min(1).max(80),
    caption: z.string().trim().min(1).max(140),
  }),
});

export const supportingMetaSchema = z.object({
  brief: z.string().trim().min(1, "Project brief is required.").max(1000),
  labels: z.object({
    index: z.string().trim().min(1, "Index label is required.").max(80),
    action: z.string().trim().min(1, "Action label is required.").max(80),
    artworkTop: z.string().trim().min(1, "Artwork top label is required.").max(60),
    artworkBottom: z
      .string()
      .trim()
      .min(1, "Artwork bottom label is required.")
      .max(60),
    artworkDescription: z
      .string()
      .trim()
      .min(1, "Artwork alt description is required.")
      .max(300),
    artworkDisclaimer: z
      .string()
      .trim()
      .max(80)
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined)),
    link: z.string().trim().min(1, "Link label is required.").max(60),
  }),
});

export const projectInputSchema = z
  .object({
    id: z.string().uuid().optional(),
    slug: z
      .string()
      .trim()
      .min(2, "Slug is required.")
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        message: "Slug must be lowercase letters, numbers, and hyphens only.",
      }),
    number: z.string().trim().min(1, "Number is required.").max(12),
    title: z.string().trim().min(1, "Title is required.").max(120),
    category: z.string().trim().min(1, "Category is required.").max(80),
    year: z.string().trim().min(4, "Year is required.").max(16),
    description: z.string().trim().min(1, "Description is required.").max(1000),
    tags: z
      .array(z.string().trim().min(1).max(40))
      .min(1, "Add at least one technology tag.")
      .max(12),
    href: safeUrlSchema,
    image_url: optionalSafeMediaSchema,
    media_url: optionalSafeMediaSchema,
    featured: z.boolean(),
    sort_order: z.number().int().min(0).max(9999),
    is_published: z.boolean(),
    featured_meta: featuredMetaSchema.nullable().optional(),
    supporting_meta: supportingMetaSchema.nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.featured && !data.featured_meta) {
      ctx.addIssue({
        code: "custom",
        path: ["featured_meta"],
        message: "Featured project details are required when Featured is enabled.",
      });
    }
    if (!data.featured && !data.supporting_meta) {
      ctx.addIssue({
        code: "custom",
        path: ["supporting_meta"],
        message:
          "Supporting project brief and labels are required when Featured is off.",
      });
    }
  });

export const skillInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Slug must be lowercase letters, numbers, and hyphens only.",
    }),
  number: z.string().trim().min(1, "Number is required.").max(12),
  group_name: z.string().trim().min(1, "Group name is required.").max(80),
  items: z.string().trim().min(1, "Items list is required.").max(300),
  summary: z.string().trim().min(1, "Summary is required.").max(500),
  sort_order: z.number().int().min(0).max(9999),
  is_published: z.boolean(),
});

export function formatZodErrors(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const firstMessage =
    error.issues[0]?.message ?? "Please review the highlighted fields.";
  return { message: firstMessage, fieldErrors };
}
