import { emotionDetails, type EmotionCardData } from "./domain";

const CARD_WIDTH = 800;
const CARD_HEIGHT = 1200;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapText(
  value: string,
  maxWidth: number,
  font: string,
): { lines: string[]; fits: boolean } {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return { lines: [value], fits: false };
  context.font = font;

  const lines: string[] = [];
  for (const paragraph of value.split(/\r?\n/)) {
    if (!paragraph) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const character of Array.from(paragraph)) {
      const next = line + character;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line);
        line = character;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
  }
  if (lines.length === 0) lines.push("");
  return { lines, fits: true };
}

function linesFor(
  value: string,
  maxWidth: number,
  font: string,
  maxLines: number,
): { lines: string[]; fits: boolean } {
  const result = wrapText(value, maxWidth, font);
  return {
    lines: result.lines.slice(0, maxLines),
    fits: result.fits && result.lines.length <= maxLines,
  };
}

function animal(emotion: EmotionCardData["emotion"]): string {
  if (emotion === "joy") {
    return `<g stroke="#7d5563" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="123" cy="93" rx="33" ry="78" fill="#f3a9c5" transform="rotate(-13 123 93)"/>
      <ellipse cx="177" cy="88" rx="30" ry="76" fill="#f3a9c5" transform="rotate(12 177 88)"/>
      <ellipse cx="150" cy="177" rx="82" ry="72" fill="#ffd4e3"/>
      <circle cx="124" cy="170" r="5" fill="#513b43"/><circle cx="176" cy="170" r="5" fill="#513b43"/>
      <path d="M140 190 Q150 202 160 190" fill="none"/>
      <ellipse cx="107" cy="190" rx="12" ry="7" fill="#f39ab8" stroke="none"/>
      <ellipse cx="193" cy="190" rx="12" ry="7" fill="#f39ab8" stroke="none"/>
      <path d="M116 255 Q150 226 184 255 L204 327 Q150 353 96 327Z" fill="#f3a9c5"/>
      <path d="M104 272 L68 303 M196 272 L232 303" fill="none"/>
    </g>`;
  }
  if (emotion === "anger") {
    return `<g stroke="#68434a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M83 125 L86 55 L139 95 M162 95 L215 55 L218 125" fill="#efaa79"/>
      <path d="M77 130 Q150 76 223 130 L216 210 Q207 269 150 278 Q93 269 84 210Z" fill="#f5bd91"/>
      <path d="M111 153 L135 161 M189 153 L165 161" fill="none"/>
      <circle cx="122" cy="179" r="5" fill="#49373a"/><circle cx="178" cy="179" r="5" fill="#49373a"/>
      <path d="M132 218 Q150 204 168 218" fill="none"/>
      <path d="M119 279 Q150 263 181 279 L195 338 Q150 356 105 338Z" fill="#efaa79"/>
      <path d="M104 298 L69 277 M196 298 L231 277" fill="none"/>
      <path d="M53 102 L40 84 M247 102 L260 84" fill="none" stroke="#a92948"/>
    </g>`;
  }
  if (emotion === "sadness") {
    return `<g stroke="#55777d" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M92 124 Q50 102 67 182 Q75 223 112 211 M208 124 Q250 102 233 182 Q225 223 188 211" fill="#a8dfe0"/>
      <ellipse cx="150" cy="169" rx="77" ry="76" fill="#c6eff0"/>
      <circle cx="123" cy="163" r="5" fill="#40575b"/><circle cx="177" cy="163" r="5" fill="#40575b"/>
      <path d="M136 199 Q150 184 164 199" fill="none"/>
      <path d="M115 179 Q104 201 116 208 Q129 201 115 179 M185 179 Q172 201 184 208 Q197 201 185 179" fill="#83d5e0"/>
      <path d="M116 261 Q150 238 184 261 L201 341 Q150 354 99 341Z" fill="#a8dfe0"/>
      <path d="M108 285 Q77 296 88 321 M192 285 Q223 296 212 321" fill="none"/>
    </g>`;
  }
  return `<g stroke="#587044" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M94 111 Q83 60 120 68 Q145 71 143 114 M157 114 Q155 71 180 68 Q217 60 206 111" fill="#cae69c"/>
    <ellipse cx="150" cy="173" rx="81" ry="71" fill="#d9edb7"/>
    <circle cx="122" cy="143" r="6" fill="#40533a"/><circle cx="178" cy="143" r="6" fill="#40533a"/>
    <path d="M123 190 Q150 216 177 190" fill="none"/>
    <path d="M119 251 Q150 231 181 251 L191 322 Q150 344 109 322Z" fill="#cae69c"/>
    <path d="M111 275 L76 300 M189 275 L224 300 M127 327 L104 356 M173 327 L196 356" fill="none"/>
  </g>`;
}

function textLines(
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number,
  fontSize: number,
  weight: number,
): string {
  return lines
    .map(
      (line, index) =>
        `<text x="${x}" y="${startY + index * lineHeight}" font-size="${fontSize}" font-weight="${weight}">${escapeXml(line)}</text>`,
    )
    .join("");
}

export function cardFits(card: EmotionCardData): boolean {
  if (!card.title.trim() || !card.message.trim()) return false;
  const title = linesFor(
    card.title,
    570,
    '600 38px "Letter Noto Sans JP", "Yu Gothic", sans-serif',
    2,
  );
  const message = linesFor(
    card.message,
    620,
    '400 30px "Letter Noto Sans JP", "Yu Gothic", sans-serif',
    7,
  );
  return title.fits && message.fits;
}

export function renderCardSvg(card: EmotionCardData, fontDataUri?: string): string {
  const detail = emotionDetails[card.emotion];
  const title = linesFor(
    card.title || "ここにタイトル",
    570,
    '600 38px "Letter Noto Sans JP", "Yu Gothic", sans-serif',
    2,
  );
  const message = linesFor(
    card.message || "ここにメッセージ",
    620,
    '400 30px "Letter Noto Sans JP", "Yu Gothic", sans-serif',
    7,
  );
  const fontFace = fontDataUri
    ? `@font-face{font-family:CardFont;src:url('${fontDataUri}') format('woff2')}`
    : "";
  const titleText = textLines(title.lines, 86, 117, 44, 38, 600);
  const messageText = textLines(message.lines, 92, 858, 38, 30, 400);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}" aria-hidden="true" focusable="false">
    <style>${fontFace} text{font-family:CardFont,"Letter Noto Sans JP","Yu Gothic",sans-serif;fill:#302324}.badge-text{fill:#fff}</style>
    <rect x="18" y="18" width="764" height="1164" rx="42" fill="#fffdfc" stroke="${detail.color}" stroke-width="18"/>
    <rect x="38" y="38" width="724" height="1124" rx="28" fill="none" stroke="${detail.color}" stroke-width="3"/>
    <path d="M40 190 H760 M40 720 H760" stroke="${detail.color}" stroke-width="4"/>
    <text x="86" y="72" font-size="21" font-weight="700" fill="${detail.color}">${detail.label}の本音カード</text>
    ${titleText}
    <circle cx="700" cy="103" r="38" fill="${detail.color}"/>
    <text class="badge-text" x="700" y="116" text-anchor="middle" font-size="36" font-weight="700">${detail.label}</text>
    <g transform="translate(250 220) scale(1.2)">${animal(card.emotion)}</g>
    <text x="86" y="783" font-size="21" font-weight="700" fill="${detail.color}">わたしの気持ち</text>
    ${messageText}
    <text x="716" y="1125" text-anchor="end" font-size="16" fill="#706762">真剣愛（マジラブ）</text>
  </svg>`;
}

async function fontAsDataUri(): Promise<string> {
  const response = await fetch("/noto-sans-jp.woff2");
  if (!response.ok) throw new Error("日本語フォントを読み込めませんでした。");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return `data:font/woff2;base64,${btoa(binary)}`;
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("カード画像を作成できませんでした。"));
    image.src = source;
  });
}

export async function downloadCardPng(card: EmotionCardData): Promise<void> {
  const svg = renderCardSvg(card, await fontAsDataUri());
  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = await loadImage(svgUrl);
    const canvas = document.createElement("canvas");
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("PNGを書き出す準備ができませんでした。");
    context.drawImage(image, 0, 0, CARD_WIDTH, CARD_HEIGHT);

    const png = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("PNGを書き出せませんでした。"));
      }, "image/png");
    });
    const downloadUrl = URL.createObjectURL(png);
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = `majilove-${card.emotion}.png`;
    anchor.click();
    URL.revokeObjectURL(downloadUrl);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
