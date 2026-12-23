// GIJO ASTER 메뉴 장면 개별 쉬운 설명(24초 · 9:16) 전용 렌더러
(() => {
  function renderMenuShort(ctx, ep, t, opts = {}) {
    const G = window.SHORTS_GFX;
    const {
      W, H, C, FONT, clamp, invLerp, easeOutCubic, easeOutBack,
      roundRect, fillCard, drawPill, drawPillRight, drawBackground,
    } = G;

    function fillTextFit(text, x, y, maxW, baseSize, weight = 700) {
      let sz = baseSize;
      ctx.font = `${weight} ${sz}px ${FONT}`;
      while (ctx.measureText(text).width > maxW && sz > 16) {
        sz -= 1;
        ctx.font = `${weight} ${sz}px ${FONT}`;
      }
      ctx.fillText(text, x, y);
    }

    // 컬러 체계: 일상 업무=파랑(시안), 보안 업무=주황(골드), 설정=회색(슬레이트)
    const themeColor = ep.menuRealm === 'security' ? C.gold : ep.menuRealm === 'settings' ? '#94a3b8' : C.accent;
    const themeWeak = ep.menuRealm === 'security'
      ? C.goldWeak
      : ep.menuRealm === 'settings'
        ? 'rgba(148,163,184,0.16)'
        : C.accentWeak;

    const totalMenus = ep.totalMenus || 40;
    if (opts.thumb) {
      drawBackground(ctx, 1.4, themeColor === '#94a3b8' ? C.accent : themeColor);
      drawPill(ctx, W / 2, 345, `GIJO ASTER 메뉴 ${String(ep.menuNo).padStart(2, '0')} / ${totalMenus} · 우리 회사에서 시범 운영 중`, {
        fontSize: 28, padX: 32, padY: 12, fill: themeWeak, stroke: themeColor, color: themeColor,
      });
      ctx.fillStyle = C.fg; ctx.font = `900 112px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ep.thumbBig, W / 2, 740);
      roundRect(ctx, W / 2 - 210, 845, 420, 12, 6); ctx.fillStyle = themeColor; ctx.fill();
      fillCard(ctx, 90, 925, 900, 130, 26, 'rgba(12,17,26,0.92)', themeColor, 3);
      ctx.fillStyle = themeColor; ctx.font = `800 38px ${FONT}`; ctx.fillText(ep.thumbSmall, W / 2, 992);
      ctx.fillStyle = C.muted; ctx.font = `700 32px ${FONT}`; ctx.fillText(ep.menuGroup, W / 2, 1295);
      ctx.fillStyle = C.subtle; ctx.font = `600 28px ${FONT}`; ctx.fillText('gijo.co.kr/aster · 도입·파일럿 문의', W / 2, 1365);
      return;
    }

    // 20~24초: 공통 엔드카드 (renderAsterShort의 22~28초 엔드카드 시간축으로 매핑)
    if (t >= 20.0) {
      const mappedT = 22.0 + ((t - 20.0) / 4.0) * 6.0;
      window.renderAsterShort(ctx, { ...ep, duration: 28.0 }, mappedT, { thumb: false });
      return;
    }

    drawBackground(ctx, t, t < 4.0 ? C.coral : (themeColor === '#94a3b8' ? C.accent : themeColor));

    // 상단 브랜드 + 메뉴 번호 바
    const yTop = 160;
    ctx.fillStyle = themeColor; ctx.beginPath(); ctx.arc(106, yTop, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`GIJO ASTER · 메뉴 ${String(ep.menuNo).padStart(2, '0')}/${totalMenus}`, 130, yTop + 1);
    drawPillRight(ctx, W - 92, yTop, '우리 회사에서 시범 운영 중', {
      fontSize: 21, padX: 18, padY: 7, fill: 'rgba(255,255,255,0.05)', stroke: C.lineStrong, color: C.muted,
    });
    ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(92, yTop + 46); ctx.lineTo(W - 92, yTop + 46); ctx.stroke();

    const m = ep.menuData;

    // 0~4초: 언제 이 메뉴를 여나? (쉬운 고민 훅)
    if (t < 4.0) {
      const p = easeOutBack(invLerp(0.1, 0.9, t));
      ctx.save(); ctx.translate(W / 2, 680); ctx.scale(p, p);
      fillCard(ctx, -410, -290, 820, 580, 32, C.surface2, C.coral, 3);
      drawPill(ctx, 0, -205, `${ep.menuGroup} · 언제 여는 메뉴?`, {
        fontSize: 25, padX: 28, padY: 10, fill: C.coralWeak, stroke: C.coral, color: C.coral,
      });
      ctx.fillStyle = C.fg; ctx.font = `900 72px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText(ep.menuName, 0, -76);
      fillCard(ctx, -350, 12, 700, 195, 22, C.surface, C.lineStrong, 2);
      ctx.fillStyle = C.coral; ctx.font = `800 24px ${FONT}`; ctx.fillText('이런 순간에 엽니다', 0, 64);
      ctx.fillStyle = C.fg; ctx.font = `700 30px ${FONT}`;
      ctx.fillText(m.when[0], 0, 118);
      if (m.when[1]) ctx.fillText(m.when[1], 0, 162);
      ctx.restore();
    }

    // 4~10초: 이 화면이 하는 일 (쉬운 핵심 3가지)
    else if (t < 10.0) {
      const lt = t - 4.0;
      drawPill(ctx, W / 2, 320, `「${ep.menuName}」 화면에서 보는 것`, {
        fontSize: 28, padX: 32, padY: 12, fill: themeWeak, stroke: themeColor, color: themeColor,
      });
      m.points.forEach((pt, i) => {
        const p = easeOutCubic(invLerp(i * 0.75, i * 0.75 + 0.75, lt));
        if (p <= 0.01) return;
        const y = 415 + i * 245 + (1 - p) * 30;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 198, 24, C.surface2, themeColor, 2.5);
        fillCard(ctx, 170, y + 60, 74, 74, 18, themeWeak, themeColor, 2);
        ctx.fillStyle = themeColor; ctx.font = `900 34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`0${i + 1}`, 207, y + 98);
        ctx.fillStyle = C.fg; ctx.textAlign = 'left';
        fillTextFit(pt.k, 276, y + 72, 640, 32, 800);
        ctx.fillStyle = C.muted;
        fillTextFit(pt.v, 276, y + 128, 640, 24, 600);
        ctx.restore();
      });
    }

    // 10~16초: 대화창에 이렇게 말하면 + 사람 확인 원칙
    else if (t < 16.0) {
      const lt = t - 10.0;
      const p1 = easeOutBack(invLerp(0.1, 0.9, lt));
      const p2 = easeOutCubic(invLerp(1.6, 2.5, lt));

      ctx.save(); ctx.translate(W / 2, 540); ctx.scale(p1, p1);
      fillCard(ctx, -410, -195, 820, 390, 28, C.surface2, themeColor, 3);
      drawPill(ctx, 0, -125, '대화창에 이렇게 말하면', {
        fontSize: 25, padX: 28, padY: 9, fill: themeWeak, stroke: themeColor, color: themeColor,
      });
      m.prompts.forEach((pr, i) => {
        fillCard(ctx, -350, -55 + i * 116, 700, 92, 18, C.surface, C.lineStrong, 2);
        ctx.fillStyle = C.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        fillTextFit(`“${pr}”`, 0, -9 + i * 116, 650, 28, 700);
      });
      ctx.restore();

      if (p2 > 0.01) {
        ctx.save(); ctx.globalAlpha = p2;
        fillCard(ctx, 130, 815, 820, 315, 26, C.surface, C.emerald, 3);
        drawPill(ctx, W / 2, 882, '말하고 · 확인하고 · 남긴다', {
          fontSize: 25, padX: 28, padY: 9, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald,
        });
        ctx.fillStyle = C.fg; ctx.textAlign = 'center';
        fillTextFit(m.ruleTitle, W / 2, 976, 740, 32, 800);
        ctx.fillStyle = C.muted;
        fillTextFit(m.ruleSub, W / 2, 1044, 740, 24, 600);
        ctx.restore();
      }
    }

    // 16~20초: 메뉴 위치 · 이 메뉴로 하는 업무 · 남는 것
    else {
      const lt = t - 16.0;
      const p = easeOutCubic(invLerp(0.1, 0.8, lt));
      ctx.save(); ctx.globalAlpha = p;
      fillCard(ctx, 130, 355, 820, 810, 28, C.surface2, themeColor, 3);
      drawPill(ctx, W / 2, 428, `메뉴 위치: ${m.location}`, {
        fontSize: 25, padX: 28, padY: 10, fill: themeWeak, stroke: themeColor, color: themeColor,
      });
      ctx.fillStyle = C.fg; ctx.textAlign = 'center';
      fillTextFit(ep.menuName, W / 2, 535, 740, 54, 900);
      ctx.fillStyle = C.muted;
      fillTextFit(m.editionNote, W / 2, 602, 740, 26, 700);

      [
        { k: '대표 업무', v: m.work },
        { k: '끝에 남는 것', v: m.outcome },
      ].forEach((row, i) => {
        const y = 690 + i * 210;
        fillCard(ctx, 180, y, 720, 168, 20, C.surface, C.lineStrong, 2);
        ctx.fillStyle = themeColor; ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(row.k, 224, y + 58);
        ctx.fillStyle = C.fg; fillTextFit(row.v, 224, y + 118, 636, 30, 800);
      });
      ctx.restore();
    }

    // 하단 자막 + 프로그레스 바
    const scene = ep.scenes.find((s) => t >= s.start && t < s.end) || ep.scenes[ep.scenes.length - 1];
    const localT = t - scene.start;
    const dur = scene.end - scene.start;
    const inP = easeOutCubic(invLerp(0, 0.3, localT));
    const outP = 1 - invLerp(dur - 0.22, dur, localT);
    ctx.save(); ctx.globalAlpha = clamp(inP * outP);
    const lines = scene.subtitle;
    const fontSize = lines.length >= 3 ? 54 : 58;
    const lineH = fontSize * 1.32;
    const boxH = lines.length * lineH + 44;
    const boxW = 880, boxX = (W - boxW) / 2;
    const boxY = 1365 + (1 - inP) * 24 - (lines.length === 3 ? 34 : 0);
    fillCard(ctx, boxX, boxY, boxW, boxH, 24, 'rgba(7, 11, 18, 0.88)', C.lineStrong, 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${fontSize}px ${FONT}`;
    lines.forEach((line, idx) => {
      const ly = boxY + 22 + lineH * idx + lineH / 2;
      ctx.fillStyle = line === scene.highlight ? themeColor : C.fg;
      ctx.fillText(line, W / 2, ly);
    });
    ctx.restore();

    const barW = 880, barX = (W - barW) / 2, barY = 1608;
    roundRect(ctx, barX, barY, barW, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    roundRect(ctx, barX, barY, Math.max(8, barW * (t / ep.duration)), 6, 3); ctx.fillStyle = themeColor; ctx.fill();
  }

  window.renderMenuShort = renderMenuShort;
})();
