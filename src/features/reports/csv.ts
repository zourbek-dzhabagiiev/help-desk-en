/* Имя файла выгрузки: дата по UTC, как в прежней версии */
export const csvFileName = (now: Date): string => `zayavki-${now.toISOString().slice(0, 10)}.csv`;

const REVOKE_DELAY_MS = 30_000;

/* Файл CSV собирает сервер; здесь он только сохраняется как есть, без перекодирования */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
