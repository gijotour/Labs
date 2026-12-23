import { SECTIONS, HUB_DOC } from './labs/sections.js';
import { PAGES } from './product-pages/content/index.js';
import { ASTER_TOUR_DOC } from './aster-tour/doc.js';
import { TOUR_DOC } from './tour-app/doc.js';
import { TOUR_DEMO } from './tour-app/demo.js';
import { GAMES_DOC } from './games/games.js';
import { CASINO_DOC } from './casino/casino.js';

/**
 * 링크 미리보기 목록 — 카톡·문자·메일에 gijo.co.kr 링크를 붙이면 뜨는 제목·설명·그림.
 *
 * 메신저는 스크립트를 돌리지 않고 처음 받은 HTML 만 읽는다. 이 사이트는 모든 주소가 같은 index.html 을
 * 받아서 어느 링크를 보내도 미리보기가 똑같았다. 그래서 빌드할 때 이 표로 주소마다 HTML 을 하나씩 만든다
 * (scripts/share-preview.mjs → dist/talk.html …). Netlify 는 /talk 를 talk.html 로 내준다.
 *
 * · 제목과 설명은 각 서비스가 자기 폴더에 갖는다. 여기서는 모으기만 한다.
 * · 서비스를 더하면서 여기를 빠뜨려도 화면은 멀쩡하다. 그 링크의 미리보기만 허브 것으로 나간다.
 * · unlisted 는 검색 로봇에게 주는 목록(sitemap.xml)에서 뺀다. 미리보기는 그대로 만든다.
 * · card 는 그림(public/og/<id>.jpg)에 들어가는 글이다. 글을 바꾸거나 줄을 더하면 `npm run og:cards` 로
 *   그림을 다시 만든다. 잊으면 share-pages.test.js 가 알려 준다.
 * · 게임 앱과 MD Studio(gijotour.github.io)도 이 그림을 가져다 쓴다. 파일 이름을 바꾸지 말 것.
 */

export const SITE_URL = 'https://gijo.co.kr';

const LABS = 'GIJO Tour LaB';
const TECH = '지아이조 테크놀로지';
const TRAVEL = 'GIJO Tour';

const sectionPages = SECTIONS.map((section) => ({
  id: section.id,
  path: section.path,
  title: section.docTitle,
  description: section.hero.lead,
  maker: section.brand,
  card: { title: section.door.title, subtitle: section.hero.title.join(' ') },
}));

const productPages = PAGES.map((page) => ({
  id: page.id,
  path: page.path,
  title: page.docTitle,
  description: page.description,
  maker: page.maker ?? LABS,
  unlisted: page.noindex,
  // 검색에서 빼 둔 화면(사내 도구)은 자기 그림을 만들지 않고 허브 그림을 쓴다.
  card: page.noindex
    ? null
    : {
        title: page.hero.title,
        subtitle: page.hero.subtitle,
        badge: page.hero.pills.find((pill) => pill.text === '우리 회사에서 시범 운영 중')?.text,
      },
}));

export const SHARE_PAGES = [
  {
    id: 'home',
    path: '/',
    title: HUB_DOC.title,
    description: HUB_DOC.description,
    maker: LABS,
    card: { title: LABS, subtitle: '보안·AI 기술과 여행 서비스를 만듭니다' },
  },
  ...sectionPages,
  ...productPages,
  {
    id: 'aster-tour',
    path: '/aster-tour',
    title: ASTER_TOUR_DOC.title,
    description: ASTER_TOUR_DOC.description,
    maker: TECH,
    card: { title: 'GIJO ASTER 둘러보기', subtitle: '보안담당자의 하루를 짧은 장면으로', badge: '우리 회사에서 시범 운영 중' },
  },
  {
    id: 'gijotour',
    path: '/gijotour',
    title: TOUR_DOC.title,
    description: TOUR_DOC.description,
    maker: TRAVEL,
    // 체험판인 동안은 예시 내용이라 검색에 권하지 않는다.
    unlisted: TOUR_DEMO,
    card: {
      title: '지아이조 투어',
      subtitle: '현지 전문가와 준비하는 맞춤 여정',
      badge: TOUR_DEMO ? '체험판' : undefined,
    },
  },
  {
    id: 'games',
    path: '/games',
    title: GAMES_DOC.title,
    description: GAMES_DOC.description,
    maker: TRAVEL,
    card: { title: '게임 목록', subtitle: '설치 없이 브라우저에서 바로 엽니다' },
  },
  {
    id: 'casino',
    path: '/casino',
    title: CASINO_DOC.title,
    description: CASINO_DOC.description,
    maker: TRAVEL,
    card: { title: '카지노 룰 이해하기', subtitle: '쉬운 말로 읽고 가상 칩으로 익힙니다' },
  },
];

/** 그림의 전체 주소. 메신저는 상대 주소를 읽지 못하므로 도메인까지 적는다. */
export const shareImage = (page) => `${SITE_URL}/og/${page.card ? page.id : 'home'}.jpg`;
