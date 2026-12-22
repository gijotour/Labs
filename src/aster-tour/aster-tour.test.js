import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { ASTER } from '../product-pages/content/aster';

/**
 * GIJO ASTER 둘러보기 (/aster-tour) 감시.
 *
 * · vendor 사본에 내부 경로·포트·로컬 주소·보안무쌍(secmusou)·제작용 말이 섞이지 않았는지 확인한다.
 * · App.jsx 의 SERVICES 에 /aster-tour 가 등록돼 있는지 확인한다.
 * · 헛통과 방지: 실제로 읽은 파일 목록과 편 수를 함께 검증한다.
 */

const tourDir = resolve(import.meta.dirname);
const vendorDir = resolve(tourDir, 'vendor');
const appPath = resolve(tourDir, '../App.jsx');
const appTourPath = resolve(tourDir, 'AsterTourApp.jsx');

const EXPECTED_VENDOR = [
  'data-menus.js',
  'data.js',
  'render-aster.js',
  'render-menu.js',
  'render-story.js',
];

describe('GIJO ASTER 둘러보기 — vendor 사본 검증', () => {
  const vendorFiles = readdirSync(vendorDir).sort();

  it('필요한 5개 파일만 두고 render-game.js·game-assets.js 는 가져오지 않는다', () => {
    expect(vendorFiles).toEqual(EXPECTED_VENDOR);
    expect(vendorFiles).not.toContain('render-game.js');
    expect(vendorFiles).not.toContain('game-assets.js');
  });

  it('vendor 파일에 D:\\·4100·4200·localhost·secmusou 가 없다', () => {
    let totalBytes = 0;
    for (const file of vendorFiles) {
      const content = readFileSync(resolve(vendorDir, file), 'utf8');
      totalBytes += content.length;
      expect(content, `${file} 에 D:\\ 경로 발견`).not.toContain('D:\\');
      expect(content, `${file} 에 4100 포트 발견`).not.toMatch(/\b4100\b/);
      expect(content, `${file} 에 4200 포트 발견`).not.toMatch(/\b4200\b/);
      expect(content, `${file} 에 localhost 발견`).not.toMatch(/localhost/i);
      expect(content, `${file} 에 secmusou 발견`).not.toMatch(/secmusou/i);
      expect(content, `${file} 에 제작용 문구 발견`).not.toMatch(/클라 10\.9\.0|시안 스튜디오/);
    }
    expect(totalBytes).toBeGreaterThan(100_000);
  });

  it('vendor 데이터는 실무 14 · 메뉴 40(일상 21·보안 17·설정 2) · ASTER 기능·고민 12 = 총 66편이다', () => {
    const sandbox = { window: {} };
    vm.runInNewContext(readFileSync(resolve(vendorDir, 'data.js'), 'utf8'), sandbox);
    vm.runInNewContext(readFileSync(resolve(vendorDir, 'data-menus.js'), 'utf8'), sandbox);

    const data = sandbox.window.SHORTS_DATA;
    const menus = sandbox.window.SHORTS_MENUS_40;
    const all = [...data, ...menus];

    expect(data).toHaveLength(26);
    expect(menus).toHaveLength(40);
    expect(all).toHaveLength(66);
    expect(all.filter((e) => e.category === 'story')).toHaveLength(14);
    expect(all.filter((e) => e.category === 'menu')).toHaveLength(40);
    expect(menus.filter((e) => e.menuRealm === 'daily')).toHaveLength(21);
    expect(menus.filter((e) => e.menuRealm === 'security')).toHaveLength(17);
    expect(menus.filter((e) => e.menuRealm === 'settings')).toHaveLength(2);
    expect(data.filter((e) => e.brand === 'aster' && e.category !== 'story')).toHaveLength(12);
    expect(all.filter((e) => e.brand === 'secmusou')).toHaveLength(0);
  });
});

describe('GIJO ASTER 둘러보기 — 라우트·경계·문안 연결', () => {
  const appSource = readFileSync(appPath, 'utf8');
  const tourSource = readFileSync(appTourPath, 'utf8');

  it('App.jsx SERVICES 에 /aster-tour 가 등록돼 있다', () => {
    expect(appSource).toContain("const AsterTourApp = lazy(() => import('./aster-tour/AsterTourApp'));");
    const servicesBlock = appSource.match(/const SERVICES = \[[\s\S]*?\n\];/)?.[0] ?? '';
    expect(servicesBlock).toContain("id: 'aster-tour'");
    expect(servicesBlock).toContain("basePath: '/aster-tour'");
    expect(servicesBlock).toContain('<AsterTourApp />');
  });

  it('도입·파일럿 문의 주소는 aster.js 와 같고 localStorage 키는 gijoat_ 접두사만 쓴다', () => {
    const closing = ASTER.sections.find((s) => s.type === 'closing');
    expect(tourSource).toContain(closing.action.href);

    const keys = [...tourSource.matchAll(/localStorage\.(?:get|set|remove)Item\(\s*['"`]([^'"`]+)['"`]/g)].map(
      (m) => m[1],
    );
    expect(keys.filter((k) => !k.startsWith('gijoat_'))).toEqual([]);
  });
});

describe('GIJO ASTER 둘러보기 — 에디션 이름', () => {
  it('1인용 에디션을 「라이트」라고 부르지 않는다(「프로모션 버전」만 · 2026-12-20)', () => {
    const data = readFileSync(resolve(vendorDir, 'data.js'), 'utf-8');
    const render = readFileSync(resolve(vendorDir, 'render-aster.js'), 'utf-8')
      .replace(/\/\/[^\n]*/g, ''); // 주석은 화면에 안 나온다
    expect(data).not.toMatch(/라이트/);
    expect(render).not.toMatch(/라이트/);
    expect(data).toMatch(/프로모션 버전/);
  });
});
