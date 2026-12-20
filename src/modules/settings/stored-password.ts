/**
 * Opens a stored settings password for the admin Settings screen.
 * Ciphertext stays out of the result. A bad envelope yields an empty string.
 */

export function openStoredPassword(
  ciphertext: string | null | undefined,
  decrypt: (serialized: string) => string,
): string {
  if (!ciphertext) return "";
  try {
    return decrypt(ciphertext);
  } catch {
    return "";
  }
}
