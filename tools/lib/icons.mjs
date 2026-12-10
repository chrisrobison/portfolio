// Inline SVG icon set (24x24, stroke-based, currentColor). Hand-drawn for this site, no external assets.
// Each capability id in data/capabilities.json maps to an icon and a hue (0-360) so cards, tiles and
// fallback thumbnails share one visual language. Unknown ids fall back to "layers" / a neutral hue.

const P = {
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M10.8 7.2 6.2 15.8M13.2 7.2l4.6 8.6M7.5 18h9"/>',
  workflow: '<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/><path d="M10 6.5h4a3 3 0 0 1 3 3V14"/>',
  bot: '<rect x="4" y="8" width="16" height="11" rx="3.5"/><path d="M12 4.5V8"/><circle cx="12" cy="3.6" r="1"/><circle cx="9" cy="13" r="1.1"/><circle cx="15" cy="13" r="1.1"/><path d="M9.5 16.2h5"/>',
  package: '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v4"/>',
  pulse: '<path d="M2.5 12h3.5l2.2-6.5 4 13 3-9.5 1.8 3H21.5"/>',
  bolt: '<path d="M13 3 5 13.5h6L10.5 21l8-10.5h-6z"/>',
  cog: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  database: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12.5 9 5 9-5"/><path d="m3 17 9 5 9-5" opacity=".55"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M13 15h4"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 4 5.6 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.6-4-9s1.4-6.4 4-9z"/>',
  pointer: '<rect x="3" y="4" width="18" height="14" rx="2.5"/><path d="M3 8.5h18"/><path d="m11 12.5 6 2.2-2.6 1.1-1.1 2.6z"/>',
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
  userCheck: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="m16 8.5 2 2 3.5-3.5"/>',
  compass: '<path d="M12 3 4.5 20M12 3l7.5 17M7.5 14.5h9"/><circle cx="12" cy="3.2" r="1.2"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="1.8"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="2.5"/><path d="m10.5 8.5 4 2.5-4 2.5zM8 21h8"/>',
  clipboard: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4.5h11l-2 4 2 4H5"/>',
  layout: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  flask: '<path d="M9.5 3h5M10.5 3v6L5 19a1.6 1.6 0 0 0 1.4 2.4h11.2A1.6 1.6 0 0 0 19 19l-5.5-10V3"/><path d="M7.5 15h9"/>',
  branch: '<circle cx="6" cy="5" r="2.3"/><circle cx="6" cy="19" r="2.3"/><circle cx="18" cy="8.5" r="2.3"/><path d="M6 7.3v9.4M18 10.8c0 4.4-6 3.2-11 6.6"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="m21 16-5-5-8 8.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/>',
  external: '<path d="M14 4h6v6M20 4 11 13M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
};

// capability id -> [icon, hue]. Hues group related work: violet = agents, blue = systems/data,
// teal = web & media, amber = business, green = hardware/CAD, rose = people & trust.
const CAP = {
  'distributed-systems': ['network', 215],
  'workflow-orchestration': ['workflow', 262],
  'ai-agent-infrastructure': ['bot', 268],
  'sdk-development': ['package', 222],
  'api-design': ['plug', 205],
  'real-time-communication': ['pulse', 188],
  'event-driven-architecture': ['bolt', 40],
  'infrastructure-automation': ['cog', 215],
  'database-architecture': ['database', 228],
  'multi-tenant-saas': ['layers', 30],
  'authn-authz': ['shield', 345],
  'developer-experience': ['terminal', 250],
  'observability-reliability': ['eye', 200],
  'web-standards': ['globe', 176],
  'browser-automation': ['pointer', 280],
  'local-first': ['home', 160],
  'human-in-the-loop': ['userCheck', 335],
  'cad-geometry': ['compass', 150],
  'physical-computing': ['chip', 140],
  'media-streaming': ['tv', 12],
  'business-process-automation': ['clipboard', 32],
  'fintech-payments': ['card', 48],
  'engineering-leadership': ['flag', 350],
  'frontend-engineering': ['layout', 185],
  'backend-engineering': ['server', 220],
  'ad-tech': ['target', 18],
};

export const iconFor = id => CAP[id]?.[0] || 'layers';
export const hueFor = id => CAP[id]?.[1] ?? 210;

export function svg(name, { cls = 'ico', size } = {}) {
  const body = P[name] || P.layers;
  const dim = size ? ` width="${size}" height="${size}"` : '';
  return `<svg class="${cls}" viewBox="0 0 24 24"${dim} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}
export const capIcon = (id, opts) => svg(iconFor(id), opts);
