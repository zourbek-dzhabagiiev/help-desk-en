/* Report numbers: a decimal comma, “—” in place of missing data */
export const percentText = (v: number | null): string =>
  v === null ? '—' : `${String(v).replace('.', ',')} %`;

export const decimalText = (v: number | null): string =>
  v === null ? '—' : String(Math.round(v * 10) / 10).replace('.', ',');
