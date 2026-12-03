/** Age that is right at build time and refreshed in the browser between rebuilds. */
export function useAge(birthYear: number, birthMonth: number) {
  const age = ref(ageFromBirth(birthYear, birthMonth))
  onMounted(() => {
    age.value = ageFromBirth(birthYear, birthMonth)
  })
  return age
}
