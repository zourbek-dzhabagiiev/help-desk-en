/* Short input “12” means a number of the current year: 2026-00012 */
export function ticketNumberQuery(input: string, year: number): string {
  const value = input.trim();
  return /^\d+$/.test(value) ? `${year}-${value.padStart(5, '0')}` : value;
}
