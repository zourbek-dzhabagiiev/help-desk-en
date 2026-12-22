export const NOW = new Date(2026, 11, 18, 12, 0, 0);

export const hoursFromNow = (h: number): string =>
  new Date(NOW.getTime() + h * 3600e3).toISOString();
