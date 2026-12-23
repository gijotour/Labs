// GIJO ASTER 실무 고민 해결 전용 9:16 모션 그래픽 렌더러
(() => {
  function renderStoryShort(ctx, ep, t, opts = {}) {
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

    if (opts.thumb) {
      drawBackground(ctx, 1.5, C.accent);
      const g = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H * 0.45, 560);
      g.addColorStop(0, 'rgba(53,214,255,0.22)');
      g.addColorStop(1, 'rgba(7,11,18,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      drawPill(ctx, W / 2, 355, 'GIJO ASTER · 실무 해결 · 우리 회사에서 시범 운영 중', {
        fontSize: 30, padX: 34, padY: 13, fill: C.accentWeak, stroke: C.accent, color: C.accent,
      });
      ctx.fillStyle = C.fg; ctx.font = `900 108px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ep.thumbBig, W / 2, 755);
      roundRect(ctx, W / 2 - 220, 855, 440, 12, 6); ctx.fillStyle = C.accent; ctx.fill();
      fillCard(ctx, 90, 935, 900, 130, 26, 'rgba(12,17,26,0.92)', C.accentLine, 3);
      ctx.fillStyle = C.accent; ctx.font = `800 40px ${FONT}`; ctx.fillText(ep.thumbSmall, W / 2, 1003);
      ctx.fillStyle = C.muted; ctx.font = `700 32px ${FONT}`; ctx.fillText('말하고 · 확인하고 · 남긴다', W / 2, 1300);
      ctx.fillStyle = C.subtle; ctx.font = `600 28px ${FONT}`; ctx.fillText('gijo.co.kr/aster · 도입·파일럿 문의', W / 2, 1368);
      return;
    }

    const isIntro = t < 5.0;
    drawBackground(ctx, t, isIntro ? C.coral : C.accent);

    // 상단 브랜드 바 (22초 이전)
    if (t < 22.0) {
      const fade = 1 - invLerp(21.4, 22.0, t);
      ctx.save(); ctx.globalAlpha = fade;
      const y = 160;
      ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(106, y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('GIJO ASTER', 130, y + 1);
      drawPillRight(ctx, W - 92, y, '우리 회사에서 시범 운영 중', { fontSize: 22, padX: 20, padY: 8, fill: 'rgba(255,255,255,0.05)', stroke: C.lineStrong, color: C.muted });
      ctx.strokeStyle = C.line; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(92, y + 48); ctx.lineTo(W - 92, y + 48); ctx.stroke();
      ctx.restore();
    }

    // 22~28초: 공통 ASTER 엔드카드 (renderAsterShort의 엔드카드와 동일 톤)
    if (t >= 22.0) {
      window.renderAsterShort(ctx, ep, t, { thumb: false });
      return;
    }

    // 0~22초: 4개 실무 단계 시각화 (에피소드별 구조화 데이터 ep.visual 활용!)
    const v = ep.visual;

    // 씬 1 (0~5초): 공감 고민 훅 카드들
    if (t < 5.0) {
      const p = easeOutCubic(invLerp(0, 0.7, t));
      ctx.save(); ctx.globalAlpha = p;
      drawPill(ctx, W / 2, 325, v.s1Badge, { fontSize: 27, padX: 30, padY: 11, fill: C.coralWeak, stroke: C.coral, color: C.coral });

      v.s1Cards.forEach((item, i) => {
        const cp = easeOutCubic(invLerp(0.35 + i * 0.45, 1.05 + i * 0.45, t));
        if (cp <= 0.01) return;
        const y = 410 + i * 195 + (1 - cp) * 32;
        ctx.save(); ctx.globalAlpha = cp;
        fillCard(ctx, 130, y, 820, 158, 22, C.surface2, i === 0 ? C.coral : C.lineStrong, i === 0 ? 2.5 : 2);
        ctx.fillStyle = i === 0 ? C.coral : C.gold; ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText(item.k, 178, y + 54);
        ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`;
        ctx.fillText(item.v, 178, y + 108);
        ctx.restore();
      });

      const qp = easeOutBack(invLerp(2.3, 3.0, t));
      if (qp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 1110); ctx.scale(qp, qp);
        drawPill(ctx, 0, 0, v.s1Pain, { fontSize: 28, padX: 32, padY: 13, fill: C.bg, stroke: C.coral, color: C.coral });
        ctx.restore();
      }
      ctx.restore();
    }

    // 씬 2 (5~11초): 대화 한 줄 / 업무 흐름 카드 시작 + 거쳐 가는 메뉴 빵부스러기
    else if (t < 11.0) {
      const lt = t - 5.0;
      const p1 = easeOutBack(invLerp(0.1, 0.9, lt));

      // 상단: 대화창 한 줄 또는 업무 흐름 카드
      ctx.save(); ctx.translate(W / 2, 460); ctx.scale(p1, p1);
      fillCard(ctx, -410, -135, 820, 270, 26, C.surface2, C.accent, 3);
      drawPill(ctx, 0, -82, v.s2Tag, { fontSize: 22, padX: 24, padY: 8, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(v.s2Prompt[0], -360, -6);
      if (v.s2Prompt[1]) ctx.fillText(v.s2Prompt[1], -360, 48);
      ctx.fillStyle = C.muted; ctx.font = `600 22px ${FONT}`;
      ctx.fillText(v.s2Sub, -360, 102);
      ctx.restore();

      // 하단: 실제 ASTER 메뉴 경로 (거쳐 가는 메뉴)
      drawPill(ctx, W / 2, 690, 'GIJO ASTER 거쳐 가는 메뉴', {
        fontSize: 23, padX: 26, padY: 9, fill: 'rgba(255,255,255,0.05)', stroke: C.lineStrong, color: C.muted,
      });

      const steps = v.s2Menus;
      steps.forEach((m, i) => {
        const mp = easeOutCubic(invLerp(1.0 + i * 0.7, 1.7 + i * 0.7, lt));
        if (mp <= 0.01) return;
        const y = 760 + i * 132 + (1 - mp) * 24;
        ctx.save(); ctx.globalAlpha = mp;
        fillCard(ctx, 150, y, 780, 104, 18, C.surface, C.accentLine, 2.2);
        fillCard(ctx, 180, y + 22, 60, 60, 14, C.accentWeak, C.accent, 2);
        ctx.fillStyle = C.accent; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${i + 1}`, 210, y + 53);
        ctx.fillStyle = C.fg; ctx.textAlign = 'left';
        fillTextFit(m.menu, 268, y + 38, 630, 30, 800);
        ctx.fillStyle = C.muted;
        fillTextFit(m.act, 268, y + 76, 630, 23, 600);
        ctx.restore();
      });
    }

    // 씬 3 (11~17초): AI가 준비한 재료 + 사람 승인 카드 게이트!
    else if (t < 17.0) {
      const lt = t - 11.0;
      const prepP = easeOutCubic(invLerp(0.15, 1.1, lt));
      const approved = lt >= 2.8;

      // 상단: AI 준비 재료
      ctx.save(); ctx.globalAlpha = prepP;
      fillCard(ctx, 130, 325, 820, 390, 26, C.surface2, C.accentLine, 2.5);
      drawPill(ctx, W / 2, 385, v.s3AiTag, { fontSize: 23, padX: 24, padY: 8, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      v.s3Rows.forEach((r, i) => {
        const rp = easeOutCubic(invLerp(0.4 + i * 0.55, 1.0 + i * 0.55, lt));
        if (rp <= 0.01) return;
        const y = 440 + i * 86;
        ctx.save(); ctx.globalAlpha = rp;
        fillCard(ctx, 175, y, 730, 70, 14, C.surface, C.lineStrong, 1.5);
        ctx.fillStyle = C.accent; ctx.font = `800 23px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(r.k, 205, y + 35);
        ctx.fillStyle = C.fg;
        fillTextFit(r.v, 365, y + 35, 515, 24, 700);
        ctx.restore();
      });
      ctx.restore();

      // 하단: 승인 카드 (말하고 → 확인하고!)
      const cardBorder = approved ? C.emerald : C.gold;
      fillCard(ctx, 130, 770, 820, 415, 28, C.surface, cardBorder, 3.5);
      drawPill(ctx, 280, 836, approved ? '승인 완료 ✓' : '승인 카드 대기', {
        fontSize: 24, padX: 24, padY: 9,
        fill: approved ? C.emeraldWeak : C.goldWeak, stroke: cardBorder, color: cardBorder,
      });
      ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(v.s3ApproveTitle, 180, 926);
      ctx.fillStyle = C.muted; ctx.font = `600 25px ${FONT}`;
      ctx.fillText(v.s3ApproveDesc, 180, 982);

      // 버튼
      const bScale = approved ? 1 + Math.sin(clamp((lt - 2.8) * 6) * Math.PI) * 0.08 : 1;
      ctx.save(); ctx.translate(W / 2, 1090); ctx.scale(bScale, bScale);
      fillCard(ctx, -290, -46, 580, 92, 18, approved ? C.emerald : C.surface2, cardBorder, 3);
      ctx.fillStyle = approved ? C.accentInk : C.gold; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(approved ? v.s3ApproveDone : v.s3ApproveBtn, 0, 2);
      ctx.restore();
    }

    // 씬 4 (17~22초): 끝에 남는 것 (보고서 결재칸 · 증적 · 기록)
    else {
      const lt = t - 17.0;
      const p = easeOutCubic(invLerp(0.1, 0.9, lt));
      ctx.save(); ctx.globalAlpha = p;
      fillCard(ctx, 130, 330, 820, 860, 28, C.surface2, C.emerald, 3);
      drawPill(ctx, W / 2, 398, '끝에 남는 결과물 · 증적', {
        fontSize: 27, padX: 30, padY: 11, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald,
      });

      // 보고서/문서 모식 헤더 (결재칸: 담당·팀장·본부장·대표)
      fillCard(ctx, 180, 465, 720, 210, 20, C.surface, C.lineStrong, 2);
      ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(v.s4DocTitle, 216, 526);
      ctx.fillStyle = C.accent; ctx.font = `700 23px ${FONT}`;
      ctx.fillText(v.s4DocSub, 216, 574);
      // 결재칸 4칸
      ['담당', '팀장', '본부장', '대표'].forEach((role, i) => {
        const bx = 560 + i * 80;
        fillCard(ctx, bx, 600, 74, 54, 8, '#080d16', C.lineStrong, 1.5);
        ctx.fillStyle = C.muted; ctx.font = `700 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(role, bx + 37, 632);
      });

      // 남는 결과 항목 3개
      v.s4Outputs.forEach((o, i) => {
        const op = easeOutCubic(invLerp(0.7 + i * 0.75, 1.4 + i * 0.75, lt));
        if (op <= 0.01) return;
        const y = 715 + i * 145;
        ctx.save(); ctx.globalAlpha = op;
        fillCard(ctx, 180, y, 720, 118, 18, C.surface, C.emerald, 2);
        ctx.fillStyle = C.emerald; ctx.font = `900 28px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('✓', 216, y + 62);
        ctx.fillStyle = C.fg; ctx.font = `800 28px ${FONT}`; ctx.fillText(o.k, 260, y + 46);
        ctx.fillStyle = C.muted; ctx.font = `600 22px ${FONT}`; ctx.fillText(o.v, 260, y + 86);
        ctx.restore();
      });
      ctx.restore();
    }

    // 하단 자막 + 프로그레스 바
    const scene = ep.scenes.find((s) => t >= s.start && t < s.end) || ep.scenes[ep.scenes.length - 1];
    const localT = t - scene.start;
    const dur = scene.end - scene.start;
    const inP = easeOutCubic(invLerp(0, 0.32, localT));
    const outP = 1 - invLerp(dur - 0.25, dur, localT);
    ctx.save();
    ctx.globalAlpha = clamp(inP * outP);
    const lines = scene.subtitle;
    const fontSize = lines.length >= 3 ? 54 : 60;
    const lineH = fontSize * 1.32;
    const boxH = lines.length * lineH + 46;
    const boxW = 880;
    const boxX = (W - boxW) / 2;
    const boxY = 1365 + (1 - inP) * 26 - (lines.length === 3 ? 34 : 0);
    fillCard(ctx, boxX, boxY, boxW, boxH, 24, 'rgba(7, 11, 18, 0.88)', C.lineStrong, 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `800 ${fontSize}px ${FONT}`;
    lines.forEach((line, idx) => {
      const ly = boxY + 23 + lineH * idx + lineH / 2;
      ctx.fillStyle = line === scene.highlight ? C.accent : C.fg;
      ctx.fillText(line, W / 2, ly);
    });
    ctx.restore();

    const barW = 880, barX = (W - barW) / 2, barY = 1608;
    roundRect(ctx, barX, barY, barW, 6, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fill();
    roundRect(ctx, barX, barY, Math.max(8, barW * (t / ep.duration)), 6, 3);
    ctx.fillStyle = C.accent; ctx.fill();
  }

  window.renderStoryShort = renderStoryShort;
})();
