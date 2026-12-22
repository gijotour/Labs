/**
 * 링크 미리보기용 HTML 을 빌드에 더하는 Vite 플러그인.
 *
 * 빌드된 index.html 을 주소마다 복사하면서 제목·설명·og 태그만 바꾼다(dist/talk.html, dist/aster.html …).
 * 화면은 그대로다. 어느 파일을 받아도 같은 스크립트가 돌고, 주소를 보고 화면을 고른다.
 * 검색 로봇에게 주는 주소 목록(dist/sitemap.xml)도 같은 표로 만든다. 자리는 public/robots.txt 가 알려 준다.
 * 무엇을 만들지는 src/share-pages.js 가 정한다.
 */
import { SHARE_PAGES, SITE_URL, shareImage } from '../src/share-pages.js';

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 꼭 한 곳만 바꾼다. index.html 의 꼴이 달라져 못 찾으면 빌드를 멈춘다(미리보기가 조용히 사라지지 않게). */
const replaceOnce = (html, pattern, text) => {
  const found = html.match(new RegExp(pattern, 'g'))?.length ?? 0;
  if (found !== 1) throw new Error(`share-preview: index.html 에서 ${pattern} 를 ${found}곳 찾았다(1곳이어야 한다)`);
  return html.replace(new RegExp(pattern), () => text);
};

export const withShareTags = (html, page) => {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const tags = [
    `<meta name="description" content="${description}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="ko_KR" />',
    `<meta property="og:site_name" content="${escapeHtml(page.maker)}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${shareImage(page)}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  ];
  return replaceOnce(
    replaceOnce(html, '<title>[^<]*</title>', `<title>${title}</title>`),
    '<meta name="description" content="[^"]*" />',
    tags.join('\n    '),
  );
};

export const sitemapXml = (pages) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.filter((page) => !page.unlisted).map((page) => `  <url><loc>${SITE_URL}${page.path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

export const sharePreview = () => ({
  name: 'gijo-share-preview',
  apply: 'build',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const index = bundle['index.html'];
    if (!index) throw new Error('share-preview: 빌드 결과에 index.html 이 없다');
    const html = String(index.source);
    for (const page of SHARE_PAGES) {
      const source = withShareTags(html, page);
      if (page.path === '/') index.source = source;
      else this.emitFile({ type: 'asset', fileName: `${page.path.slice(1)}.html`, source });
    }
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(SHARE_PAGES) });
  },
});
