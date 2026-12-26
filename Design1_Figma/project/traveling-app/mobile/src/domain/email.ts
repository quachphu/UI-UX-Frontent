/** Checks the shape only. The code we send proves that the address is real. */
export const validEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
