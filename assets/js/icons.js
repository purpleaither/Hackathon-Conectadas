const paths = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  wallet:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18m-5 6h2"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  credit:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  shield:'<path d="M12 22s7-3 7-9V6l-7-3-7 3v7c0 6 7 9 7 9z"/><path d="m9 12 2 2 4-4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.5 2.5 2 .9 2.1-.9 2.5 2.5-.9 2.1.9 2 2 1v3l-2.5.5-.9 2 .9 2.1-2.5 2.5-2.1-.9-2 .9-.5 2.5h-4" transform="translate(1 0) scale(.88)"/><path d="m10 22-.5-2.5-2-.9-2.1.9-2.5-2.5.9-2.1-.9-2L1 12V9l2.5-.5.9-2-.9-2.1 2.5-2.5 2.1.9 2-.9L10 0" transform="translate(1 2) scale(.88)"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', collapse:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14m7-10-3 3 3 3"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', right:'<path d="m9 5 7 7-7 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', check:'<path d="m5 12 4 4L19 6"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  access:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="7" r="1"/><path d="m7.5 10 4.5 1 4.5-1M12 11v3m0 0-2 4m2-4 2 4"/>',
  calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8m-8 5h1m3 0h1m3 0h.01M8 16h1m3 0h1m3 0h.01"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4m-8 8h2m4 0h2"/>',
  chart:'<path d="M4 4v16h16M8 15l4-4 4 2 4-6"/>',
  book:'<path d="M12 5v15m0-15c-3-2-6-2-9-1v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-3-1-6-1-9 1z"/>',
  bag:'<path d="M5 8h14l2 13H3L5 8Zm4 1V6a3 3 0 0 1 6 0v3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'
}
export function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name] ?? ''}</svg>`
}
