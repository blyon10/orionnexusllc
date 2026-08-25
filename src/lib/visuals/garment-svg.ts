export type GarmentKind = "tee" | "sweatshirt";

export function garmentSvg(options: {
  kind: GarmentKind;
  fill: string;
  label: string;
}): string {
  const { kind, fill, label } = options;
  const path =
    kind === "tee"
      ? "M210 92 C248 118 312 118 350 92 L392 148 L368 168 L352 154 L352 468 C352 488 248 504 208 468 L208 154 L192 168 L168 148 Z"
      : "M198 96 C246 128 314 128 362 96 L410 160 L378 184 L366 172 L366 492 C280 518 180 518 154 492 L154 172 L142 184 L110 160 Z";
  const neck = "M232 108 C258 132 302 132 328 108 C308 128 252 128 232 108 Z";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 640" role="img" aria-label="${escapeXml(label)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F7F3EC"/>
      <stop offset="100%" stop-color="#E7E0D4"/>
    </linearGradient>
    <linearGradient id="fabric" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${fill}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${fill}" stop-opacity="0.82"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncA type="table" tableValues="0 0.05"/>
      </feComponentTransfer>
    </filter>
  </defs>
  <rect width="560" height="640" fill="url(#bg)"/>
  <rect width="560" height="640" filter="url(#grain)"/>
  <ellipse cx="280" cy="520" rx="118" ry="18" fill="#000" opacity="0.08"/>
  <path d="${path}" fill="url(#fabric)" stroke="#1A1916" stroke-opacity="0.18" stroke-width="1.5"/>
  <path d="${neck}" fill="#F7F3EC" stroke="#1A1916" stroke-opacity="0.2" stroke-width="1"/>
  <text x="280" y="610" text-anchor="middle" font-family="Georgia, serif" font-size="11" letter-spacing="3" fill="#6B6560">${escapeXml(label.toUpperCase())}</text>
</svg>`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
