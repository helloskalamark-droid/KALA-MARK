export function triggerAssetDownload(
  filename: string,
  content: string,
  mimeType: string = 'text/plain;charset=utf-8'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildVectorSvg(title: string, wordmark: string): string {
  const safeTitle = title.replace(/[<>&"]/g, '');
  const safeWordmark = wordmark.replace(/[<>&"]/g, '');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420" width="600" height="420">
  <rect width="600" height="420" fill="#FCF9F4"/>
  <rect x="24" y="24" width="552" height="372" rx="16" fill="#FFFFFF" stroke="#E2BEBC" stroke-width="2"/>
  <g transform="translate(300, 175)">
    <circle cx="0" cy="0" r="76" fill="none" stroke="#950A1A" stroke-width="4"/>
    <path d="M-38 36 L0 -46 L38 36" fill="none" stroke="#950A1A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="0" cy="12" r="9" fill="#D99B26"/>
  </g>
  <text x="300" y="302" text-anchor="middle" font-family="Syne, sans-serif" font-size="28" font-weight="700" fill="#1C1C19">${safeWordmark || safeTitle}</text>
  <text x="300" y="336" text-anchor="middle" font-family="Fira Code, monospace" font-size="12" fill="#5A403F">KALA MARK · 1-OF-1 EXCLUSIVE VECTOR MASTER</text>
</svg>`;
}
