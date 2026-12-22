#!/usr/bin/env node
/**
 * 링크 미리보기 카드 그림을 만든다 → public/og/<id>.jpg (1200×630)
 *
 * 글은 src/share-pages.js 의 card 칸에서 온다. 그 글이 바뀌었을 때만 다시 돌리면 된다.
 *   npm run og:cards               전부
 *   npm run og:cards -- talk aster  고른 것만
 *
 * 준비물: 이 PC 의 Chrome(또는 CHROME_PATH 환경변수), 인터넷(글꼴과 앱 아이콘). 추가 패키지는 없다.
 * 그림에 넣은 글을 scripts/og-cards.json 에 적어 둔다. share-pages.test.js 가 지금 글과 대조한다.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { Jimp } from 'jimp';
import { SHARE_PAGES } from '../src/share-pages.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'public/og');
const RECORD = join(ROOT, 'scripts/og-cards.json');
const run = promisify(execFile);

const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => existsSync(p));
if (!CHROME) {
  console.error('Chrome 을 못 찾았다. CHROME_PATH 환경변수로 알려 달라.');
  process.exit(2);
}

/**
 * 앱마다 자기 아이콘을 쓴다. 떠 있는 앱에서 바로 가져오므로 사본을 두지 않는다.
 * MD Studio 는 아이콘 그림에 바둑판 무늬(투명 표시)가 박혀 있어 쓰지 않는다. 아이콘을 새로 그리면 여기에 더한다.
 */
const PAGES_HOST = 'https://gijotour.github.io';
const ICONS = {
  talk: [`${PAGES_HOST}/gijotalk/icon-512.png`],
  arcade: [`${PAGES_HOST}/gijoarcade/icon-512.png`],
  drink: [`${PAGES_HOST}/gijodrink/icon-512.png`],
  casino: [`${PAGES_HOST}/gijoarcade/casino-512.png`],
  secmusou: [`${PAGES_HOST}/secmusou/icons/icon-512.png`],
  bridgeai: ['https://raw.githubusercontent.com/gijotour/GIJO_BridgeAI/main/build/icon.png'],
  games: [
    `${PAGES_HOST}/gijoarcade/icon-512.png`,
    `${PAGES_HOST}/gijodrink/icon-512.png`,
    `${PAGES_HOST}/gijoarcade/casino-512.png`,
  ],
};
/** 여행 화면은 투어 첫 화면의 사진을 쓴다. 사진 위쪽에 글자가 박혀 있어 아래쪽만 보이게 자른다. */
const PHOTO = pathToFileURL(join(ROOT, 'public/assets/hero_bg.jpg')).href;
const PHOTO_CARDS = ['travel', 'gijotour'];
const MARK = pathToFileURL(join(ROOT, 'src/assets/gijo-mark.png')).href;

const card = (page) => {
  const { title, subtitle, badge } = page.card;
  const icons = ICONS[page.id] ?? [];
  const photo = PHOTO_CARDS.includes(page.id);
  const side = photo || icons.length > 0;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@500;800&family=Outfit:wght@500;800&display=block">
<style>
* { box-sizing: border-box; margin: 0; }
html { background: #070b12; }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #070b12; color: #fff;
  font-family: 'Outfit', 'Noto Sans KR', sans-serif; word-break: keep-all; }
.glow { position: absolute; inset: 0; background:
  radial-gradient(820px 560px at 0% 0%, rgba(53, 214, 255, .24), transparent 70%),
  radial-gradient(620px 460px at 100% 100%, rgba(53, 214, 255, .12), transparent 70%); }
.photo { position: absolute; top: 0; right: 0; width: 640px; height: 630px;
  background: url('${PHOTO}') 100% 100% / 1080px auto;
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 62%); mask-image: linear-gradient(90deg, transparent 0%, #000 62%); }
.text { position: absolute; inset: 64px 0 60px 72px; width: ${side ? 690 : 1050}px; display: flex; flex-direction: column; }
.maker { display: flex; align-items: center; gap: 20px; font-size: 36px; font-weight: 500; color: rgba(255, 255, 255, .82); }
.maker img { width: 64px; }
.badge { padding: 6px 20px 8px; border: 2px solid rgba(53, 214, 255, .5); border-radius: 999px; font-size: 30px; color: #35d6ff; }
.main { margin: auto 0; padding: 14px 0 10px; }
h1 { font-size: 118px; font-weight: 800; line-height: 1.08; letter-spacing: -.025em; text-wrap: balance; }
p { margin-top: 24px; font-size: 47px; font-weight: 500; line-height: 1.32; letter-spacing: -.02em; color: rgba(255, 255, 255, .8); }
.site { font-size: 32px; font-weight: 500; color: #35d6ff; }
.icon { position: absolute; border-radius: 22%; box-shadow: 0 30px 80px rgba(0, 0, 0, .55), 0 0 0 2px rgba(255, 255, 255, .1); }
.icon--one { right: 72px; top: 165px; width: 300px; }
.icon--1 { right: 208px; top: 96px; width: 210px; }
.icon--2 { right: 64px; top: 208px; width: 210px; }
.icon--3 { right: 208px; top: 322px; width: 210px; }
</style></head><body>
<div class="glow"></div>
${photo ? '<div class="photo"></div>' : ''}
<div class="text">
  <div class="maker"><img src="${MARK}" alt="">${page.maker}${badge ? `<span class="badge">${badge}</span>` : ''}</div>
  <div class="main"><h1>${title}</h1><p>${subtitle}</p></div>
  <div class="site">gijo.co.kr</div>
</div>
${icons.map((src, i) => `<img class="icon icon--${icons.length === 1 ? 'one' : i + 1}" src="${src}" alt="">`).join('\n')}
<script>
  // 이름은 조금 줄여서 한 줄에 들어가면 한 줄로, 아니면 두 줄로 둔다. 설명은 두 줄까지.
  const fit = () => {
    const fits = (el, size, lines) => { el.style.fontSize = size + 'px';
      return Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight)) <= lines && el.scrollWidth <= el.clientWidth; };
    const h1 = document.querySelector('h1');
    const p = document.querySelector('p');
    [118, 112, 106, 100, 96].some((size) => fits(h1, size, 1)) || [108, 100, 92, 84, 76].some((size) => fits(h1, size, 2));
    [47, 44, 42].some((size) => fits(p, size, 1)) || [46, 42, 38].some((size) => fits(p, size, 2));
  };
  document.fonts.ready.then(fit);
</script></body></html>`;
};

const only = process.argv.slice(2);
const pages = SHARE_PAGES.filter((page) => page.card && (only.length === 0 || only.includes(page.id)));
if (pages.length === 0) {
  console.error('만들 카드가 없다. 쓸 수 있는 이름: ' + SHARE_PAGES.filter((p) => p.card).map((p) => p.id).join(' '));
  process.exit(2);
}

const work = mkdtempSync(join(tmpdir(), 'og-cards-'));
mkdirSync(OUT, { recursive: true });
const record = existsSync(RECORD) ? JSON.parse(readFileSync(RECORD, 'utf8')) : {};

async function make(page) {
  const html = join(work, `${page.id}.html`);
  const png = join(work, `${page.id}.png`);
  writeFileSync(html, card(page));
  // 창 높이는 넉넉히 주고 위쪽 630px 만 쓴다. 크롬 판에 따라 창 높이에서 도구 막대만큼 빠지기 때문이다.
  await run(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--disable-component-update', '--disable-background-networking',
    '--force-device-scale-factor=1', '--window-size=1200,900', '--virtual-time-budget=15000',
    '--allow-file-access-from-files', `--user-data-dir=${join(work, `profile-${page.id}`)}`,
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
    `--screenshot=${png}`, pathToFileURL(html).href,
  ], { timeout: 60000 });
  const image = await Jimp.read(png);
  image.crop({ x: 0, y: 0, w: 1200, h: 630 });
  await image.write(join(OUT, `${page.id}.jpg`), { quality: 86 });
  record[page.id] = page.card;
  console.log(`${page.id}.jpg`);
}

try {
  const queue = [...pages];
  await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await make(queue.shift()); }));
  const names = SHARE_PAGES.filter((page) => page.card).map((page) => page.id);
  writeFileSync(RECORD, JSON.stringify(Object.fromEntries(names.filter((id) => record[id]).map((id) => [id, record[id]])), null, 2) + '\n');
} finally {
  try { rmSync(work, { recursive: true, force: true }); } catch { /* 크롬이 아직 잡고 있으면 남겨 둔다 */ }
}
