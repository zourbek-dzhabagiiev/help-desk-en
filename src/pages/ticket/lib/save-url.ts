/* Сохраняет файл на диск по локальному адресу через временную ссылку */
export function saveUrl(url: string, name: string): void {
  Object.assign(document.createElement('a'), { href: url, download: name || 'file' }).click();
}
