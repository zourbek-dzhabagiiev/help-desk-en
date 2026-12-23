/* Saves a file to disk from a local URL through a temporary link */
export function saveUrl(url: string, name: string): void {
  Object.assign(document.createElement('a'), { href: url, download: name || 'file' }).click();
}
