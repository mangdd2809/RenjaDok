/**
 * Generates a crisp PNG data URL of the default institutional crest/emblem
 * so it can be embedded identically in A4 Preview, jsPDF, and Word (.docx) exports.
 */
export function generateDefaultEmblemSvg(orgShortLine1 = 'AL SHIFA', orgShortLine2 = 'CHARITY'): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
    <circle cx="120" cy="120" r="108" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <path d="M 155 34 A 92 92 0 1 0 155 206 A 76 76 0 1 1 155 34 Z" fill="#991B1B"/>
    <path d="M 158 50 A 78 78 0 1 0 158 190 A 66 66 0 1 1 158 50 Z" fill="#EAB308"/>
    <text x="128" y="114" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="21" fill="#047857" letter-spacing="0.5">${esc(orgShortLine1)}</text>
    <text x="128" y="139" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-weight="800" font-size="21" fill="#047857" letter-spacing="0.5">${esc(orgShortLine2)}</text>
  </svg>`;
}

export function svgStringToPngDataUrl(svgString: string, width = 360, height = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export function renderArabicTextToPng(
  text: string,
  fontSize = 28,
  color = '#111827'
): { dataUrl: string; widthMm: number; heightMm: number } | null {
  if (typeof document === 'undefined') return null;
  const scale = 3;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.font = `bold ${fontSize * scale}px "Traditional Arabic", "Amiri", "Times New Roman", serif`;
  const metrics = ctx.measureText(text);
  const w = Math.max(200, Math.ceil(metrics.width) + 24 * scale);
  const h = Math.ceil(fontSize * 2.1 * scale);
  canvas.width = w;
  canvas.height = h;
  const ctx2 = canvas.getContext('2d');
  if (!ctx2) return null;
  ctx2.fillStyle = color;
  ctx2.textAlign = 'center';
  ctx2.textBaseline = 'middle';
  ctx2.direction = 'rtl';
  ctx2.font = `bold ${fontSize * scale}px "Traditional Arabic", "Amiri", "Times New Roman", serif`;
  ctx2.fillText(text, w / 2, h / 2);
  const mmPerPx = 0.088;
  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: w * mmPerPx,
    heightMm: h * mmPerPx,
  };
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 300, height: img.naturalHeight || 120 });
    img.onerror = () => resolve({ width: 300, height: 120 });
    img.src = dataUrl;
  });
}
