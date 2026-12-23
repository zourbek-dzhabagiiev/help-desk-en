/* Export file name: the UTC date */
export const csvFileName = (now: Date): string => `tickets-${now.toISOString().slice(0, 10)}.csv`;

const REVOKE_DELAY_MS = 30_000;

/* The API builds the CSV file; here it is only saved as is, without re-encoding */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
