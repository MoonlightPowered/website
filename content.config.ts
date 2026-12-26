import { defineCollection, z } from '@nuxt/content'

const createEnum = (options: [string, ...string[]]) => z.enum(options)

const createLinkSchema = () => z.object({
  label: z.string().nonempty(),
  to: z.string().nonempty(),
  icon: z.string().optional().editor({ input: 'icon' }),
  trailingIcon: z.string().optional().editor({ input: 'icon' }),
  size: createEnum(['xs', 'sm', 'md', 'lg', 'xl']).optional(),
  trailing: z.boolean().optional(),
  target: createEnum(['_blank', '_self']).optional(),
  color: createEnum(['primary', 'secondary', 'neutral', 'error', 'warning', 'success', 'info']).optional(),
  variant: createEnum(['solid', 'outline', 'subtle', 'soft', 'ghost', 'link']).optional()
})

export const collections = {
  content: defineCollection({
    source: 'index.yml',
    type: 'page',
    schema: z.object({
      hero: z.object({
        headline: z.string().optional(),
        links: z.array(createLinkSchema())
      }),
      feeling: z.object({
        headline: z.string().optional(),
        title: z.string().nonempty(),
        description: z.string().nonempty()
      }),
      infrastructure: z.object({
        headline: z.string().optional(),
        title: z.string().nonempty(),
        description: z.string().nonempty()
      }),
      software: z.object({
        headline: z.string().optional(),
        title: z.string().nonempty(),
        description: z.string().nonempty()
      })
    })
  }),
  contribute: defineCollection({
    source: 'contribute.yml',
    type: 'page',
    schema: z.object({
      sections: z.array(z.object({
        id: z.string().nonempty(),
        icon: z.string().optional().editor({ input: 'icon' }),
        title: z.string().nonempty(),
        description: z.string().nonempty(),
        links: z.array(createLinkSchema())
      }))
    })
  }),
  docs: defineCollection({
    source: 'docs/**',
    type: 'page',
    schema: z.object({
      // Minecraft version the page applies from, e.g. '26.3'.
      since: z.string().optional(),
      // The page is a stub (it also contains a `::placeholder` block).
      placeholder: z.boolean().optional(),
      // Buttons in the page header, as in the nuxt-docs template.
      links: z.array(createLinkSchema()).optional()
    })
  }),
  /*
   * Configuration file references shown by `::config` (`content/configs/<project>/**.yml`). Each file mirrors the
   * real config: a setting is `{ default, description? }`, anything else is a section. The tree has no fixed keys,
   * so nothing is declared here and Nuxt Content keeps it in `meta` (see `app/utils/config-tree.ts`).
   */
  configs: defineCollection({
    source: 'configs/**/*.yml',
    type: 'data',
    schema: z.object({})
  }),
  projects: defineCollection({
    source: 'projects/*.yml',
    type: 'data',
    schema: z.object({
      key: z.string().nonempty(),
      name: z.string().nonempty(),
      type: createEnum(['server', 'plugin', 'mod']),
      platform: z.string().optional(),
      order: z.number().optional(),
      status: createEnum(['alpha', 'beta', 'stable', 'eol']),
      tagline: z.string().nonempty(),
      description: z.string().nonempty(),
      logo: z.string().optional(),
      repository: z.string().optional(),
      sandrone: z.string().optional(),
      docs: z.boolean().optional(),
      javadocs: z.array(z.object({
        label: z.string().nonempty(),
        path: z.string().nonempty().optional(),
        url: z.string().nonempty().optional()
      }).refine(j => Boolean(j.path || j.url), { message: 'javadocs entries need a path or a url' })).optional(),
      notice: z.object({
        color: createEnum(['primary', 'secondary', 'neutral', 'error', 'warning', 'success', 'info']).optional(),
        title: z.string().nonempty(),
        description: z.string().nonempty()
      }).optional(),
      hero: z.object({
        headline: z.string().optional()
      }).optional(),
      features: z.array(z.object({
        icon: z.string().nonempty(),
        title: z.string().nonempty(),
        description: z.string().nonempty()
      })).optional(),
      seo: z.object({
        title: z.string().optional(),
        description: z.string().optional()
      }).optional()
    })
  })
}
