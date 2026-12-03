import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'

const root = resolve(__dirname, '../..')
const data = parse(readFileSync(resolve(root, 'content/tyson.yml'), 'utf8'))
const icons = {
  'fa6-solid': JSON.parse(readFileSync(resolve(root, 'node_modules/@iconify-json/fa6-solid/icons.json'), 'utf8')),
}

const items = [
  ...data.favorites,
  ...data.school.subjects,
  ...data.school.facts,
  ...data.adventures,
  ...data.growUp,
  ...data.family,
] as { label: string, icon: string, note?: string }[]

describe('content/tyson.yml', () => {
  it('only uses Font Awesome icons that exist', () => {
    for (const item of items) {
      const [prefix, name] = item.icon.split(':') as [keyof typeof icons, string]
      const set = icons[prefix]
      expect(set, `unknown icon set in ${item.icon}`).toBeDefined()
      expect(Boolean(set.icons[name] || set.aliases?.[name]), `missing icon ${item.icon}`).toBe(true)
    }
  })

  it('points gallery and profile photos at real files', () => {
    const photos = [data.avatar, data.aboutPhoto, data.familyPhoto, ...data.gallery].map((p: { src: string }) => p.src)
    for (const src of photos) {
      expect(existsSync(resolve(root, 'public', `.${src}`)), src).toBe(true)
    }
  })

  it('has alt text for every photo and a caption for every gallery photo', () => {
    for (const p of [data.avatar, data.aboutPhoto, data.familyPhoto]) {
      expect(p.alt?.length).toBeGreaterThan(10)
    }
    for (const p of data.gallery) {
      expect(p.alt?.length).toBeGreaterThan(10)
      expect(p.caption?.length).toBeGreaterThan(0)
    }
  })

  it('never publishes a full birth date', () => {
    expect(data).not.toHaveProperty('birthday')
    expect(data).not.toHaveProperty('birthDay')
  })
})
