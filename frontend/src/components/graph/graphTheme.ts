/**
 * One source of truth for node colours. The canvas can't read Tailwind
 * classes, so these are plain hex values — chosen to stay legible on both
 * the light and dark canvas.
 */
export const NODE_COLORS: Record<string, string> = {
  Feature: "#14A085",
  Actor: "#D97706",
  API: "#7C5CD6",
  DB_Table: "#D64570",
};

export const NODE_FALLBACK = "#7A8792";

export const colorFor = (type: string) => NODE_COLORS[type] ?? NODE_FALLBACK;

/** Reads a design token off the document so canvas text follows the theme. */
export const cssVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();
