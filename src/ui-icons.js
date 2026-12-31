// Линейные интерфейсные значки. Никаких эмодзи и внешних шрифтов.

const PATHS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.2 4.2L19 6.8"/>',
  'chevron-right': '<path d="M9 5l7 7-7 7"/>',
  'chevron-left': '<path d="M15 5l-7 7 7 7"/>',
  'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  rooms: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M3 21h18M10 21v-5h4v5"/><path d="M9 8h.01M15 8h.01"/>',
  ask: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
  notebook: '<path d="M2.5 5.5A2.5 2.5 0 0 1 5 3h6v18H5a2.5 2.5 0 0 0-2.5 2.5V5.5z"/><path d="M21.5 5.5A2.5 2.5 0 0 0 19 3h-6v18h6a2.5 2.5 0 0 1 2.5 2.5V5.5z"/><path d="M7 7.5h2M7 11h2M15 7.5h2M15 11h2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1.1l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1-.1l-2 2A5 5 0 0 0 12 20l1.1-1.1"/>',
  final: '<path d="M9 3h6a2 2 0 0 1 2 2v15l-5-2.5L7 20V5a2 2 0 0 1 2-2z"/><path d="M9.5 9h5M9.5 12.5h3.5"/>',
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  'map-pin': '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
  scale: '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0L7 7zM17 7l-3 7a3 3 0 0 0 6 0l-3-7z"/><path d="M8 21h8"/>',
  eye: '<path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  star: '<path d="M12 3.5l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.9-5.4 2.9 1-6L3.3 9.9l6-.9L12 3.5z"/>'
};

const ROOM_GLYPHS = {
  hall:
    '<path d="M5 21V10a7 7 0 0 1 14 0v11"/><path d="M3 21h18M8 15c1.2-1.2 2.3-1.2 3.5 0s2.3 1.2 3.5 0 2.3-1.2 3.5 0"/><path d="M9 11h6"/>',
  dining:
    '<path d="M4 4v6a2 2 0 0 0 4 0V4M6 4v16M16 4c-1.7 0-3 2.2-3 5s1 5 3 5 3-2.2 3-5-1.3-5-3-5zM16 14v6"/>',
  bedroom:
    '<path d="M3 19v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7M3 16h18"/><path d="M6 10V7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/><path d="M3 19v2M21 19v2"/>',
  office:
    '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10c2.2-1.5 3.8-1.5 6 0s3.8 1.5 6 0 2.8-1.5 4-1"/><path d="M12 14.5c1.2 0 2.2-.8 2.2-1.7S13.2 11 12 11s-2.2.8-2.2 1.8.9 1.7 2.2 1.7zM9 16.5l-1 1M15 16.5l1 1"/>'
};

export function icon(name, size = 20, strokeWidth = 1.7) {
  const body = PATHS[name] || PATHS.info;
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

export function roomGlyph(roomId, size = 24, strokeWidth = 1.5) {
  const body = ROOM_GLYPHS[roomId] || ROOM_GLYPHS.hall;
  return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
