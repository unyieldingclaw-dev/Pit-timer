export const pad = (n: number): string => String(n).padStart(2, '0');

export const fmt = (s: number): string => {
  s = Math.max(0, s);
  if (s >= 3600) {
    return `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  }
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};

export const fmtShort = (s: number): string => {
  s = Math.max(0, s);
  if (s >= 3600) {
    return `${Math.floor(s / 3600)}h ${pad(Math.floor((s % 3600) / 60))}m`;
  }
  return `${Math.floor(s / 60)}m`;
};
