import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import './vendor/data.js';
import './vendor/data-menus.js';
import './vendor/render-aster.js';
import './vendor/render-story.js';
import './vendor/render-menu.js';
import './aster-tour.css';

/**
 * GIJO ASTER 둘러보기 (/aster-tour).
 *
 * 보안·IT 담당자가 직접 눌러 보며 GIJO ASTER 의 실무 흐름과 메뉴를 짧은 9:16 장면으로
 * 구경하는 독립 서비스 화면. 내비·푸터·스타일(.at-*)·데이터(vendor/*)를 이 폴더가 전부 소유한다.
 * 문안은 vendor 데이터와 승인된 aster.js 문안 안에서만 사용한다.
 */

const CONTACT_URL = 'https://gijo.ai/gijohome/user/productInquiries/product_inquiries';

const HERO_LEAD =
  '보안담당자 한 명이 여러 명 몫을 해내도록. 따로 도착하는 취약점 스캐너 결과·보안로그·보안제품 리포트를 ' +
  '보안 AI 에이전트 팀이 엮어 분석하고, 무엇부터 봐야 하는지 보여 줍니다. ' +
  '기본 구성에서는 데이터도 AI도 회사 밖으로 나가지 않습니다.';

const DOC_DESCRIPTION =
  '보안담당자의 하루를 짧은 장면으로. GIJO ASTER 의 실무 고민 해결 흐름과 전체 메뉴를 직접 눌러 보며 둘러봅니다.';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

function loadEpisodes() {
  const base = Array.isArray(window.SHORTS_DATA) ? window.SHORTS_DATA : [];
  const menus = Array.isArray(window.SHORTS_MENUS_40) ? window.SHORTS_MENUS_40 : [];
  return [...base, ...menus].filter((ep) => ep && ep.brand !== 'secmusou');
}

function matchesFilter(ep, filter, search) {
  let ok = true;
  if (filter === 'story') ok = ep.category === 'story';
  else if (filter === 'menu') ok = ep.category === 'menu';
  else if (filter === 'menu-daily') ok = ep.category === 'menu' && ep.menuRealm === 'daily';
  else if (filter === 'menu-security') ok = ep.category === 'menu' && ep.menuRealm === 'security';
  else if (filter === 'menu-settings') ok = ep.category === 'menu' && ep.menuRealm === 'settings';
  else if (filter === 'core') ok = ep.brand === 'aster' && ep.category !== 'story' && ep.category !== 'menu';
  if (!ok) return false;

  if (search) {
    const q = search.toLowerCase();
    const prompts = (ep.menuData?.prompts || []).join(' ');
    const hay = `${ep.id} ${ep.badge} ${ep.shortTitle} ${ep.angle} ${ep.tags || ''} ${prompts}`.toLowerCase();
    return hay.includes(q);
  }
  return true;
}

function getRelatedEpisodes(ep, menuEps, storyEps) {
  if (!ep) return { label: '', list: [] };
  if (ep.category === 'story' && ep.visual?.s2Menus) {
    const menuText = ep.visual.s2Menus.map((m) => m.menu).join(' ');
    const matched = menuEps.filter((m) => {
      const cleanName = m.menuName.replace(/^⓪\s*/, '');
      return menuText.includes(m.menuName) || menuText.includes(cleanName);
    });
    return { label: '이 이야기가 거쳐 가는 메뉴 바로가기:', list: matched };
  }
  if (ep.category === 'menu') {
    const cleanName = ep.menuName.replace(/^⓪\s*/, '');
    const matched = storyEps.filter((st) => {
      const hay = `${st.shortTitle} ${st.angle} ${(st.visual?.s2Menus || []).map((x) => x.menu).join(' ')}`;
      return hay.includes(ep.menuName) || hay.includes(cleanName);
    });
    return { label: '이 메뉴를 쓰는 실무 고민 해결:', list: matched };
  }
  return { label: '', list: [] };
}

function findSceneIndex(ep, t) {
  if (!ep?.scenes?.length) return 0;
  const idx = ep.scenes.findIndex(
    (sc, i) => t >= sc.start && (t < sc.end || (i === ep.scenes.length - 1 && t >= sc.end)),
  );
  return idx >= 0 ? idx : 0;
}

function drawEpisodeFrame(ctx, ep, t) {
  if (!ctx || !ep) return;
  if (ep.category === 'menu' && typeof window.renderMenuShort === 'function') {
    window.renderMenuShort(ctx, ep, t, { thumb: false });
  } else if (ep.category === 'story' && typeof window.renderStoryShort === 'function') {
    window.renderStoryShort(ctx, ep, t, { thumb: false });
  } else if (typeof window.renderAsterShort === 'function') {
    window.renderAsterShort(ctx, ep, t, { thumb: false });
  }
}

function formatTime(t, duration) {
  return `${t.toFixed(1).padStart(4, '0')} / ${duration.toFixed(1)}초`;
}

const AsterTourApp = () => {
  const { pathname, search: locationSearch } = useLocation();
  const episodes = useMemo(() => loadEpisodes(), []);
  const storyEps = useMemo(() => episodes.filter((e) => e.category === 'story'), [episodes]);
  const menuEps = useMemo(() => episodes.filter((e) => e.category === 'menu'), [episodes]);
  const dailyCount = useMemo(() => menuEps.filter((e) => e.menuRealm === 'daily').length, [menuEps]);
  const securityCount = useMemo(() => menuEps.filter((e) => e.menuRealm === 'security').length, [menuEps]);
  const settingsCount = useMemo(() => menuEps.filter((e) => e.menuRealm === 'settings').length, [menuEps]);
  const coreCount = useMemo(
    () => episodes.filter((e) => e.brand === 'aster' && e.category !== 'story' && e.category !== 'menu').length,
    [episodes],
  );

  const initialEp = useMemo(() => {
    const qs = new URLSearchParams(locationSearch);
    const q = qs.get('ep');
    if (q) {
      const hit = episodes.find((e) => e.id === q);
      if (hit) return hit;
    }
    return storyEps[0] || episodes[0] || null;
  }, [episodes, storyEps, locationSearch]);

  const [filter, setFilter] = useState(() => {
    if (!initialEp) return 'story';
    if (initialEp.category === 'story') return 'story';
    if (initialEp.category === 'menu') return 'menu';
    return 'core';
  });
  const [search, setSearch] = useState('');
  const [epId, setEpId] = useState(() => initialEp?.id || 'story-1');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [atStart, setAtStart] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);

  const ep = useMemo(
    () => episodes.find((e) => e.id === epId) || storyEps[0] || episodes[0],
    [episodes, storyEps, epId],
  );

  const visibleEpisodes = useMemo(
    () => episodes.filter((e) => matchesFilter(e, filter, search.trim())),
    [episodes, filter, search],
  );

  const related = useMemo(
    () => getRelatedEpisodes(ep, menuEps, storyEps),
    [ep, menuEps, storyEps],
  );

  const canvasRef = useRef(null);
  const scrubberRef = useRef(null);
  const timeRef = useRef(null);
  const playTimeRef = useRef(0);
  const playingRef = useRef(false);
  const speedRef = useRef(1);
  const epRef = useRef(ep);
  const lastTsRef = useRef(0);
  const activeSceneRef = useRef(0);

  const paintCanvas = useCallback((targetEp, t, isPlaying) => {
    const canvas = canvasRef.current;
    if (!canvas || !targetEp) return;
    const ctx = canvas.getContext('2d');
    // 0초 정지 상태는 1번 장면 카드·자막이 또렷이 보이는 시점으로 그려 빈 화면을 피한다.
    const previewT = Math.min(3.0, (targetEp.scenes?.[0]?.end ?? 4) - 1.0);
    const drawT = t === 0 && !isPlaying ? previewT : t;
    drawEpisodeFrame(ctx, targetEp, drawT);
    if (scrubberRef.current) scrubberRef.current.value = t.toFixed(2);
    if (timeRef.current) timeRef.current.textContent = formatTime(t, targetEp.duration);
  }, []);

  const syncSceneIdx = useCallback((targetEp, t) => {
    const nextIdx = findSceneIndex(targetEp, t);
    if (nextIdx !== activeSceneRef.current) {
      activeSceneRef.current = nextIdx;
      setActiveSceneIdx(nextIdx);
    }
  }, []);

  useEffect(() => {
    epRef.current = ep;
  }, [ep]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // 설명 meta 를 이 페이지에 맞게 바꾸고 떠날 때 되돌린다.
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    if (!meta) return undefined;
    const before = meta.getAttribute('content');
    meta.setAttribute('content', DOC_DESCRIPTION);
    return () => meta.setAttribute('content', before ?? '');
  }, []);

  // 에피소드가 바뀌거나 글꼴이 준비되면 현재 프레임을 그린다.
  useEffect(() => {
    if (!ep) return undefined;
    paintCanvas(ep, playTimeRef.current, playingRef.current);
    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled && epRef.current) {
          paintCanvas(epRef.current, playTimeRef.current, playingRef.current);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [ep, paintCanvas]);

  // 60fps 재생 루프 (사용자가 재생을 누른 동안만 시간 진행).
  useEffect(() => {
    let rafId = 0;
    const tick = (now) => {
      if (playingRef.current && epRef.current) {
        const curEp = epRef.current;
        const dt = Math.min(0.05, (now - lastTsRef.current) / 1000) * speedRef.current;
        lastTsRef.current = now;
        let nextT = playTimeRef.current + dt;
        if (nextT >= curEp.duration) {
          nextT = curEp.duration;
          playTimeRef.current = nextT;
          playingRef.current = false;
          setPlaying(false);
          paintCanvas(curEp, nextT, false);
          syncSceneIdx(curEp, nextT);
        } else {
          playTimeRef.current = nextT;
          paintCanvas(curEp, nextT, true);
          syncSceneIdx(curEp, nextT);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paintCanvas, syncSceneIdx]);

  const selectEpisode = useCallback(
    (targetId, switchFilterIfNeeded = false) => {
      const target = episodes.find((e) => e.id === targetId);
      if (!target) return;
      playTimeRef.current = 0;
      playingRef.current = false;
      activeSceneRef.current = 0;
      setEpId(target.id);
      setPlaying(false);
      setAtStart(true);
      setActiveSceneIdx(0);
      if (switchFilterIfNeeded && !matchesFilter(target, filter, search.trim())) {
        setFilter('all');
        setSearch('');
      }
    },
    [episodes, filter, search],
  );

  const stepEpisode = useCallback(
    (dir) => {
      const pool = visibleEpisodes.length ? visibleEpisodes : episodes;
      if (!pool.length) return;
      const idx = pool.findIndex((e) => e.id === ep?.id);
      const baseIdx = idx >= 0 ? idx : 0;
      const next = pool[(baseIdx + dir + pool.length) % pool.length];
      if (next) selectEpisode(next.id, false);
    },
    [visibleEpisodes, episodes, ep, selectEpisode],
  );

  const togglePlay = useCallback(() => {
    if (!ep) return;
    if (!playingRef.current && playTimeRef.current >= ep.duration - 0.05) {
      playTimeRef.current = 0;
    }
    const next = !playingRef.current;
    playingRef.current = next;
    lastTsRef.current = performance.now();
    setPlaying(next);
    if (next) setAtStart(false);
    paintCanvas(ep, playTimeRef.current, next);
    syncSceneIdx(ep, playTimeRef.current);
  }, [ep, paintCanvas, syncSceneIdx]);

  const restartEpisode = useCallback(() => {
    if (!ep) return;
    playTimeRef.current = 0;
    playingRef.current = true;
    lastTsRef.current = performance.now();
    setPlaying(true);
    setAtStart(false);
    paintCanvas(ep, 0, true);
    syncSceneIdx(ep, 0);
  }, [ep, paintCanvas, syncSceneIdx]);

  const seekTo = useCallback(
    (nextT, keepPlaying = false) => {
      if (!ep) return;
      const clamped = Math.max(0, Math.min(ep.duration, nextT));
      playTimeRef.current = clamped;
      if (!keepPlaying) {
        playingRef.current = false;
        setPlaying(false);
      } else {
        lastTsRef.current = performance.now();
      }
      setAtStart(clamped === 0 && !playingRef.current);
      paintCanvas(ep, clamped, playingRef.current);
      syncSceneIdx(ep, clamped);
    },
    [ep, paintCanvas, syncSceneIdx],
  );

  const handleFilterChange = useCallback(
    (nextFilter) => {
      setFilter(nextFilter);
      const nextList = episodes.filter((e) => matchesFilter(e, nextFilter, search.trim()));
      if (nextList.length && !nextList.some((e) => e.id === ep?.id)) {
        playTimeRef.current = 0;
        playingRef.current = false;
        activeSceneRef.current = 0;
        setEpId(nextList[0].id);
        setPlaying(false);
        setAtStart(true);
        setActiveSceneIdx(0);
      }
    },
    [episodes, search, ep],
  );

  // 키보드 단축키: Space(재생/일시정지) · ←/→(±1초) · [/] (이전/다음 편)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        seekTo(playTimeRef.current + 1.0, false);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        seekTo(playTimeRef.current - 1.0, false);
      } else if (e.key === '[') {
        e.preventDefault();
        stepEpisode(-1);
      } else if (e.key === ']') {
        e.preventDefault();
        stepEpisode(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePlay, seekTo, stepEpisode]);

  if (pathname.replace(/\/+$/, '') !== '/aster-tour') {
    return <Navigate to="/aster-tour" replace />;
  }

  if (!ep) return null;

  const globalIdx = episodes.findIndex((e) => e.id === ep.id) + 1;
  const filterTabs = [
    { id: 'story', label: `실무 고민 해결 (${storyEps.length})` },
    { id: 'menu', label: `메뉴 (${menuEps.length})` },
    { id: 'menu-daily', label: `일상 (${dailyCount})` },
    { id: 'menu-security', label: `보안 (${securityCount})` },
    { id: 'menu-settings', label: `설정 (${settingsCount})` },
    { id: 'core', label: `ASTER 기능·고민 (${coreCount})` },
    { id: 'all', label: `전체 (${episodes.length})` },
  ];

  return (
    <div className="at-surface">
      <title>GIJO ASTER 둘러보기 — 보안담당자의 하루를 짧은 장면으로</title>

      <nav className="at-nav" aria-label="GIJO ASTER 둘러보기 내비게이션">
        <div className="at-nav__inner">
          <Link className="at-nav__back" to="/">
            <span aria-hidden="true">←</span> GIJO Tour LaB
          </Link>
          <div className="at-nav__actions">
            <Link className="at-btn at-btn--sm" to="/aster">
              GIJO ASTER 소개 보기
            </Link>
            <a
              className="at-btn at-btn--sm at-btn--primary"
              href={CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              도입·파일럿 문의
            </a>
          </div>
        </div>
      </nav>

      <div className="at-shell">
        <header className="at-header">
          <div className="at-header__top">
            <div className="at-header__copy">
              <div className="at-badge-row">
                <span className="at-pill at-pill--accent">개발 중</span>
                <span className="at-pill at-pill--ok">실무 고민 해결 {storyEps.length}편</span>
                <span className="at-pill">메뉴 {menuEps.length}편</span>
                <span className="at-pill">ASTER 기능·고민 {coreCount}편</span>
              </div>
              <h1 className="at-title">GIJO ASTER 둘러보기</h1>
              <p className="at-subtitle">보안담당자의 하루를 짧은 장면으로</p>
              <p className="at-lead">{HERO_LEAD}</p>
            </div>
            <div className="at-header__cta">
              <Link className="at-btn" to="/aster">
                GIJO ASTER 소개 보기
              </Link>
              <a
                className="at-btn at-btn--primary"
                href={CONTACT_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                도입·파일럿 문의 <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          <p className="at-honest" role="note">
            <span className="at-honest__dot" aria-hidden="true" />
            <span>장면은 설명용 그림입니다 · 예시 자료는 (예시) 표시 · 실제 화면과 다를 수 있습니다</span>
          </p>
        </header>

        <div className="at-studio">
          {/* 왼쪽 9:16 캔버스 재생기 */}
          <div className="at-stage-col">
            <div className="at-canvas-frame">
              <canvas
                ref={canvasRef}
                className="at-canvas"
                width={1080}
                height={1920}
                onClick={togglePlay}
                role="img"
                aria-label={`${ep.shortTitle} 장면 미리보기`}
              />
              {!playing && atStart && (
                <button
                  type="button"
                  className="at-canvas-play"
                  onClick={togglePlay}
                  aria-label="이 편 재생하기"
                >
                  ▶ 눌러서 재생
                </button>
              )}
            </div>

            <div className="at-transport" aria-label="장면 재생 조절">
              <input
                ref={scrubberRef}
                className="at-scrubber"
                type="range"
                min={0}
                max={ep.duration}
                step={0.02}
                defaultValue={0}
                aria-label="재생 위치"
                onInput={(e) => seekTo(parseFloat(e.currentTarget.value), false)}
              />
              <div className="at-transport-row">
                <button type="button" className="at-btn at-btn--primary" onClick={togglePlay}>
                  {playing ? '⏸ 일시정지' : '▶ 재생'}
                </button>
                <button type="button" className="at-btn" onClick={restartEpisode} title="처음부터 재생">
                  ↺ 처음
                </button>
                <select
                  className="at-select"
                  value={speed}
                  aria-label="재생 속도"
                  onChange={(e) => setSpeed(parseFloat(e.target.value) || 1)}
                >
                  {SPEED_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {v.toFixed(v % 1 === 0 ? 1 : 2)}x
                    </option>
                  ))}
                </select>
                <span ref={timeRef} className="at-time">
                  {formatTime(0, ep.duration)}
                </span>
              </div>
              <div className="at-kbd-hint">
                <span>
                  <code>Space</code> 재생/일시정지
                </span>
                <span>
                  <code>←/→</code> ±1초
                </span>
                <span>
                  <code>[/]</code> 이전/다음 편
                </span>
              </div>
            </div>
          </div>

          {/* 오른쪽 탐색 · 지금 보는 편 · 장면 목록 */}
          <div className="at-panel">
            <section className="at-now-card" aria-label="지금 보는 편">
              <div className="at-now-top">
                <div className="at-now-meta">
                  <span className="at-pill at-pill--accent">
                    {ep.badge} · {ep.duration}초
                  </span>
                  <span className="at-pill">
                    {globalIdx} / {episodes.length}편
                  </span>
                </div>
                <div className="at-now-nav">
                  <button
                    type="button"
                    className="at-btn at-btn--sm"
                    onClick={() => stepEpisode(-1)}
                    title="이전 편 ([)"
                  >
                    ◀ 이전 편
                  </button>
                  <button
                    type="button"
                    className="at-btn at-btn--sm"
                    onClick={() => stepEpisode(1)}
                    title="다음 편 (])"
                  >
                    다음 편 ▶
                  </button>
                </div>
              </div>
              <h2 className="at-now-title">{ep.shortTitle}</h2>
              <p className="at-now-angle">{ep.angle}</p>

              {related.list.length > 0 && (
                <div className="at-cross-links">
                  <span className="at-cross-label">{related.label}</span>
                  {related.list.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="at-cross-pill"
                      onClick={() => selectEpisode(item.id, true)}
                    >
                      {item.category === 'menu'
                        ? `메뉴 ${String(item.menuNo).padStart(2, '0')} · ${item.menuName}`
                        : item.badge}
                    </button>
                  ))}
                </div>
              )}
            </section>

            <div className="at-filter-bar" role="region" aria-label="분류 필터와 검색">
              <div className="at-filter-group">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`at-btn${filter === tab.id ? ' at-btn--active' : ''}`}
                    aria-pressed={filter === tab.id}
                    onClick={() => handleFilterChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="at-search-wrap">
                <span className="at-count">
                  {visibleEpisodes.length} / {episodes.length}편
                </span>
                <input
                  type="search"
                  className="at-search-input"
                  value={search}
                  aria-label="편 검색"
                  placeholder="메뉴명·고민·대화 키워드 검색..."
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className="at-btn at-btn--sm"
                    onClick={() => setSearch('')}
                    title="검색어 지우기"
                  >
                    ✕ 초기화
                  </button>
                )}
              </div>
            </div>

            <div className="at-ep-grid" role="list" aria-label="둘러보기 편 목록">
              {visibleEpisodes.length === 0 ? (
                <div className="at-ep-empty">
                  <span>“{search}”에 맞는 편이 없습니다.</span>
                  <div className="at-now-nav">
                    {search && (
                      <button type="button" className="at-btn at-btn--sm" onClick={() => setSearch('')}>
                        검색어 초기화
                      </button>
                    )}
                    {filter !== 'all' && (
                      <button
                        type="button"
                        className="at-btn at-btn--sm at-btn--active"
                        onClick={() => handleFilterChange('all')}
                      >
                        전체 {episodes.length}편 보기
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                visibleEpisodes.map((item) => {
                  const isActive = item.id === ep.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="listitem"
                      className={`at-ep-card${isActive ? ' at-ep-card--active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => selectEpisode(item.id, false)}
                    >
                      <span className="at-ep-card__badge">
                        {item.badge} · {item.duration}초
                      </span>
                      <span className="at-ep-card__title">{item.shortTitle}</span>
                      <span className="at-ep-card__angle">{item.angle}</span>
                    </button>
                  );
                })
              )}
            </div>

            <section className="at-card" aria-label="장면 목록">
              <h2 className="at-card__head">
                <span>장면 목록</span>
                <span className="at-card__hint">자막을 누르면 그 초로 이동합니다</span>
              </h2>
              <div className="at-scene-list">
                {ep.scenes.map((sc, idx) => {
                  const isNow = idx === activeSceneIdx;
                  return (
                    <button
                      key={`${ep.id}-${sc.start}-${sc.end}`}
                      type="button"
                      className={`at-scene-item${isNow ? ' at-scene-item--active' : ''}`}
                      aria-current={isNow ? 'true' : undefined}
                      onClick={() => seekTo(Math.min(ep.duration, sc.start + 0.35), playing)}
                    >
                      <span className="at-scene-time">
                        {sc.start}~{sc.end}초
                      </span>
                      <span className="at-scene-sub">{sc.subtitle.join(' ')}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>

      <footer className="at-foot">
        <div className="at-foot__inner">
          <span className="at-foot__brand">지아이조 테크놀로지</span>
          <Link className="at-foot__link" to="/">
            GIJO Tour LaB
          </Link>
        </div>
      </footer>
    </div>
  );
};

export default AsterTourApp;
