import type { ProfileCollectionItem } from '@nuxt/content'

export type Profile = ProfileCollectionItem
export type ProfileItem = Profile['favorites'][number]
export type GalleryPhoto = Profile['gallery'][number]
export type Photo = Profile['avatar']

/** Tyson's profile data from content/tyson.yml (shared, fetched once). */
export async function useProfile(): Promise<Profile> {
  const { data } = await useAsyncData('profile', () => queryCollection('profile').first())
  if (!data.value) {
    throw createError({ statusCode: 500, statusMessage: 'Profile data missing (content/tyson.yml)', fatal: true })
  }
  return data.value
}
