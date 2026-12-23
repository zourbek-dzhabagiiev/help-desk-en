/* Report numbers: “—” in place of missing data */
export const percentText = (v: number | null): string => (v === null ? '—' : `${v}%`);

export const decimalText = (v: number | null): string =>
  v === null ? '—' : String(Math.round(v * 10) / 10);
