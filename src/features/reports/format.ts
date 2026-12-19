/* Числа отчёта: десятичная запятая, «—» вместо отсутствующих данных */
export const percentText = (v: number | null): string =>
  v === null ? '—' : `${String(v).replace('.', ',')} %`;

export const decimalText = (v: number | null): string =>
  v === null ? '—' : String(Math.round(v * 10) / 10).replace('.', ',');
