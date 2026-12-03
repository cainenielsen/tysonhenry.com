import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const photo = z.object({
  src: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
})

const item = z.object({
  label: z.string(),
  icon: z.string(),
  note: z.string().optional(),
  tag: z.string().optional(),
})

export default defineContentConfig({
  collections: {
    profile: defineCollection({
      type: 'data',
      source: 'tyson.yml',
      schema: z.object({
        name: z.string(),
        tagline: z.string(),
        avatar: photo,
        aboutPhoto: photo,
        birthYear: z.number(),
        birthMonth: z.number(),
        grade: z.string(),
        home: z.string(),
        about: z.array(z.string()),
        ledes: z.object({
          favorites: z.string(),
          adventures: z.string(),
          family: z.string(),
        }),
        favorites: z.array(item),
        school: z.object({
          intro: z.string(),
          subjects: z.array(item),
          facts: z.array(item),
        }),
        adventures: z.array(item),
        growUp: z.array(item),
        family: z.array(item),
        familyPhoto: photo,
        gallery: z.array(z.object({
          src: z.string(),
          alt: z.string(),
          caption: z.string(),
          wide: z.boolean().optional(),
          tall: z.boolean().optional(),
          position: z.string().optional(),
        })),
      }),
    }),
  },
})
