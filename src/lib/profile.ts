export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Graduated']
export const BRANCHES = ['ECE', 'EEE', 'Electrical', 'Electronics', 'Other']

/**
 * Certificates are printed in English letters, so names must use the Latin alphabet
 * (accents, spaces, dots, apostrophes and hyphens are fine).
 */
export function nameProblem(name: string): string | null {
  const value = name.trim()
  if (value.length < 2) return 'Please enter your full name.'
  if (value.length > 80) return 'Please keep your name under 80 characters.'
  if (!/^[\p{Script=Latin}\p{M}\s.,'’-]+$/u.test(value)) {
    return 'Please write your name in English letters. It is printed on your certificates.'
  }
  return null
}
