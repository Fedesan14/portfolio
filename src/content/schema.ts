import { z } from 'zod';

const localized = z.object({ es: z.string().min(8), en: z.string().min(8) }).strict();
const localizedList = z
  .object({ es: z.array(z.string()).min(1), en: z.array(z.string()).min(1) })
  .strict();
export const projectSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: localized,
    summary: localized,
    status: z.enum(['production', 'completed', 'mvp', 'operational', 'planned']),
    category: z.enum(['academic', 'personal', 'freelance', 'infrastructure']),
    year: z.number().int().min(2000).max(2100).optional(),
    approximateYear: z.boolean().optional(),
    roles: localizedList,
    technologies: z.array(z.string()).min(1),
    featured: z.boolean(),
    published: z.boolean(),
    order: z.number().int(),
    art: z.enum(['manada', 'slot', 'minilove', 'mortgage', 'infra', 'ecosystem']),
    links: z
      .array(
        z
          .object({ kind: z.enum(['website', 'repository']), url: z.url().startsWith('https://') })
          .strict(),
      )
      .optional(),
    images: z
      .array(z.object({ src: z.string().startsWith('/assets/'), alt: localized }).strict())
      .optional(),
  })
  .strict();
export const articleSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: localized,
    summary: localized,
    published: z.boolean(),
    date: z.iso.date(),
  })
  .strict();
export type ProjectMeta = z.infer<typeof projectSchema>;
export type ArticleMeta = z.infer<typeof articleSchema>;
