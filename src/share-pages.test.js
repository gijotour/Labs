import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SHARE_PAGES, SITE_URL, shareImage } from './share-pages';
import { HUB_DOC } from './labs/sections';
import { sitemapXml, withShareTags } from '../scripts/share-preview.mjs';

/**
 * 링크 미리보기 감시.
 *
 * 미리보기는 깨져도 화면에 아무 표시가 없고, 링크를 받은 사람만 본다. 그래서 여기서 잡는다.
 */
const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const html = read('index.html');
const app = read('src/App.jsx');
const cards = SHARE_PAGES.filter((page) => page.card);

/** JPEG 의 가로·세로 크기. */
const jpegSize = (file) => {
  const b = readFileSync(file);
  for (let i = 2; i < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  return null;
};

describe('링크 미리보기 목록', () => {
  it('주소와 이름이 겹치지 않고, 모두 App.jsx 에 있는 화면이다', () => {
    expect(SHARE_PAGES.length).toBeGreaterThan(10);
    expect(new Set(SHARE_PAGES.map((page) => page.path)).size).toBe(SHARE_PAGES.length);
    expect(new Set(SHARE_PAGES.map((page) => page.id)).size).toBe(SHARE_PAGES.length);
    for (const { path } of SHARE_PAGES) {
      expect(app.includes(`path="${path}"`) || app.includes(`basePath: '${path}'`), path).toBe(true);
    }
  });

  it('제목과 설명이 비어 있지 않고 주소마다 다르다', () => {
    for (const page of SHARE_PAGES) {
      expect(page.title.length, page.path).toBeGreaterThan(5);
      expect(page.description.length, page.path).toBeGreaterThan(20);
    }
    expect(new Set(SHARE_PAGES.map((page) => page.title)).size).toBe(SHARE_PAGES.length);
  });

  it('허브 글은 index.html 과 같다', () => {
    expect(html).toContain(`<title>${HUB_DOC.title}</title>`);
    expect(html).toContain(`<meta name="description" content="${HUB_DOC.description}" />`);
  });

  it('사내 도구(Gster)는 자기 그림을 만들지 않는다', () => {
    const gster = SHARE_PAGES.find((page) => page.id === 'gster');
    expect(gster.card).toBeNull();
    expect(shareImage(gster)).toBe(`${SITE_URL}/og/home.jpg`);
  });
});

describe('주소마다 만드는 HTML', () => {
  it('제목·설명은 하나씩만 있고 og 태그가 그 주소의 글을 담는다', () => {
    for (const page of SHARE_PAGES) {
      const out = withShareTags(html, page);
      expect(out.match(/<title>/g), page.path).toHaveLength(1);
      expect(out.match(/<meta name="description"/g), page.path).toHaveLength(1);
      expect(out).toContain(`<title>${page.title}</title>`);
      expect(out).toContain(`<meta property="og:title" content="${page.title}" />`);
      expect(out).toContain(`<meta property="og:image" content="${shareImage(page)}" />`);
      expect(out).toContain('<script type="module" src="/src/main.jsx"></script>');
    }
  });

  it('글에 든 따옴표와 꺾쇠가 태그를 깨지 않는다', () => {
    const out = withShareTags(html, { ...SHARE_PAGES[0], title: 'A "B" <C> & $1', description: '설명 "따옴표"' });
    expect(out).toContain('<title>A &quot;B&quot; &lt;C&gt; &amp; $1</title>');
    expect(out).toContain('<meta property="og:description" content="설명 &quot;따옴표&quot;" />');
  });

  it('index.html 에서 바꿀 자리를 못 찾으면 멈춘다', () => {
    expect(() => withShareTags(html.replace(/<title>.*<\/title>/, ''), SHARE_PAGES[0])).toThrow(/share-preview/);
  });
});

describe('검색 로봇에게 주는 주소 목록', () => {
  it('사내 도구와 체험판을 뺀 모든 화면이 들어 있다', () => {
    const urls = [...sitemapXml(SHARE_PAGES).matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toContain(`${SITE_URL}/`);
    expect(urls).toContain(`${SITE_URL}/games`);
    expect(urls).not.toContain(`${SITE_URL}/gster`);
    expect(urls).toHaveLength(SHARE_PAGES.filter((page) => !page.unlisted).length);
    expect(read('public/robots.txt')).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  it('검색에서 빼는 규칙이 목록에 든 화면을 덮지 않는다', () => {
    const blocked = [...read('netlify.toml').matchAll(/for = "([^"]*)"\s+\[headers\.values\]\s+X-Robots-Tag/g)].map((m) => m[1]);
    expect(blocked).toContain('/gster');
    for (const page of SHARE_PAGES.filter((p) => !p.unlisted)) {
      const hit = blocked.find((rule) => rule === page.path || rule === `${page.path}/*`);
      expect(hit, page.path).toBeUndefined();
    }
  });
});

describe('카드 그림', () => {
  it('1200×630 이고 300KB 를 넘지 않는다(느린 데이터에서도 미리보기가 바로 뜨게)', () => {
    for (const page of cards) {
      const file = resolve(root, 'public/og', `${page.id}.jpg`);
      expect(existsSync(file), `${page.id}.jpg 가 없다 → npm run og:cards -- ${page.id}`).toBe(true);
      expect(jpegSize(file), page.id).toEqual([1200, 630]);
      expect(readFileSync(file).length, page.id).toBeLessThan(300 * 1024);
    }
  });

  it('그림에 적힌 글이 지금 글과 같다', () => {
    const drawn = JSON.parse(read('scripts/og-cards.json'));
    for (const page of cards) {
      const now = JSON.parse(JSON.stringify(page.card));
      expect(drawn[page.id], `카드 글이 바뀌었다 → npm run og:cards -- ${page.id}`).toEqual(now);
    }
  });
});
