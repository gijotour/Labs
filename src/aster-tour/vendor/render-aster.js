// GIJO ASTER 8편 모션 그래픽 렌더러 + 공용 1080x1920 그래픽 유틸
(() => {
  const W = 1080;
  const H = 1920;
  const FONT = "'Noto Sans KR', 'Malgun Gothic', -apple-system, BlinkMacSystemFont, sans-serif";

  const C = {
    bg: '#070b12',
    surface: '#0c111a',
    surface2: '#131c2b',
    line: 'rgba(255, 255, 255, 0.11)',
    lineStrong: 'rgba(255, 255, 255, 0.22)',
    fg: '#f2f5f9',
    muted: '#b6c2d2',
    subtle: '#8b9bb4',
    accent: '#35d6ff',
    accentInk: '#04121a',
    accentWeak: 'rgba(53, 214, 255, 0.13)',
    accentLine: 'rgba(53, 214, 255, 0.42)',
    emerald: '#3ee89e',
    emeraldWeak: 'rgba(62, 232, 158, 0.14)',
    coral: '#ff5d73',
    coralWeak: 'rgba(255, 93, 115, 0.15)',
    gold: '#ffb84d',
    goldWeak: 'rgba(255, 184, 77, 0.15)',
    violet: '#a78bfa',
    violetWeak: 'rgba(167, 139, 250, 0.15)',
  };

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOutCubic = (t) => {
    const x = clamp(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutBack = (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const x = clamp(t);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function fillCard(ctx, x, y, w, h, r = 20, fill = C.surface, stroke = C.line, lw = 2) {
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke && lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }

  function drawPill(ctx, cx, cy, text, opts = {}) {
    const {
      fontSize = 26, padX = 24, padY = 11,
      fill = C.accentWeak, stroke = C.accentLine, color = C.accent, weight = 700,
    } = opts;
    ctx.save();
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
    const tw = ctx.measureText(text).width;
    const pw = tw + padX * 2;
    const ph = fontSize + padY * 2;
    fillCard(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2, fill, stroke, 2);
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 1);
    ctx.restore();
    return { w: pw, h: ph };
  }

  /** 오른쪽 끝을 맞춘 딱지 — 글이 길어져도 화면 밖으로 나가지 않는다. */
  function drawPillRight(ctx, right, cy, text, opts = {}) {
    const { fontSize = 26, padX = 24, weight = 700 } = opts;
    ctx.save();
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
    const w = ctx.measureText(text).width + padX * 2;
    ctx.restore();
    return drawPill(ctx, right - w / 2, cy, text, opts);
  }

  function drawLockIcon(ctx, cx, cy, s, color, unlocked = false) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = s * 0.13;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (unlocked) {
      ctx.arc(cx + s * 0.12, cy - s * 0.28, s * 0.26, Math.PI * 1.15, Math.PI * 2.05);
    } else {
      ctx.arc(cx, cy - s * 0.24, s * 0.26, Math.PI, 0);
      ctx.lineTo(cx + s * 0.26, cy - s * 0.06);
      ctx.moveTo(cx - s * 0.26, cy - s * 0.24);
      ctx.lineTo(cx - s * 0.26, cy - s * 0.06);
    }
    ctx.stroke();
    roundRect(ctx, cx - s * 0.38, cy - s * 0.06, s * 0.76, s * 0.56, s * 0.14);
    ctx.fill();
    ctx.fillStyle = C.bg;
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.18, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCheckIcon(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 0.28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.48, cy + r * 0.04);
    ctx.lineTo(cx - r * 0.12, cy + r * 0.42);
    ctx.lineTo(cx + r * 0.52, cy - r * 0.36);
    ctx.stroke();
    ctx.restore();
  }

  function drawUserIcon(ctx, cx, cy, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.24, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.46, s * 0.44, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCloudIcon(ctx, cx, cy, s, stroke, fill) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.55, cy + s * 0.28);
    ctx.bezierCurveTo(cx - s * 0.88, cy + s * 0.28, cx - s * 0.88, cy - s * 0.22, cx - s * 0.46, cy - s * 0.24);
    ctx.bezierCurveTo(cx - s * 0.36, cy - s * 0.64, cx + s * 0.22, cy - s * 0.66, cx + s * 0.34, cy - s * 0.24);
    ctx.bezierCurveTo(cx + s * 0.84, cy - s * 0.24, cx + s * 0.88, cy + s * 0.28, cx + s * 0.48, cy + s * 0.28);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function drawDocMini(ctx, x, y, w, h, title, tag, accent = C.accent, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    fillCard(ctx, x, y, w, h, 18, C.surface2, C.lineStrong, 2);
    roundRect(ctx, x + 12, y + 18, 6, h - 36, 3);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = C.fg;
    ctx.font = `700 24px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 32, y + 20);
    ctx.fillStyle = accent;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(tag, x + 32, y + 54);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    roundRect(ctx, x + 32, y + h - 34, w * 0.58, 8, 4);
    ctx.fill();
    roundRect(ctx, x + 32, y + h - 20, w * 0.36, 8, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawBackground(ctx, t, glowColor = C.accent) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(
      W * 0.5, H * 0.36 + Math.sin(t * 0.7) * 30, 40,
      W * 0.5, H * 0.42, 760
    );
    const rgba = glowColor === C.coral
      ? 'rgba(255,93,115,0.15)'
      : glowColor === C.gold
        ? 'rgba(255,184,77,0.14)'
        : glowColor === C.emerald
          ? 'rgba(62,232,158,0.14)'
          : 'rgba(53,214,255,0.14)';
    grad.addColorStop(0, rgba);
    grad.addColorStop(0.55, 'rgba(12,17,26,0.05)');
    grad.addColorStop(1, 'rgba(7,11,18,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.032)';
    ctx.lineWidth = 1.5;
    const step = 64;
    const offsetY = (t * 14) % step;
    for (let x = 32; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = offsetY; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    for (let i = 0; i < 14; i++) {
      const px = ((i * 197 + 90) % (W - 120)) + 60;
      const py = ((i * 263 + 120 - t * (16 + (i % 4) * 5)) % H + H) % H;
      const a = 0.08 + 0.08 * Math.sin(t * 1.4 + i);
      ctx.fillStyle = `rgba(53, 214, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSafeZoneOverlay(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 93, 115, 0.16)';
    ctx.fillRect(0, 0, W, 220);
    ctx.fillRect(0, 1620, W, 300);
    ctx.fillRect(W - 130, 920, 130, 700);
    ctx.strokeStyle = 'rgba(255, 93, 115, 0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(4, 220, W - 8, 1400);
    ctx.fillStyle = '#ff9aa8';
    ctx.font = `700 24px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('상단 쇼츠 UI 영역 (배치 지양)', W / 2, 110);
    ctx.fillText('하단 채널·제목 UI 영역 (자막 회피됨)', W / 2, 1770);
    ctx.restore();
  }

  function drawTopBar(ctx, t) {
    if (t >= 22.0) return;
    const fade = 1 - invLerp(21.4, 22.0, t);
    ctx.save();
    ctx.globalAlpha = fade;
    const y = 160;
    ctx.fillStyle = C.accent;
    ctx.beginPath();
    ctx.arc(106, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.fg;
    ctx.font = `800 32px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('GIJO ASTER', 130, y + 1);
    drawPillRight(ctx, W - 92, y, '우리 회사에서 시범 운영 중', {
      fontSize: 22, padX: 20, padY: 8, fill: 'rgba(255,255,255,0.05)', stroke: C.lineStrong, color: C.muted,
    });
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(92, y + 48);
    ctx.lineTo(W - 92, y + 48);
    ctx.stroke();
    ctx.restore();
  }

  function drawSubtitleAndProgress(ctx, ep, t) {
    const scene = ep.scenes.find((s) => t >= s.start && t < s.end) || ep.scenes[ep.scenes.length - 1];
    const localT = t - scene.start;
    const dur = scene.end - scene.start;
    const inP = easeOutCubic(invLerp(0, 0.32, localT));
    const outP = 1 - invLerp(dur - 0.25, dur, localT);
    const alpha = clamp(inP * outP);

    if (t < 22.0) {
      ctx.save();
      ctx.globalAlpha = alpha;
      const lines = scene.subtitle;
      const fontSize = lines.length >= 3 ? 56 : 62;
      const lineH = fontSize * 1.32;
      const boxH = lines.length * lineH + 46;
      const boxW = 880;
      const boxX = (W - boxW) / 2;
      const boxY = 1365 + (1 - inP) * 26 - (lines.length === 3 ? 34 : 0);
      fillCard(ctx, boxX, boxY, boxW, boxH, 24, 'rgba(7, 11, 18, 0.86)', C.lineStrong, 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${fontSize}px ${FONT}`;
      lines.forEach((line, idx) => {
        const ly = boxY + 23 + lineH * idx + lineH / 2;
        ctx.fillStyle = line === scene.highlight ? C.accent : C.fg;
        ctx.fillText(line, W / 2, ly);
      });
      ctx.restore();
    }

    const barW = 880;
    const barX = (W - barW) / 2;
    const barY = 1608;
    roundRect(ctx, barX, barY, barW, 6, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fill();
    roundRect(ctx, barX, barY, Math.max(8, barW * (t / ep.duration)), 6, 3);
    ctx.fillStyle = C.accent;
    ctx.fill();
  }

  function drawEndCard(ctx, t) {
    const e = easeOutCubic(invLerp(22.0, 23.0, t));
    const p2 = easeOutCubic(invLerp(22.4, 23.4, t));
    const p3 = easeOutCubic(invLerp(22.9, 23.9, t));

    ctx.save();
    const g = ctx.createRadialGradient(W / 2, 860, 20, W / 2, 860, 520);
    g.addColorStop(0, `rgba(53, 214, 255, ${(0.22 * e).toFixed(3)})`);
    g.addColorStop(1, 'rgba(7, 11, 18, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.25 * e;
    ctx.strokeStyle = C.accent;
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.arc(W / 2, 830, 360 + Math.sin(t * 1.2) * 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = e;
    drawPill(ctx, W / 2, 560 - (1 - e) * 20, '우리 회사에서 시범 운영 중', {
      fontSize: 30, padX: 34, padY: 12, fill: C.accentWeak, stroke: C.accentLine, color: C.accent,
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p2;
    const ty = 740 + (1 - p2) * 26;
    ctx.fillStyle = C.fg;
    ctx.font = `900 104px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GIJO ASTER', W / 2, ty);
    ctx.fillStyle = C.accent;
    ctx.font = `700 44px ${FONT}`;
    ctx.fillText('자율 보안 운영 시스템', W / 2, ty + 96);
    ctx.strokeStyle = C.lineStrong;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, ty + 165);
    ctx.lineTo(W / 2 + 140, ty + 165);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p3;
    const cy = 1045 + (1 - p3) * 26;
    const pulse = 1 + Math.sin((t - 23) * 3.5) * 0.025;
    ctx.translate(W / 2, cy);
    ctx.scale(pulse, pulse);
    fillCard(ctx, -280, -48, 560, 96, 18, C.accent, null, 0);
    ctx.fillStyle = C.accentInk;
    ctx.font = `800 40px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('도입·파일럿 문의  →', 0, 2);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = p3;
    ctx.fillStyle = C.fg;
    ctx.font = `700 38px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('gijo.co.kr/aster', W / 2, 1205);
    ctx.fillStyle = C.subtle;
    ctx.font = `600 26px ${FONT}`;
    ctx.fillText('지아이조 테크놀로지', W / 2, 1272);
    ctx.restore();
    ctx.restore();
  }

  // ---- EP 01 ----
  function drawEp1(ctx, t) {
    if (t < 4.0) {
      const cards = [
        { title: '스캐너 리포트 A', tag: '취약점 항목 누적', fx: -360, fy: 320, tx: 140, ty: 380, rot: -0.11, d: 0.0, col: C.coral },
        { title: '보안로그 알림', tag: '이벤트 누적', fx: 1120, fy: 360, tx: 520, ty: 430, rot: 0.09, d: 0.25, col: C.gold },
        { title: '보안제품 리포트', tag: '일일 보고서', fx: -340, fy: 640, tx: 180, ty: 580, rot: 0.06, d: 0.55, col: C.accent },
        { title: '스캐너 리포트 B', tag: '중복 항목 다수', fx: 1120, fy: 680, tx: 490, ty: 650, rot: -0.08, d: 0.85, col: C.coral },
        { title: '서버 점검 결과', tag: '미분류 경고', fx: -320, fy: 920, tx: 150, ty: 820, rot: -0.05, d: 1.15, col: C.gold },
        { title: '네트워크 로그', tag: '외부 접속 기록', fx: 1120, fy: 940, tx: 510, ty: 880, rot: 0.07, d: 1.45, col: C.accent },
      ];
      cards.forEach((c) => {
        const p = easeOutCubic(invLerp(c.d, c.d + 0.75, t));
        ctx.save();
        ctx.translate(lerp(c.fx, c.tx, p) + 210, lerp(c.fy, c.ty, p) + 66);
        ctx.rotate(c.rot * p);
        drawDocMini(ctx, -210, -66, 420, 132, c.title, c.tag, c.col, p);
        ctx.restore();
      });
      const qp = easeOutBack(invLerp(1.85, 2.55, t));
      if (qp > 0.01) {
        ctx.save();
        ctx.translate(W / 2, 740);
        const pulse = 1 + Math.sin(t * 7) * 0.04;
        ctx.scale(qp * pulse, qp * pulse);
        ctx.fillStyle = 'rgba(7, 11, 18, 0.85)';
        ctx.beginPath();
        ctx.arc(0, 0, 142, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = C.coral;
        ctx.font = `900 144px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 8);
        ctx.restore();
      }
      return;
    }
    if (t < 10.0) {
      const lt = t - 4.0;
      const inP = easeOutCubic(invLerp(0, 0.7, lt));
      const inputs = [
        { label: '스캐너 A', x0: 140, col: C.coral, d: 0.1 },
        { label: '스캐너 B', x0: 320, col: C.coral, d: 0.35 },
        { label: '보안로그', x0: 540, col: C.gold, d: 0.6 },
        { label: '스캐너 A(중복)', x0: 760, col: C.coral, d: 0.85 },
        { label: '제품 리포트', x0: 920, col: C.accent, d: 1.1 },
      ];
      inputs.forEach((item) => {
        const mp = easeInOutCubic(invLerp(item.d, item.d + 2.0, lt));
        const al = (1 - invLerp(0.75, 1.0, mp)) * inP;
        if (al > 0.02) {
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(lerp(item.x0, W / 2, mp), lerp(330, 620, mp));
          const sc = lerp(1, 0.38, mp);
          ctx.scale(sc, sc);
          fillCard(ctx, -105, -42, 210, 84, 16, C.surface2, item.col, 2.5);
          ctx.fillStyle = C.fg;
          ctx.font = `700 22px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(item.label, 0, 2);
          ctx.restore();
        }
      });
      ctx.save();
      ctx.globalAlpha = inP;
      ctx.beginPath();
      ctx.moveTo(220, 560); ctx.lineTo(860, 560); ctx.lineTo(630, 815);
      ctx.lineTo(630, 910); ctx.lineTo(450, 910); ctx.lineTo(450, 815);
      ctx.closePath();
      const fg = ctx.createLinearGradient(0, 560, 0, 910);
      fg.addColorStop(0, 'rgba(53,214,255,0.16)');
      fg.addColorStop(1, 'rgba(53,214,255,0.04)');
      ctx.fillStyle = fg; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = C.accent; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('GIJO ASTER 중복 정리', W / 2, 650);
      const dp = easeOutBack(invLerp(1.4, 2.1, lt));
      if (dp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 742); ctx.scale(dp, dp);
        drawPill(ctx, 0, 0, '중복 항목 통합 완료', { fontSize: 24, padX: 26, padY: 10, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald });
        ctx.restore();
      }
      ctx.restore();
      [
        { title: '원격 코드 실행 취약점', meta: '중복 항목 통합 완료', d: 2.3 },
        { title: '인증 우회 취약점', meta: '중복 항목 통합 완료', d: 2.85 },
        { title: '권한 상승 취약점', meta: '중복 항목 통합 완료', d: 3.4 },
      ].forEach((o, i) => {
        const op = easeOutCubic(invLerp(o.d, o.d + 0.75, lt));
        if (op <= 0.01) return;
        const y = lerp(900, 965 + i * 118, op);
        ctx.save(); ctx.globalAlpha = op;
        fillCard(ctx, 160, y, 760, 98, 18, C.surface, C.accentLine, 2);
        ctx.fillStyle = C.accent; ctx.font = `800 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`0${i + 1}`, 196, y + 49);
        ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`; ctx.fillText(o.title, 260, y + 36);
        ctx.fillStyle = C.emerald; ctx.font = `600 21px ${FONT}`; ctx.fillText(o.meta, 260, y + 68);
        ctx.restore();
      });
      return;
    }
    if (t < 17.0) {
      const lt = t - 10.0;
      const sortP = easeInOutCubic(invLerp(1.6, 3.0, lt));
      const badgeP = easeOutBack(invLerp(0.5, 1.3, lt));
      const linkP = easeOutCubic(invLerp(3.1, 5.2, lt));
      [
        { name: '웹 프레임워크 취약점', badges: ['KEV 등재', 'EPSS 높음'], fromIdx: 1, toIdx: 0 },
        { name: '인증 모듈 취약점', badges: ['EPSS 주의'], fromIdx: 0, toIdx: 1 },
        { name: '내부 라이브러리 구버전', badges: ['우선순위 낮음'], fromIdx: 2, toIdx: 2 },
      ].forEach((r) => {
        const y = lerp(335 + r.fromIdx * 150, 335 + r.toIdx * 150, sortP);
        const isTop = r.toIdx === 0;
        fillCard(ctx, 130, y, 820, 126, 20, isTop && sortP > 0.5 ? 'rgba(255,93,115,0.11)' : C.surface, isTop && sortP > 0.5 ? C.coral : C.lineStrong, isTop ? 3 : 2);
        fillCard(ctx, 158, y + 31, 64, 64, 14, isTop ? C.coral : C.surface2, null, 0);
        ctx.fillStyle = isTop ? '#fff' : C.muted; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${r.toIdx + 1}`, 190, y + 64);
        ctx.fillStyle = C.fg; ctx.font = `700 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(r.name, 248, y + 48);
        if (badgeP > 0.01) {
          ctx.save(); ctx.globalAlpha = clamp(badgeP);
          let bx = 248;
          r.badges.forEach((b) => {
            const isKev = b.includes('KEV'), isEpss = b.includes('EPSS');
            const col = isKev ? C.coral : isEpss ? C.gold : C.subtle;
            const bFill = isKev ? C.coralWeak : isEpss ? C.goldWeak : 'rgba(255,255,255,0.06)';
            ctx.font = `700 21px ${FONT}`;
            const bw = ctx.measureText(b).width + 28;
            fillCard(ctx, bx, y + 74, bw, 36, 18, bFill, col, 1.5);
            ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(b, bx + bw / 2, y + 93);
            bx += bw + 12;
          });
          ctx.restore();
        }
      });
      if (linkP > 0.01) {
        ctx.save(); ctx.globalAlpha = linkP;
        const lineStartY = 762, lineY1 = 815, lineY2 = 955, lineY3 = 1140;
        ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 40;
        ctx.beginPath(); ctx.moveTo(W / 2, lineStartY); ctx.lineTo(W / 2, lerp(lineStartY, lineY1, clamp(linkP * 2))); ctx.stroke();
        const assets = [{ x: 300, label: '내부 자산', sub: '결제·인증 서버' }, { x: 780, label: '내부 자산', sub: 'API 게이트웨이' }];
        assets.forEach((a) => {
          ctx.beginPath(); ctx.moveTo(W / 2, lineY1); ctx.lineTo(a.x, lineY2 - 64); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(a.x, lineY2 + 64); ctx.lineTo(W / 2, lineY3 - 58); ctx.stroke();
        });
        ctx.setLineDash([]);
        assets.forEach((a) => {
          fillCard(ctx, a.x - 165, lineY2 - 64, 330, 128, 18, C.surface2, C.accentLine, 2.5);
          ctx.fillStyle = C.accent; ctx.font = `700 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(a.label, a.x, lineY2 - 22);
          ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.fillText(a.sub, a.x, lineY2 + 22);
        });
        fillCard(ctx, W / 2 - 260, lineY3 - 58, 520, 116, 20, C.accentWeak, C.accent, 3);
        ctx.fillStyle = C.accent; ctx.font = `700 22px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('영향받는 업무 서비스 대조', W / 2, lineY3 - 20);
        ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.fillText('고객 포털 · 핵심 업무 API', W / 2, lineY3 + 22);
        ctx.restore();
      }
      return;
    }
    if (t < 22.0) {
      const lt = t - 17.0;
      const steps = [
        { name: '발견·수집', sub: '스캐너·로그 자동 취합', badge: null },
        { name: '우선순위', sub: 'EPSS·KEV · 자산 대조', badge: null },
        { name: '조치', sub: '기한 관리 · 담당자 실행', badge: { text: '사람 승인 ✓', col: C.emerald, bg: C.emeraldWeak } },
        { name: '검증', sub: '조치 결과 재확인', badge: { text: '재확인 ↻', col: C.accent, bg: C.accentWeak } },
        { name: '보고', sub: '보고서 초안·지표 정리', badge: null },
      ];
      const startY = 340, gap = 186;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(215, startY + 45); ctx.lineTo(215, startY + gap * 4 + 45); ctx.stroke();
      ctx.strokeStyle = C.accent;
      ctx.beginPath(); ctx.moveTo(215, startY + 45); ctx.lineTo(215, startY + 45 + gap * 4 * clamp(lt / 3.8)); ctx.stroke();
      steps.forEach((s, i) => {
        const sp = easeOutCubic(invLerp(i * 0.65, i * 0.65 + 0.65, lt));
        const cy = startY + i * gap + 45;
        const active = sp > 0.5;
        ctx.beginPath(); ctx.arc(215, cy, 32, 0, Math.PI * 2);
        ctx.fillStyle = active ? C.accent : C.surface2; ctx.fill();
        ctx.strokeStyle = active ? C.accent : C.lineStrong; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = active ? C.accentInk : C.subtle; ctx.font = `900 26px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`${i + 1}`, 215, cy + 1);
        ctx.save(); ctx.globalAlpha = lerp(0.28, 1, sp);
        const cx = 280 + (1 - sp) * 28;
        fillCard(ctx, cx, cy - 58, 660, 116, 20, active ? C.surface2 : C.surface, active ? C.accentLine : C.line, active ? 2.5 : 2);
        ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(s.name, cx + 32, cy - 16);
        ctx.fillStyle = C.muted; ctx.font = `600 23px ${FONT}`; ctx.fillText(s.sub, cx + 32, cy + 26);
        if (s.badge && sp > 0.3) {
          const bp = easeOutBack(invLerp(0.3, 1.0, sp));
          ctx.save(); ctx.translate(cx + 530, cy); ctx.scale(bp, bp);
          drawPill(ctx, 0, 0, s.badge.text, { fontSize: 22, padX: 20, padY: 9, fill: s.badge.bg, stroke: s.badge.col, color: s.badge.col });
          ctx.restore();
        }
        ctx.restore();
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 02 ----
  function drawEp2(ctx, t) {
    if (t < 5.0) {
      const inP = easeOutCubic(invLerp(0, 0.7, t));
      const moveP = easeInOutCubic(invLerp(0.6, 2.3, t));
      const bounce = t > 2.3 ? Math.sin((t - 2.3) * 14) * Math.exp(-(t - 2.3) * 4) * 18 : 0;
      ctx.save(); ctx.globalAlpha = inP;
      drawCloudIcon(ctx, W / 2, 430, 220, C.subtle, 'rgba(139, 155, 180, 0.12)');
      ctx.fillStyle = C.muted; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('외부 클라우드 AI', W / 2, 442);
      ctx.restore();
      ctx.save(); ctx.strokeStyle = 'rgba(255, 93, 115, 0.45)'; ctx.lineWidth = 4; ctx.setLineDash([12, 12]);
      ctx.beginPath(); ctx.moveTo(W / 2, 1020); ctx.lineTo(W / 2, 540); ctx.stroke(); ctx.restore();
      const cardY = lerp(1030, 770, moveP) + bounce;
      drawDocMini(ctx, 130, cardY, 390, 126, '사내 보안로그', '기밀 운영 기록', C.accent, inP);
      drawDocMini(ctx, 560, cardY, 390, 126, '취약점 리포트', '내부 자산 정보', C.gold, inP);
      const bp = easeOutBack(invLerp(1.8, 2.5, t));
      if (bp > 0.01) {
        ctx.save(); ctx.strokeStyle = C.coral; ctx.lineWidth = 6; ctx.globalAlpha = clamp(bp);
        ctx.beginPath(); ctx.moveTo(150, 675); ctx.lineTo(930, 675); ctx.stroke();
        ctx.translate(W / 2, 675); ctx.scale(bp, bp);
        ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.coral; ctx.lineWidth = 14; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-54, -54); ctx.lineTo(54, 54); ctx.stroke();
        ctx.restore();
        drawPill(ctx, W / 2, 955, '외부 반출 불가', { fontSize: 28, padX: 30, padY: 12, fill: C.coralWeak, stroke: C.coral, color: C.coral });
      }
      return;
    }
    if (t < 11.0) {
      const lt = t - 5.0;
      const boxP = easeOutCubic(invLerp(0, 0.85, lt));
      ctx.save(); ctx.globalAlpha = boxP;
      fillCard(ctx, 110, 310, 860, 910, 32, 'rgba(12, 17, 26, 0.92)', C.accentLine, 3);
      drawPill(ctx, W / 2, 365, '사내 장비 (온프레미스)', { fontSize: 26, padX: 28, padY: 10, fill: C.accentWeak, stroke: C.accentLine, color: C.accent });
      const cx = W / 2, cy = 785, R = 285;
      ctx.save(); ctx.strokeStyle = 'rgba(53,214,255,0.25)'; ctx.lineWidth = 3; ctx.setLineDash([10, 14]);
      ctx.translate(cx, cy); ctx.rotate(lt * 0.25); ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ['취약점 분석', '위협 대조', '로그 분석', '설정 점검', '사고 대응', '자산·BOM', '지식 검색', '보고서 작성'].forEach((label, i) => {
        const ap = easeOutBack(invLerp(0.6 + i * 0.32, 1.15 + i * 0.32, lt));
        if (ap <= 0.01) return;
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 8;
        const nx = cx + Math.cos(ang) * R, ny = cy + Math.sin(ang) * R;
        ctx.strokeStyle = 'rgba(53,214,255,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(lerp(cx, nx, clamp(ap)), lerp(cy, ny, clamp(ap))); ctx.stroke();
        const pt = (lt * 0.9 + i * 0.17) % 1;
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(lerp(cx, nx, pt), lerp(cy, ny, pt), 6, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(nx, ny); ctx.scale(ap, ap);
        fillCard(ctx, -78, -42, 156, 84, 18, C.surface2, C.accent, 2.5);
        ctx.fillStyle = C.accent; ctx.font = `800 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(`에이전트 0${i + 1}`, 0, -14);
        ctx.fillStyle = C.fg; ctx.font = `700 22px ${FONT}`; ctx.fillText(label, 0, 18);
        ctx.restore();
      });
      const cs = easeOutBack(invLerp(0.15, 0.9, lt));
      ctx.save(); ctx.translate(cx, cy); ctx.scale(cs, cs);
      const cg = ctx.createRadialGradient(0, 0, 20, 0, 0, 145);
      cg.addColorStop(0, 'rgba(53,214,255,0.35)'); cg.addColorStop(1, 'rgba(53,214,255,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, 108, 0, Math.PI * 2); ctx.fillStyle = '#0a1929'; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = C.accent; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('로컬 LLM', 0, -8);
      ctx.fillStyle = C.muted; ctx.font = `700 21px ${FONT}`; ctx.fillText('보안 에이전트 8종', 0, 30);
      ctx.restore();
      ctx.restore();
      return;
    }
    if (t < 17.0) {
      const lt = t - 11.0;
      const shieldP = easeInOutCubic(invLerp(0.3, 2.2, lt));
      const cutP = easeOutCubic(invLerp(1.6, 3.0, lt));
      ctx.save(); ctx.globalAlpha = lerp(0.9, 0.16, cutP);
      fillCard(ctx, 150, 300, 320, 104, 18, C.surface, C.lineStrong, 2);
      ctx.fillStyle = C.muted; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('외부 API', 310, 360);
      fillCard(ctx, 610, 300, 320, 104, 18, C.surface, C.lineStrong, 2); ctx.fillText('외부 클라우드', 770, 360);
      ctx.strokeStyle = C.coral; ctx.lineWidth = 4; ctx.setLineDash([12, 12]);
      ctx.beginPath(); ctx.moveTo(310, 404); ctx.lineTo(390, 560); ctx.moveTo(770, 404); ctx.lineTo(690, 560); ctx.stroke();
      ctx.restore();
      if (cutP > 0.15) {
        [350, 730].forEach((xx) => {
          ctx.save(); ctx.globalAlpha = cutP; ctx.strokeStyle = C.coral; ctx.lineWidth = 7; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(xx - 20, 462); ctx.lineTo(xx + 20, 502); ctx.moveTo(xx + 20, 462); ctx.lineTo(xx - 20, 502); ctx.stroke();
          ctx.restore();
        });
      }
      const cx = W / 2;
      fillCard(ctx, 180, 585, 720, 580, 36, C.surface, C.line, 2);
      ctx.save(); roundRect(ctx, 162, 567, 756, 616, 44); ctx.strokeStyle = C.accent; ctx.lineWidth = 7;
      ctx.setLineDash([2740 * shieldP, 2740]); ctx.stroke(); ctx.restore();
      ctx.fillStyle = C.fg; ctx.font = `900 48px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('사내 폐쇄망 영역', cx, 785);
      ctx.fillStyle = C.muted; ctx.font = `600 30px ${FONT}`; ctx.fillText('데이터도 AI도 회사 밖으로', cx, 855); ctx.fillText('나가지 않습니다', cx, 902);
      const lp = easeOutBack(invLerp(2.0, 2.8, lt));
      if (lp > 0.01) {
        ctx.save(); ctx.translate(cx, 660); ctx.scale(lp, lp);
        drawPill(ctx, 0, 0, '폐쇄망 · 외부 통신 차단', { fontSize: 30, padX: 34, padY: 13, fill: C.accentWeak, stroke: C.accent, color: C.accent });
        ctx.restore();
      }
      if (lp > 0.3) {
        ctx.save(); ctx.globalAlpha = clamp((lp - 0.3) * 1.5);
        drawPill(ctx, cx - 165, 1045, '로컬 LLM', { fontSize: 24, padX: 26, padY: 10, fill: C.surface2, stroke: C.accentLine, color: C.fg });
        drawPill(ctx, cx + 165, 1045, '사내 서버 완결', { fontSize: 24, padX: 26, padY: 10, fill: C.surface2, stroke: C.emerald, color: C.emerald });
        ctx.restore();
      }
      return;
    }
    if (t < 22.0) {
      const lt = t - 17.0;
      const swP = easeInOutCubic(invLerp(0.45, 1.55, lt));
      const wireAlpha = 1 - invLerp(0.8, 1.4, lt);
      if (wireAlpha > 0.02) {
        ctx.save(); ctx.globalAlpha = wireAlpha; ctx.strokeStyle = C.coral; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.moveTo(60, 520); ctx.lineTo(290, 520); ctx.moveTo(790, 520); ctx.lineTo(1020, 520); ctx.stroke(); ctx.restore();
      }
      fillCard(ctx, 170, 355, 740, 330, 30, C.surface, swP > 0.6 ? C.emerald : C.lineStrong, 3);
      ctx.fillStyle = C.muted; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('바깥 통신 차단', W / 2, 420);
      const trW = 360, trH = 112, trX = W / 2 - trW / 2, trY = 466;
      fillCard(ctx, trX, trY, trW, trH, trH / 2, swP > 0.5 ? 'rgba(62,232,158,0.22)' : 'rgba(255,93,115,0.16)', swP > 0.5 ? C.emerald : C.coral, 4);
      const knobX = lerp(trX + 58, trX + trW - 58, swP);
      ctx.beginPath(); ctx.arc(knobX, trY + trH / 2, 44, 0, Math.PI * 2); ctx.fillStyle = swP > 0.5 ? C.emerald : C.coral; ctx.fill();
      drawLockIcon(ctx, knobX, trY + trH / 2 + 2, 42, C.bg, swP < 0.5);
      ctx.fillStyle = swP > 0.5 ? C.emerald : C.coral; ctx.font = `800 32px ${FONT}`;
      ctx.fillText(swP > 0.5 ? '봉인 스위치 · 잠금됨' : '외부 통신 열림', W / 2, 636);

      fillCard(ctx, 170, 740, 740, 480, 28, C.surface, C.accentLine, 2.5);
      ctx.fillStyle = C.accent; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('사내 저장소 · 회사 기억', W / 2, 804);
      [
        { text: '승인된 문답 · 사내 방화벽 정책 근거', d: 1.7 },
        { text: '승인된 문답 · 취약점 예외 처리 기준', d: 2.35 },
        { text: '승인된 문답 · 사고 보고 절차 문서', d: 3.0 },
      ].forEach((q, i) => {
        const qp = easeOutCubic(invLerp(q.d, q.d + 0.7, lt));
        if (qp <= 0.01) return;
        const y = lerp(840, 1105 - i * 94, qp);
        ctx.save(); ctx.globalAlpha = qp;
        fillCard(ctx, 220, y, 640, 76, 16, C.surface2, C.emerald, 2);
        drawCheckIcon(ctx, 262, y + 38, 22, C.emerald);
        ctx.fillStyle = C.fg; ctx.font = `700 25px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(q.text, 300, y + 39);
        ctx.restore();
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 03 ----
  function drawEp3(ctx, t) {
    if (t < 4.0) {
      const p = easeOutCubic(invLerp(0, 0.8, t));
      const shake = t > 1.2 ? Math.sin(t * 22) * 5 * (1 - invLerp(2.8, 3.6, t)) : 0;
      ctx.save(); ctx.globalAlpha = p;
      fillCard(ctx, 110, 480, 260, 300, 26, C.surface, C.lineStrong, 2.5);
      drawUserIcon(ctx, 240, 600, 118, C.fg);
      ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('보안담당자', 240, 725);
      fillCard(ctx, 710, 480, 260, 300, 26, C.surface, C.accentLine, 2.5);
      ctx.beginPath(); ctx.arc(840, 600, 56, 0, Math.PI * 2); ctx.fillStyle = C.accentWeak; ctx.fill();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = C.accent; ctx.font = `900 34px ${FONT}`; ctx.fillText('AI', 840, 612);
      ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.fillText('AI 에이전트', 840, 725);
      ctx.save(); ctx.translate(W / 2 + shake, 630);
      const bp = easeOutBack(invLerp(0.55, 1.35, t)); ctx.scale(bp, bp);
      fillCard(ctx, -125, -125, 250, 250, 36, C.coralWeak, C.coral, 4);
      drawLockIcon(ctx, 0, -24, 96, C.coral, false);
      ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`; ctx.fillText('임의 실행?', 0, 74);
      ctx.restore();
      ctx.globalAlpha = easeOutCubic(invLerp(1.8, 2.6, t));
      drawPill(ctx, W / 2, 920, '승인 없는 자동 조치는 위험합니다', { fontSize: 28, padX: 32, padY: 13, fill: C.coralWeak, stroke: C.coral, color: C.coral });
      ctx.restore();
      return;
    }
    if (t < 10.0) {
      const lt = t - 4.0;
      const formFade = 1 - easeOutCubic(invLerp(0.5, 1.8, lt));
      const chatP = easeOutBack(invLerp(1.2, 2.2, lt));
      const waveP = easeOutCubic(invLerp(2.4, 5.2, lt));
      if (formFade > 0.02) {
        ctx.save(); ctx.globalAlpha = formFade * 0.85; ctx.translate(W / 2, 740);
        const sc = lerp(0.82, 1, formFade); ctx.scale(sc, sc);
        fillCard(ctx, -370, -340, 740, 680, 22, C.surface, C.lineStrong, 2);
        ctx.fillStyle = C.subtle; ctx.font = `700 24px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText('복잡한 설정 입력 폼', -325, -285);
        for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) fillCard(ctx, -325 + c * 340, -240 + r * 86, 310, 56, 10, '#090e18', C.line, 1.5);
        ctx.restore();
      }
      if (chatP > 0.01) {
        ctx.save(); ctx.translate(W / 2, 600); ctx.scale(chatP, chatP);
        fillCard(ctx, -380, -170, 760, 320, 30, C.surface2, C.accent, 3.5);
        ctx.beginPath(); ctx.moveTo(-260, 150); ctx.lineTo(-220, 198); ctx.lineTo(-175, 150); ctx.closePath();
        ctx.fillStyle = C.surface2; ctx.fill(); ctx.strokeStyle = C.accent; ctx.lineWidth = 3; ctx.stroke();
        drawPill(ctx, -230, -108, '대화창 지시', { fontSize: 22, padX: 20, padY: 7, fill: C.accentWeak, stroke: C.accentLine, color: C.accent });
        ctx.fillStyle = C.fg; ctx.font = `700 34px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText('“이번 주 핵심 취약점부터 정리하고', -324, -22);
        ctx.fillText('조치 준비안을 만들어 주세요.”', -324, 30);
        for (let i = 0; i < 18; i++) {
          const bh = 14 + Math.abs(Math.sin(t * 7 + i * 0.65)) * 34 * clamp(waveP * 2);
          roundRect(ctx, -324 + i * 24, 98 - bh / 2, 12, bh, 6);
          ctx.fillStyle = C.accent; ctx.fill();
        }
        ctx.restore();
      }
      if (waveP > 0.01) {
        ctx.save(); ctx.globalAlpha = clamp(waveP * 1.6);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.moveTo(W / 2, 795); ctx.lineTo(W / 2, 955); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(W / 2, lerp(805, 945, (lt * 1.1) % 1), 10, 0, Math.PI * 2); ctx.fill();
        fillCard(ctx, 210, 960, 660, 180, 24, C.surface, C.accentLine, 2.5);
        ctx.fillStyle = C.accent; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('GIJO ASTER AI 에이전트', W / 2, 1022);
        ctx.fillStyle = C.muted; ctx.font = `600 26px ${FONT}`; ctx.fillText('지시 수신 · 분석 및 조치안 준비 시작', W / 2, 1078);
        ctx.restore();
      }
      return;
    }
    if (t < 17.0) {
      const lt = t - 10.0;
      const prepP = easeOutCubic(invLerp(0.2, 1.8, lt));
      const approveClick = lt >= 3.0;
      const execP = easeOutCubic(invLerp(3.6, 5.0, lt));
      const cardY = lerp(260, 340, prepP);
      ctx.save(); ctx.globalAlpha = prepP;
      fillCard(ctx, 140, cardY, 800, 240, 24, C.surface2, C.accentLine, 2.5);
      drawPill(ctx, 275, cardY + 52, 'AI가 준비', { fontSize: 22, padX: 22, padY: 8, fill: C.accentWeak, stroke: C.accentLine, color: C.accent });
      ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('분석 · 조치 준비 카드', 184, cardY + 124);
      ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText('대상 자산 대조 완료 · 담당자 승인 대기 중', 184, cardY + 176);
      ctx.restore();
      ctx.strokeStyle = approveClick ? C.emerald : C.gold; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(140, 648); ctx.lineTo(940, 648); ctx.stroke(); ctx.setLineDash([]);
      fillCard(ctx, 140, 700, 800, 225, 24, C.surface, approveClick ? C.emerald : C.gold, 3);
      drawUserIcon(ctx, 238, 812, 92, approveClick ? C.emerald : C.fg);
      ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('보안담당자 검토', 316, 782);
      ctx.fillStyle = approveClick ? C.emerald : C.gold; ctx.font = `700 24px ${FONT}`;
      ctx.fillText(approveClick ? '담당자 승인 완료' : '승인 전에는 실행되지 않습니다', 316, 834);
      const btnScale = approveClick ? 1 + Math.sin(clamp((lt - 3.0) * 6) * Math.PI) * 0.1 : 1;
      ctx.save(); ctx.translate(788, 812); ctx.scale(btnScale, btnScale);
      fillCard(ctx, -108, -46, 216, 92, 18, approveClick ? C.emerald : C.surface2, approveClick ? C.emerald : C.gold, 3);
      ctx.fillStyle = approveClick ? C.accentInk : C.gold; ctx.font = `900 32px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(approveClick ? '승인 ✓' : '승인', 0, 2);
      if (approveClick && lt < 4.0) {
        const rp = invLerp(3.0, 4.0, lt);
        ctx.strokeStyle = `rgba(62,232,158,${(1 - rp).toFixed(3)})`; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, lerp(40, 140, rp), 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = lerp(0.24, 1, execP);
      ctx.strokeStyle = approveClick ? C.emerald : C.subtle; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(W / 2, 926); ctx.lineTo(W / 2, 1022); ctx.stroke();
      fillCard(ctx, 190, 1028, 700, 168, 24, approveClick ? C.emeraldWeak : C.surface, approveClick ? C.emerald : C.line, 3);
      drawLockIcon(ctx, 275, 1112, 64, approveClick ? C.emerald : C.subtle, approveClick);
      ctx.fillStyle = approveClick ? C.emerald : C.subtle; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText(approveClick ? '승인 뒤 조치 실행 →' : '실행 잠김 (승인 필요)', 346, 1102);
      ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText('사람 승인 없이 스스로 조치하지 않습니다', 346, 1148);
      ctx.restore();
      return;
    }
    if (t < 22.0) {
      const lt = t - 17.0;
      const logs = [
        { tag: '실행', title: '취약점 스캔·영향 자산 대조 완료', col: C.accent, bg: C.accentWeak },
        { tag: '승인', title: '담당자 조치안 검토 및 실행 승인', col: C.emerald, bg: C.emeraldWeak },
        { tag: '차단', title: '미승인 외부 요청 정책 차단 기록', col: C.coral, bg: C.coralWeak },
        { tag: '변경', title: '보안 설정 적용 및 검증 이력 저장', col: C.gold, bg: C.goldWeak },
      ];
      drawPill(ctx, W / 2, 340, '통합 감사 타임라인', { fontSize: 28, padX: 32, padY: 11, fill: C.accentWeak, stroke: C.accentLine, color: C.accent });
      const startY = 465, gap = 205;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(195, startY); ctx.lineTo(195, startY + gap * 3); ctx.stroke();
      ctx.strokeStyle = C.accent;
      ctx.beginPath(); ctx.moveTo(195, startY); ctx.lineTo(195, startY + gap * 3 * clamp(lt / 3.4)); ctx.stroke();
      logs.forEach((l, i) => {
        const lp = easeOutBack(invLerp(i * 0.72, i * 0.72 + 0.65, lt));
        if (lp <= 0.01) return;
        const cy = startY + i * gap;
        ctx.save(); ctx.translate(195, cy); ctx.scale(lp, lp);
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fillStyle = l.col; ctx.fill();
        ctx.strokeStyle = C.bg; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
        ctx.save(); ctx.globalAlpha = clamp(lp);
        const cx = 250 + (1 - clamp(lp)) * 34;
        fillCard(ctx, cx, cy - 68, 700, 136, 20, C.surface2, l.col, 2.5);
        drawPill(ctx, cx + 82, cy - 22, l.tag, { fontSize: 24, padX: 24, padY: 8, fill: l.bg, stroke: l.col, color: l.col });
        ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(l.title, cx + 34, cy + 32);
        ctx.restore();
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 04: 1인 보안담당자 · 자동 대조 ----
  function drawEp4(ctx, t) {
    if (t < 5.0) {
      // 0~5초: 정보는 다 있지만 서로 끊어져 있는 4대 업무 카드
      const cards = [
        { term: '보안제품 운영', desc: '패치·점검·장애 일일이 추적', x: 130, y: 360, col: C.coral, d: 0.0 },
        { term: '쏟아지는 정보', desc: '로그·위협·스캔 제각각 도착', x: 560, y: 420, col: C.gold, d: 0.35 },
        { term: '반복되는 보고', desc: '임원·팀장 보고서 손으로 취합', x: 130, y: 740, col: C.accent, d: 0.7 },
        { term: '늘어나는 대상', desc: 'AI 모델 자산·공급망까지 확대', x: 560, y: 800, col: C.violet, d: 1.05 },
      ];
      // 끊어진 연결선들
      ctx.save();
      ctx.strokeStyle = 'rgba(255,93,115,0.45)'; ctx.lineWidth = 3.5; ctx.setLineDash([10, 14]);
      ctx.beginPath();
      ctx.moveTo(325, 580); ctx.lineTo(755, 640);
      ctx.moveTo(325, 740); ctx.lineTo(755, 640);
      ctx.moveTo(540, 480); ctx.lineTo(540, 900);
      ctx.stroke();
      ctx.restore();

      cards.forEach((c) => {
        const p = easeOutCubic(invLerp(c.d, c.d + 0.75, t));
        ctx.save(); ctx.globalAlpha = p;
        const yy = c.y + (1 - p) * 40;
        fillCard(ctx, c.x, yy, 390, 220, 22, C.surface2, c.col, 2.5);
        drawPill(ctx, c.x + 110, yy + 50, c.term, { fontSize: 21, padX: 18, padY: 7, fill: 'rgba(255,255,255,0.06)', stroke: c.col, color: c.col });
        ctx.fillStyle = C.fg; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText(c.desc.slice(0, 11), c.x + 28, yy + 124);
        ctx.fillText(c.desc.slice(11).trim(), c.x + 28, yy + 166);
        ctx.restore();
      });

      const xp = easeOutBack(invLerp(2.0, 2.8, t));
      if (xp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 680); ctx.scale(xp, xp);
        drawPill(ctx, 0, 0, '서로 이어져 있지 않음', { fontSize: 28, padX: 32, padY: 13, fill: C.coralWeak, stroke: C.coral, color: C.coral });
        ctx.restore();
      }
      return;
    }

    if (t < 11.0) {
      // 5~11초: 새 위협 ↔ 수많은 자산을 담당자가 눈으로 일일이 대조하는 장면
      const lt = t - 5.0;
      const scanIdx = Math.floor(lt * 1.4) % 4;
      fillCard(ctx, 130, 340, 820, 175, 22, C.coralWeak, C.coral, 3);
      drawPill(ctx, 250, 395, '새 위협 정보', { fontSize: 22, padX: 20, padY: 8, fill: C.bg, stroke: C.coral, color: C.coral });
      ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText('“이 위협이 우리 어느 자산에 닿는가?”', 175, 464);

      const assets = ['웹 서버군', '결제·인증 DB', '사내 포털 API', 'AI 추론 서버'];
      assets.forEach((a, i) => {
        const y = 600 + i * 135;
        const active = i === scanIdx;
        fillCard(ctx, 170, y, 740, 108, 18, active ? C.surface2 : C.surface, active ? C.gold : C.line, active ? 3 : 2);
        ctx.fillStyle = active ? C.gold : C.muted; ctx.font = `800 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(a, 215, y + 54);
        ctx.fillStyle = active ? C.gold : C.subtle; ctx.font = `700 24px ${FONT}`; ctx.textAlign = 'right';
        ctx.fillText(active ? '수동 대조 중...' : '대기', 870, y + 54);
      });
      drawPill(ctx, W / 2, 1185, '담당자 수동 확인 반복', { fontSize: 26, padX: 28, padY: 10, fill: C.goldWeak, stroke: C.gold, color: C.gold });
      return;
    }

    if (t < 17.0) {
      // 11~17초: GIJO ASTER가 위협 → 내부 자산 → 업무 서비스 자동 엮기
      const lt = t - 11.0;
      const p1 = easeOutCubic(invLerp(0.1, 1.0, lt));
      const p2 = easeOutCubic(invLerp(1.2, 2.3, lt));
      const p3 = easeOutCubic(invLerp(2.5, 3.8, lt));

      const tiers = [
        { y: 390, label: '위협 정보 · 스캔 · 로그', sub: '흩어진 보안 신호 자동 수집', col: C.coral, p: p1 },
        { y: 740, label: '영향받는 내부 자산', sub: 'GIJO ASTER 자동 매핑 대조', col: C.accent, p: p2 },
        { y: 1080, label: '영향받는 업무 서비스', sub: '우선 대응 대상 즉시 확인', col: C.emerald, p: p3 },
      ];

      // 연결선
      ctx.save();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -t * 45;
      if (p2 > 0.05) {
        ctx.beginPath(); ctx.moveTo(W / 2, 480); ctx.lineTo(W / 2, lerp(480, 645, p2)); ctx.stroke();
      }
      if (p3 > 0.05) {
        ctx.beginPath(); ctx.moveTo(W / 2, 835); ctx.lineTo(W / 2, lerp(835, 985, p3)); ctx.stroke();
      }
      ctx.restore();

      tiers.forEach((tr) => {
        if (tr.p <= 0.01) return;
        ctx.save(); ctx.globalAlpha = tr.p;
        const yy = tr.y + (1 - tr.p) * 28;
        fillCard(ctx, 140, yy - 88, 800, 176, 24, C.surface2, tr.col, 3);
        ctx.fillStyle = tr.col; ctx.font = `900 36px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(tr.label, W / 2, yy - 18);
        ctx.fillStyle = C.muted; ctx.font = `600 26px ${FONT}`; ctx.fillText(tr.sub, W / 2, yy + 36);
        ctx.restore();
      });
      return;
    }

    if (t < 22.0) {
      // 17~22초: 관련 없는 위협 분리 + 보안담당자 1명이 여러 명 몫
      const lt = t - 17.0;
      const splitP = easeInOutCubic(invLerp(0.3, 1.8, lt));
      const heroP = easeOutBack(invLerp(2.0, 3.0, lt));

      // 좌측: 영향 있음 (집중)
      fillCard(ctx, 100, 380, 415, 390, 24, C.surface2, C.accent, 3);
      drawPill(ctx, 307, 445, '영향 있음 · 우선 집중', { fontSize: 22, padX: 20, padY: 8, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ['핵심 업무 서버', '외부 노출 API'].forEach((item, i) => {
        fillCard(ctx, 136, 510 + i * 110, 343, 88, 16, C.surface, C.accentLine, 2);
        ctx.fillStyle = C.fg; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(item, 307, 562 + i * 110);
      });

      // 우측: 관련 없는 위협 (흐리게 분리)
      ctx.save(); ctx.globalAlpha = lerp(0.95, 0.42, splitP);
      fillCard(ctx, 565, 380, 415, 390, 24, C.surface, C.lineStrong, 2);
      drawPill(ctx, 772, 445, '관련 없음 · 따로 구분', { fontSize: 22, padX: 20, padY: 8, fill: 'rgba(255,255,255,0.06)', stroke: C.subtle, color: C.subtle });
      ['미사용 OS 취약점', '비해당 모듈 경보'].forEach((item, i) => {
        fillCard(ctx, 601, 510 + i * 110, 343, 88, 16, '#090d15', C.line, 1.5);
        ctx.fillStyle = C.subtle; ctx.font = `600 24px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(item, 772, 562 + i * 110);
      });
      ctx.restore();

      // 하단 요약 카드
      if (heroP > 0.01) {
        ctx.save(); ctx.translate(W / 2, 1010); ctx.scale(heroP, heroP);
        fillCard(ctx, -390, -135, 780, 270, 28, C.accentWeak, C.accent, 3);
        drawUserIcon(ctx, -260, 0, 110, C.accent);
        ctx.fillStyle = C.fg; ctx.font = `900 38px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText('보안담당자 한 명이', -160, -24);
        ctx.fillStyle = C.accent; ctx.fillText('여러 명 몫을 해내도록', -160, 32);
        ctx.restore();
      }
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 05: 자산 · AI-BOM · SBOM ----
  function drawEp5(ctx, t) {
    if (t < 5.0) {
      // 0~5초: 서버·앱에 더해 AI 모델·공급망까지 확장
      const nodes = [
        { label: '서버 · 네트워크', sub: '기존 IT 인프라', x: 290, y: 490, col: C.muted, d: 0.0 },
        { label: '애플리케이션', sub: '업무 서비스·API', x: 790, y: 490, col: C.muted, d: 0.3 },
        { label: 'AI 모델 자산', sub: '신규 관리 대상', x: 290, y: 860, col: C.accent, d: 1.2 },
        { label: '소프트웨어 공급망', sub: '패키지·의존성 확대', x: 790, y: 860, col: C.gold, d: 1.7 },
      ];
      nodes.forEach((n) => {
        const p = easeOutBack(invLerp(n.d, n.d + 0.85, t));
        if (p <= 0.01) return;
        ctx.save(); ctx.translate(n.x, n.y); ctx.scale(p, p);
        fillCard(ctx, -195, -125, 390, 250, 24, C.surface2, n.col, 3);
        ctx.fillStyle = n.col === C.muted ? C.fg : n.col; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText(n.label, 0, -14);
        ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText(n.sub, 0, 38);
        ctx.restore();
      });
      return;
    }
    if (t < 11.0) {
      // 5~11초: IT 자산 + AI 자산 → 하나의 통합 대장으로 정렬
      const lt = t - 5.0;
      const mergeP = easeInOutCubic(invLerp(0.8, 2.8, lt));
      fillCard(ctx, 120, 340, 840, 860, 28, C.surface, C.accentLine, 3);
      drawPill(ctx, W / 2, 410, 'GIJO ASTER 통합 자산 대장', { fontSize: 28, padX: 30, padY: 11, fill: C.accentWeak, stroke: C.accent, color: C.accent });

      const rows = [
        { type: 'IT 자산', name: '업무 웹·DB 서버', col: C.accent, sx: -160 },
        { type: 'IT 자산', name: '외부 게이트웨이·방화벽', col: C.accent, sx: -160 },
        { type: 'AI 자산', name: '사내 로컬 LLM 서비스', col: C.emerald, sx: 160 },
        { type: 'AI 자산', name: '학습 데이터·모델 패키지', col: C.emerald, sx: 160 },
      ];
      rows.forEach((r, i) => {
        const x = lerp(170 + r.sx, 170, mergeP);
        const y = 495 + i * 165;
        ctx.save(); ctx.globalAlpha = easeOutCubic(invLerp(0.1 + i * 0.2, 0.9 + i * 0.2, lt));
        fillCard(ctx, x, y, 740, 132, 20, C.surface2, r.col, 2.5);
        drawPill(ctx, x + 98, y + 66, r.type, { fontSize: 22, padX: 20, padY: 9, fill: 'rgba(255,255,255,0.06)', stroke: r.col, color: r.col });
        ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(r.name, x + 205, y + 66);
        ctx.restore();
      });
      return;
    }
    if (t < 17.0) {
      // 11~17초: 표준 형식 CycloneDX · SPDX 내보내기
      const lt = t - 11.0;
      const exP = easeOutBack(invLerp(1.2, 2.4, lt));
      fillCard(ctx, 180, 350, 720, 210, 24, C.surface2, C.accentLine, 3);
      ctx.fillStyle = C.accent; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('자산 · AI-BOM · SBOM', W / 2, 425);
      ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`;
      ctx.fillText('구성 명세 표준 내보내기', W / 2, 488);

      // 하향 화살표
      ctx.strokeStyle = C.accent; ctx.lineWidth = 5; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 45;
      ctx.beginPath(); ctx.moveTo(W / 2, 562); ctx.lineTo(310, 760); ctx.moveTo(W / 2, 562); ctx.lineTo(770, 760); ctx.stroke();
      ctx.setLineDash([]);

      [
        { name: 'CycloneDX', sub: 'AI-BOM · SBOM 표준', x: 310, col: C.accent },
        { name: 'SPDX', sub: '공급망 명세 표준', x: 770, col: C.emerald },
      ].forEach((std) => {
        if (exP <= 0.01) return;
        ctx.save(); ctx.translate(std.x, 945); ctx.scale(exP, exP);
        fillCard(ctx, -190, -180, 380, 360, 28, C.surface2, std.col, 3.5);
        drawPill(ctx, 0, -100, 'EXPORT ✓', { fontSize: 22, padX: 22, padY: 8, fill: 'rgba(255,255,255,0.06)', stroke: std.col, color: std.col });
        ctx.fillStyle = C.fg; ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(std.name, 0, 10);
        ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText(std.sub, 0, 78);
        ctx.restore();
      });
      return;
    }
    if (t < 22.0) {
      // 17~22초: 대장 → 위협 연결 → 업무 서비스 영향 파악
      const lt = t - 17.0;
      const steps = [
        { k: '자산 대장', v: 'IT · AI-BOM · SBOM 등록', col: C.accent },
        { k: '위협 대조', v: '취약 컴포넌트 자동 식별', col: C.coral },
        { k: '영향 범위', v: '연결된 업무 서비스 한눈에 확인', col: C.emerald },
      ];
      steps.forEach((s, i) => {
        const p = easeOutCubic(invLerp(i * 0.9, i * 0.9 + 0.85, lt));
        if (p <= 0.01) return;
        const y = 390 + i * 265 + (1 - p) * 30;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 190, 24, C.surface2, s.col, 3);
        drawPill(ctx, 255, y + 60, s.k, { fontSize: 23, padX: 22, padY: 8, fill: 'rgba(255,255,255,0.06)', stroke: s.col, color: s.col });
        ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(s.v, 180, y + 132);
        ctx.restore();
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 06: 보안설정 점검 · 침해사고 · 법정 기한 ----
  function drawEp6(ctx, t) {
    if (t < 5.0) {
      const items = [
        { title: '서버 보안설정 점검', sub: 'KISA · CIS 기준 확인', col: C.accent, d: 0.0 },
        { title: '보안장비 설정 진단', sub: '운영 중단 없는 점검 필요', col: C.emerald, d: 0.4 },
        { title: '침해사고 신고 시한', sub: '인지 시각 기준 기한 압박', col: C.coral, d: 0.8 },
        { title: '반복 법정 의무 마감', sub: '정기 점검·보고 일정 관리', col: C.gold, d: 1.2 },
      ];
      items.forEach((it, i) => {
        const p = easeOutCubic(invLerp(it.d, it.d + 0.75, t));
        if (p <= 0.01) return;
        const y = 350 + i * 215 + (1 - p) * 35;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 175, 22, C.surface2, it.col, 2.5);
        ctx.fillStyle = it.col; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(it.title, 180, y + 68);
        ctx.fillStyle = C.muted; ctx.font = `600 25px ${FONT}`; ctx.fillText(it.sub, 180, y + 122);
        ctx.restore();
      });
      return;
    }
    if (t < 11.0) {
      // 5~11초: KISA 주요정보통신기반시설 가이드 · CIS 기준 읽기 전용 진단
      const lt = t - 5.0;
      const scanY = lerp(610, 1080, (lt * 0.65) % 1);
      drawPill(ctx, W / 2, 360, '읽기 전용 진단 (변경 없음)', { fontSize: 28, padX: 32, padY: 12, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald });

      fillCard(ctx, 130, 435, 395, 130, 20, C.surface2, C.accent, 2.5);
      ctx.fillStyle = C.accent; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('국내 기준', 327, 482);
      ctx.fillStyle = C.fg; ctx.font = `700 24px ${FONT}`; ctx.fillText('KISA 기반시설 가이드', 327, 526);

      fillCard(ctx, 555, 435, 395, 130, 20, C.surface2, C.accent, 2.5);
      ctx.fillStyle = C.accent; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('글로벌 기준', 752, 482);
      ctx.fillStyle = C.fg; ctx.font = `700 26px ${FONT}`; ctx.fillText('CIS 벤치마크', 752, 526);

      // 점검 대상 서버·보안장비 카드 + 스캔 라인
      fillCard(ctx, 130, 610, 820, 520, 26, C.surface, C.lineStrong, 2.5);
      ['운영 서버 설정 점검', '네트워크·보안장비 점검', '계정·권한·로그 정책 점검'].forEach((row, i) => {
        const y = 665 + i * 145;
        const done = lt > 1.2 + i * 1.1;
        fillCard(ctx, 180, y, 720, 112, 18, C.surface2, done ? C.emerald : C.line, 2);
        ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(row, 224, y + 56);
        drawPill(ctx, 790, y + 56, done ? '진단 완료 ✓' : '읽기 진단', {
          fontSize: 21, padX: 18, padY: 7,
          fill: done ? C.emeraldWeak : C.accentWeak, stroke: done ? C.emerald : C.accent, color: done ? C.emerald : C.accent,
        });
      });
      // 스캔 빔
      ctx.strokeStyle = C.accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(150, scanY); ctx.lineTo(930, scanY); ctx.stroke();
      return;
    }
    if (t < 17.0) {
      // 11~17초: 침해사고 인지 시각 등록 → 신고 시한 카운트
      const lt = t - 11.0;
      const ringP = easeOutCubic(invLerp(0.5, 3.6, lt));
      fillCard(ctx, 150, 340, 780, 165, 22, C.coralWeak, C.coral, 3);
      ctx.fillStyle = C.coral; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('침해사고 등록', W / 2, 396);
      ctx.fillStyle = C.fg; ctx.font = `800 36px ${FONT}`; ctx.fillText('인지 시각 기준으로 기한 계산 시작', W / 2, 454);

      // 중앙 시한 카운트 링
      const cx = W / 2, cy = 830, R = 215;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 22; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.25 + 0.55 * ringP));
      ctx.strokeStyle = C.coral; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();

      ctx.fillStyle = C.muted; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('신고 시한 관리', cx, cy - 36);
      ctx.fillStyle = C.fg; ctx.font = `900 54px ${FONT}`; ctx.fillText('실시간 카운트', cx, cy + 28);
      drawPill(ctx, cx, 1145, '인지 시각 → 신고 마감 자동 추적', { fontSize: 25, padX: 28, padY: 10, fill: C.surface2, stroke: C.coral, color: C.fg });
      return;
    }
    if (t < 22.0) {
      // 17~22초: 반복 법정 의무 다음 마감 + 정직 고지(법률 자문 아님)
      const lt = t - 17.0;
      drawPill(ctx, W / 2, 355, '반복 법정 의무 · 다음 마감 일정', { fontSize: 28, padX: 30, padY: 11, fill: C.goldWeak, stroke: C.gold, color: C.gold });
      [
        { name: '정기 취약점 점검 마감', state: '예정 추적 중', col: C.accent },
        { name: '침해사고 대응·신고 기한', state: '인지 시각 기준', col: C.coral },
        { name: '정기 보안 보고·교육 의무', state: '다음 마감 알림', col: C.emerald },
      ].forEach((m, i) => {
        const p = easeOutCubic(invLerp(i * 0.75, i * 0.75 + 0.75, lt));
        if (p <= 0.01) return;
        const y = 445 + i * 195 + (1 - p) * 28;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 155, 22, C.surface2, m.col, 2.5);
        ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(m.name, 180, y + 62);
        ctx.fillStyle = m.col; ctx.font = `700 24px ${FONT}`; ctx.fillText(m.state, 180, y + 112);
        ctx.restore();
      });
      drawPill(ctx, W / 2, 1140, '※ 법령 안내는 법률 자문이 아닙니다', { fontSize: 24, padX: 28, padY: 11, fill: 'rgba(255,255,255,0.05)', stroke: C.lineStrong, color: C.muted });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 07: 지식 창고 · 사내 기억 · 보고서 초안 ----
  function drawEp7(ctx, t) {
    if (t < 5.0) {
      const p = easeOutCubic(invLerp(0, 0.8, t));
      ctx.save(); ctx.globalAlpha = p;
      drawDocMini(ctx, 130, 360, 390, 130, '취약점 엑셀 시트', '수동 복사', C.gold, 1);
      drawDocMini(ctx, 560, 360, 390, 130, '장비 점검표', '수동 취합', C.coral, 1);
      drawDocMini(ctx, 130, 540, 390, 130, '사고·조치 이력', '수동 정리', C.accent, 1);
      drawDocMini(ctx, 560, 540, 390, 130, '지난달 보고서', '매번 재작성', C.muted, 1);

      fillCard(ctx, 170, 770, 740, 290, 26, C.surface2, C.coral, 3);
      ctx.fillStyle = C.coral; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('반복되는 수작업 취합', W / 2, 855);
      ctx.fillStyle = C.fg; ctx.font = `800 38px ${FONT}`; ctx.fillText('임원·팀장 보고서와 지표', W / 2, 930);
      ctx.fillStyle = C.muted; ctx.font = `600 26px ${FONT}`; ctx.fillText('매번 손으로 모으고 계신가요?', W / 2, 995);
      ctx.restore();
      return;
    }
    if (t < 11.0) {
      // 5~11초: 사내 문서 업로드 → 답의 근거로 인용
      const lt = t - 5.0;
      const ansP = easeOutCubic(invLerp(1.6, 2.8, lt));
      fillCard(ctx, 130, 340, 820, 270, 24, C.surface, C.accentLine, 2.5);
      drawPill(ctx, 295, 400, '사내 지식 창고', { fontSize: 23, padX: 22, padY: 8, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ['보안 운영 지침서', '자산 관리 규정', '사고 대응 매뉴얼'].forEach((d, i) => {
        fillCard(ctx, 175 + i * 250, 455, 230, 118, 16, C.surface2, C.lineStrong, 2);
        ctx.fillStyle = C.fg; ctx.font = `700 23px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(d, 290 + i * 250, 520);
      });

      if (ansP > 0.01) {
        ctx.save(); ctx.globalAlpha = ansP;
        ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(W / 2, 612); ctx.lineTo(W / 2, 728); ctx.stroke(); ctx.setLineDash([]);
        fillCard(ctx, 130, 730, 820, 420, 26, C.surface2, C.accent, 3);
        ctx.fillStyle = C.accent; ctx.font = `800 26px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('GIJO ASTER 답변', 180, 795);
        ctx.fillStyle = C.fg; ctx.font = `700 32px ${FONT}`;
        ctx.fillText('사내 규정에 따라 해당 조치는', 180, 868);
        ctx.fillText('담당자 승인 후 검증 단계를 거칩니다.', 180, 922);
        fillCard(ctx, 180, 985, 720, 115, 16, C.emeraldWeak, C.emerald, 2);
        ctx.fillStyle = C.emerald; ctx.font = `800 25px ${FONT}`; ctx.fillText('✓ 근거 인용: 사내 보안 운영 지침서', 216, 1050);
        ctx.restore();
      }
      return;
    }
    if (t < 17.0) {
      // 11~17초: 승인한 문답 → 회사 기억 누적 (모델 자체 일반 지식은 불변)
      const lt = t - 11.0;
      fillCard(ctx, 130, 340, 820, 200, 24, C.surface, C.lineStrong, 2);
      drawLockIcon(ctx, 225, 440, 54, C.subtle, false);
      ctx.fillStyle = C.muted; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('모델 자체의 일반 지식', 295, 418);
      ctx.fillStyle = C.subtle; ctx.font = `600 25px ${FONT}`; ctx.fillText('외부 학습 없이 그대로 유지 (바뀌지 않음)', 295, 468);

      fillCard(ctx, 130, 590, 820, 580, 28, C.surface2, C.emerald, 3);
      drawPill(ctx, W / 2, 655, '회사 기억 (승인한 문답 누적)', { fontSize: 27, padX: 30, padY: 11, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald });
      [
        '승인 문답 · 우리 회사 취약점 예외 기준',
        '승인 문답 · 핵심 자산 담당 부서 매핑',
        '승인 문답 · 정기 수검 증적 작성 양식',
      ].forEach((item, i) => {
        const p = easeOutCubic(invLerp(0.5 + i * 1.1, 1.4 + i * 1.1, lt));
        if (p <= 0.01) return;
        const y = lerp(700, 1020 - i * 125, p);
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 185, y, 710, 96, 18, C.surface, C.emerald, 2);
        drawCheckIcon(ctx, 232, y + 48, 22, C.emerald);
        ctx.fillStyle = C.fg; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(item, 275, y + 48);
        ctx.restore();
      });
      return;
    }
    if (t < 22.0) {
      // 17~22초: 임원·팀장 보고서 초안 자동 생성
      const lt = t - 17.0;
      const docP = easeOutCubic(invLerp(0.2, 1.3, lt));
      ctx.save(); ctx.globalAlpha = docP;
      fillCard(ctx, 150, 345, 780, 845, 28, C.surface2, C.accent, 3);
      drawPill(ctx, W / 2, 415, '임원 · 팀장 보고서 초안', { fontSize: 28, padX: 32, padY: 11, fill: C.accentWeak, stroke: C.accent, color: C.accent });

      [
        { h: '1. 핵심 위협 및 영향 자산 요약', s: 'EPSS·KEV 우선순위 기준 정리' },
        { h: '2. 조치 진행 및 검증 현황', s: '승인·실행·재확인 이력 반영' },
        { h: '3. 다음 법정 기한 및 점검 계획', s: '사내 문서 근거 자동 인용' },
      ].forEach((sec, i) => {
        const sp = easeOutCubic(invLerp(0.8 + i * 0.9, 1.6 + i * 0.9, lt));
        if (sp <= 0.01) return;
        const y = 495 + i * 215;
        ctx.save(); ctx.globalAlpha = sp;
        fillCard(ctx, 200, y, 680, 175, 20, C.surface, C.lineStrong, 2);
        ctx.fillStyle = C.accent; ctx.font = `800 28px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(sec.h, 240, y + 62);
        ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText(sec.s, 240, y + 114);
        ctx.restore();
      });
      ctx.restore();
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 08: 정직한 경계 + 프로모션 버전 / 표준(기능 팩) ----
  function drawEp8(ctx, t) {
    if (t < 5.0) {
      const p = easeOutBack(invLerp(0.2, 1.3, t));
      ctx.save(); ctx.translate(W / 2, 740); ctx.scale(p, p);
      fillCard(ctx, -390, -250, 780, 500, 32, C.surface2, C.accentLine, 3);
      drawPill(ctx, 0, -140, '정직하게 밝힙니다', { fontSize: 28, padX: 32, padY: 12, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ctx.fillStyle = C.fg; ctx.font = `900 54px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('이 제품이', 0, -12);
      ctx.fillStyle = C.accent; ctx.fillText('하지 않는 것', 0, 66);
      ctx.fillStyle = C.muted; ctx.font = `600 28px ${FONT}`;
      ctx.fillText('할 수 있는 일과 경계를 분명히 합니다', 0, 155);
      ctx.restore();
      return;
    }
    if (t < 11.0) {
      const lt = t - 5.0;
      const nots = [
        { k: '침투테스트 안 함', v: '실제 공격 대신 관측 신호로 경로 추정', col: C.coral },
        { k: '미승인 조치 안 함', v: '사람 승인 없이 스스로 실행하지 않음', col: C.emerald },
        { k: '외부 도구 연동(MCP)', v: '현재 준비 중 (예정)', col: C.gold },
      ];
      nots.forEach((n, i) => {
        const p = easeOutCubic(invLerp(i * 1.1, i * 1.1 + 0.9, lt));
        if (p <= 0.01) return;
        const y = 370 + i * 265 + (1 - p) * 32;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 215, 24, C.surface2, n.col, 3);
        drawPill(ctx, 290, y + 64, n.k, { fontSize: 25, padX: 24, padY: 9, fill: 'rgba(255,255,255,0.06)', stroke: n.col, color: n.col });
        ctx.fillStyle = C.fg; ctx.font = `700 30px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(n.v, 178, y + 148);
        ctx.restore();
      });
      return;
    }
    if (t < 17.0) {
      // 11~17초: 프로모션 버전 (보안담당자 1인 · CPU만으로도 동작) — 「라이트」는 쓰지 않는다(2026-12-20)
      const lt = t - 11.0;
      const p = easeOutCubic(invLerp(0.1, 0.9, lt));
      ctx.save(); ctx.globalAlpha = p;
      fillCard(ctx, 130, 350, 820, 820, 30, C.surface2, C.accentLine, 3);
      drawPill(ctx, 280, 425, '1인용', { fontSize: 26, padX: 28, padY: 11, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ctx.fillStyle = C.fg; ctx.font = `900 68px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('프로모션 버전', 180, 540);
      ctx.fillStyle = C.accent; ctx.font = `700 30px ${FONT}`; ctx.fillText('보안담당자 1인용 지식 저장소', 180, 610);

      [
        '대화창에 물으면 근거 있는 답 제공',
        '조회 · 문서 반입 · 등록부 기록',
        'GPU 없이 CPU만으로도 동작 (답은 느림)',
      ].forEach((pt, i) => {
        const pp = easeOutCubic(invLerp(0.8 + i * 0.9, 1.5 + i * 0.9, lt));
        if (pp <= 0.01) return;
        const y = 700 + i * 135;
        ctx.save(); ctx.globalAlpha = pp;
        fillCard(ctx, 180, y, 720, 105, 18, C.surface, C.lineStrong, 2);
        drawCheckIcon(ctx, 228, y + 52, 22, C.accent);
        ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(pt, 272, y + 53);
        ctx.restore();
      });
      ctx.restore();
      return;
    }
    if (t < 22.0) {
      // 17~22초: 표준 (유료 · 보안팀 · 기능 팩 6종 · 같은 화면 한 설치본)
      const lt = t - 17.0;
      fillCard(ctx, 130, 345, 820, 840, 30, C.surface2, C.accent, 3.5);
      drawPill(ctx, 275, 420, '유료 · 보안팀', { fontSize: 25, padX: 26, padY: 10, fill: C.accent, stroke: C.accent, color: C.accentInk });
      ctx.fillStyle = C.fg; ctx.font = `900 64px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('표준 에디션', 180, 530);
      ctx.fillStyle = C.muted; ctx.font = `600 27px ${FONT}`; ctx.fillText('탐지·분석 자동화 + 승인 뒤 실행', 180, 592);

      // 6개 기능 팩 그리드
      const packs = ['기본', '취약점 관제', '대응·현업', '보고·수검', 'AI 보안', '개인정보'];
      packs.forEach((pk, i) => {
        const pp = easeOutBack(invLerp(0.3 + i * 0.35, 0.9 + i * 0.35, lt));
        if (pp <= 0.01) return;
        const col = i % 2, row = Math.floor(i / 2);
        const cx = 345 + col * 390, cy = 705 + row * 120;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(pp, pp);
        fillCard(ctx, -170, -44, 340, 88, 18, C.surface, C.accentLine, 2.5);
        ctx.fillStyle = C.accent; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pk, 0, 2);
        ctx.restore();
      });

      drawPill(ctx, W / 2, 1110, '같은 화면 · 한 설치본 · 라이선스 키로 자료 그대로 전환', {
        fontSize: 22, padX: 24, padY: 10, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald,
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 09: 고민 — 직원이 외부 AI에 사내 로그 붙여넣기 불안 ----
  function drawEp9(ctx, t) {
    if (t < 5.0) {
      const p = easeOutCubic(invLerp(0, 0.8, t));
      const leakP = easeInOutCubic(invLerp(0.8, 2.8, t));
      ctx.save(); ctx.globalAlpha = p;
      drawCloudIcon(ctx, W / 2, 415, 220, C.coral, C.coralWeak);
      ctx.fillStyle = C.coral; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'center';
      ctx.fillText('외부 AI 채팅 서비스', W / 2, 428);

      // 복사-붙여넣기 경고 카드 상승
      const cy = lerp(980, 690, leakP);
      drawDocMini(ctx, 130, cy, 390, 126, '사내 보안로그', '복사 · 붙여넣기 위험', C.coral, 1);
      drawDocMini(ctx, 560, cy, 390, 126, '취약점 내역', '외부 유출 우려', C.gold, 1);

      const wp = easeOutBack(invLerp(2.0, 2.8, t));
      if (wp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 915); ctx.scale(wp, wp);
        drawPill(ctx, 0, 0, '⚠ 사내 정보 유출 불안', { fontSize: 30, padX: 34, padY: 14, fill: C.coralWeak, stroke: C.coral, color: C.coral });
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (t < 11.0) {
      const lt = t - 5.0;
      const p = easeOutCubic(invLerp(0.1, 0.9, lt));
      ctx.save(); ctx.globalAlpha = p;
      // 상단: 단순 차단 (불편)
      fillCard(ctx, 130, 345, 820, 200, 22, C.surface, C.lineStrong, 2);
      drawPill(ctx, 275, 405, '무조건 차단만 하면', { fontSize: 22, padX: 22, padY: 8, fill: C.coralWeak, stroke: C.coral, color: C.coral });
      ctx.fillStyle = C.muted; ctx.font = `700 28px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText('업무 불편 → 우회 사용 유혹 반복', 180, 480);

      // 하단: 사내 로컬 LLM 대안
      const bp = easeOutBack(invLerp(1.2, 2.2, lt));
      if (bp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 855); ctx.scale(bp, bp);
        fillCard(ctx, -410, -255, 820, 510, 28, C.surface2, C.accent, 3.5);
        drawPill(ctx, 0, -180, '회사 안에서 더 편하게 쓰는 AI', { fontSize: 26, padX: 28, padY: 10, fill: C.accentWeak, stroke: C.accent, color: C.accent });
        ctx.fillStyle = C.fg; ctx.font = `900 44px ${FONT}`; ctx.textAlign = 'center';
        ctx.fillText('사내 장비 로컬 LLM', 0, -68);
        fillCard(ctx, -340, 0, 680, 175, 20, C.surface, C.accentLine, 2);
        ctx.fillStyle = C.accent; ctx.font = `700 24px ${FONT}`; ctx.textAlign = 'left';
        ctx.fillText('사내 전용 대화창', -300, 52);
        ctx.fillStyle = C.fg; ctx.font = `700 28px ${FONT}`;
        ctx.fillText('“이 보안로그와 취약점 리포트 분석해 줘”', -300, 114);
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (t < 17.0) {
      drawEp2(ctx, t); // 폐쇄망 방벽 연출 재사용 (11~17초 구간 완벽 일치)
      return;
    }
    if (t < 22.0) {
      drawEp2(ctx, t); // 봉인 스위치 + 회사 기억 연출 (17~22초 구간 완벽 일치)
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 10: 고민 — 수십 개 메뉴, 아침마다 어디부터 열어야 하죠? (메인 화면 업무 지도 · 다섯 흐름) ----
  function drawEp10(ctx, t) {
    if (t < 5.0) {
      const tabs = [
        { t: '취약점 콘솔', x: 120, y: 360, rot: -0.07, col: C.coral },
        { t: 'SIEM 로그 창', x: 540, y: 400, rot: 0.08, col: C.gold },
        { t: '방화벽 관리자', x: 160, y: 580, rot: 0.05, col: C.accent },
        { t: '자산 엑셀표', x: 520, y: 630, rot: -0.06, col: C.violet },
        { t: '보고서 폴더', x: 200, y: 820, rot: -0.04, col: C.muted },
        { t: '설정 점검표', x: 540, y: 870, rot: 0.06, col: C.gold },
      ];
      tabs.forEach((tb, i) => {
        const p = easeOutCubic(invLerp(i * 0.25, i * 0.25 + 0.65, t));
        ctx.save(); ctx.globalAlpha = p;
        ctx.translate(tb.x + 190, tb.y + 62); ctx.rotate(tb.rot);
        drawDocMini(ctx, -190, -62, 380, 124, tb.t, '탭·메뉴 분산', tb.col, 1);
        ctx.restore();
      });
      const qp = easeOutBack(invLerp(2.0, 2.7, t));
      if (qp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 700); ctx.scale(qp, qp);
        drawPill(ctx, 0, 0, '아침마다 어디부터 열지?', { fontSize: 32, padX: 36, padY: 16, fill: C.bg, stroke: C.coral, color: C.coral });
        ctx.restore();
      }
      return;
    }
    if (t < 11.0) {
      // 5~11초: 메인 화면 맨 위 「업무 지도」 띠의 다섯 흐름. 왼쪽 메뉴의 묶음이 아니다 — 「메뉴 5단계」라고 쓰지 않는다(2026-12-22).
      const lt = t - 5.0;
      drawPill(ctx, W / 2, 330, '메인 화면 · 업무 지도', { fontSize: 27, padX: 30, padY: 11, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      const menus = [
        { n: '①', name: '자산', sub: '' },
        { n: '②', name: '취약점', sub: '' },
        { n: '③', name: '로그·위협·사고', sub: '' },
        { n: '④', name: '문서·점검·규제', sub: '' },
        { n: '⑤', name: '보고', sub: '' },
      ];
      menus.forEach((m, i) => {
        const p = easeOutCubic(invLerp(i * 0.65, i * 0.65 + 0.75, lt));
        if (p <= 0.01) return;
        const y = 405 + i * 162 + (1 - p) * 24;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 134, 20, C.surface2, C.accentLine, 2.5);
        ctx.fillStyle = C.accent; ctx.font = `900 42px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(m.n, 196, y + 67);
        ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(m.name, 250, y + (m.sub ? 48 : 67));
        ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText(m.sub, 250, y + 92);
        ctx.restore();
      });
      return;
    }
    if (t < 17.0) {
      // 11~17초: 대화창 지시 → 보안 에이전트 8종 분업
      const lt = t - 11.0;
      const p1 = easeOutBack(invLerp(0.1, 0.9, lt));
      ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p1, p1);
      fillCard(ctx, -400, -120, 800, 240, 26, C.surface2, C.accent, 3);
      drawPill(ctx, -250, -68, '대화창 지시', { fontSize: 22, padX: 20, padY: 7, fill: C.accentWeak, stroke: C.accent, color: C.accent });
      ctx.fillStyle = C.fg; ctx.font = `800 34px ${FONT}`; ctx.textAlign = 'left';
      ctx.fillText('“오늘 급한 취약점부터 정리하고', -350, 8);
      ctx.fillText('영향받는 자산까지 대조해 줘.”', -350, 62);
      ctx.restore();

      // 분업 칩 8종
      const roles = ['발견·수집', '위협 대조', '우선순위', '자산·BOM', '설정 진단', '사고·기한', '지식 검색', '보고 초안'];
      roles.forEach((r, i) => {
        const rp = easeOutBack(invLerp(1.0 + i * 0.3, 1.6 + i * 0.3, lt));
        if (rp <= 0.01) return;
        const col = i % 2, row = Math.floor(i / 2);
        const cx = 340 + col * 400, cy = 735 + row * 118;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(rp, rp);
        fillCard(ctx, -175, -42, 350, 84, 18, C.surface, C.accentLine, 2);
        ctx.fillStyle = C.accent; ctx.font = `800 20px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(`0${i + 1}`, -145, 3);
        ctx.fillStyle = C.fg; ctx.font = `700 27px ${FONT}`; ctx.fillText(r, -95, 3);
        ctx.restore();
      });
      return;
    }
    if (t < 22.0) {
      // 17~22초: 메인 화면 · 승인 뒤 실행 · 작업 내역 타임라인
      const lt = t - 17.0;
      const cards = [
        // 2026-12-22: 「대시보드」 줄은 프로 셸 메뉴에 없고 메인 화면이 그 자리다. 차례는 기한 지난 것부터다 — 「우선순위·급한 것 순」으로 넓히지 않는다.
        { k: '메인 화면', v: '지금 할 일을 기한 지난 것부터 정리', col: C.accent },
        { k: '승인 게이트', v: '바꾸는 일은 담당자 승인 뒤에 실행', col: C.emerald },
        { k: '작업 내역 · 기록', v: '실행·승인·차단·변경 한 타임라인 저장', col: C.gold },
      ];
      cards.forEach((c, i) => {
        const p = easeOutCubic(invLerp(i * 0.85, i * 0.85 + 0.8, lt));
        if (p <= 0.01) return;
        const y = 385 + i * 265 + (1 - p) * 28;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, 130, y, 820, 200, 24, C.surface2, c.col, 3);
        drawPill(ctx, 275, y + 60, c.k, { fontSize: 24, padX: 24, padY: 8, fill: 'rgba(255,255,255,0.06)', stroke: c.col, color: c.col });
        ctx.fillStyle = C.fg; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(c.v, 180, y + 136);
        ctx.restore();
      });
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 11: 고민 — 담당자 교체·인수인계 단절 ----
  function drawEp11(ctx, t) {
    if (t < 5.0) {
      const p = easeOutCubic(invLerp(0, 0.8, t));
      ctx.save(); ctx.globalAlpha = p;
      fillCard(ctx, 120, 440, 320, 340, 26, C.surface, C.lineStrong, 2.5);
      drawUserIcon(ctx, 280, 575, 118, C.subtle);
      ctx.fillStyle = C.muted; ctx.font = `800 30px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('전임 담당자', 280, 715);

      fillCard(ctx, 640, 440, 320, 340, 26, C.surface, C.accentLine, 2.5);
      drawUserIcon(ctx, 800, 575, 118, C.accent);
      ctx.fillStyle = C.fg; ctx.font = `800 30px ${FONT}`; ctx.fillText('새 담당자', 800, 715);

      // 끊어진 점선 + X
      ctx.strokeStyle = C.coral; ctx.lineWidth = 5; ctx.setLineDash([12, 12]);
      ctx.beginPath(); ctx.moveTo(445, 610); ctx.lineTo(635, 610); ctx.stroke(); ctx.setLineDash([]);
      const xp = easeOutBack(invLerp(1.2, 2.0, t));
      if (xp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 610); ctx.scale(xp, xp);
        ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C.coral; ctx.lineWidth = 8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-22, -22); ctx.lineTo(22, 22); ctx.moveTo(22, -22); ctx.lineTo(-22, 22); ctx.stroke();
        ctx.restore();
      }
      drawPill(ctx, W / 2, 910, '예외 기준 · 점검 맥락 단절', { fontSize: 28, padX: 32, padY: 13, fill: C.coralWeak, stroke: C.coral, color: C.coral });
      ctx.restore();
      return;
    }
    if (t < 11.0) {
      drawEp7(ctx, t + 6.0); // 11~17초 회사 기억 누적 연출 재활용
      return;
    }
    if (t < 17.0) {
      drawEp3(ctx, t + 6.0); // 17~22초 통합 감사 타임라인 재활용
      return;
    }
    if (t < 22.0) {
      // 17~22초: 새 담당자 대화창 질문 → 우리 회사 근거·기억으로 즉시 이어받기
      const lt = t - 17.0;
      const p1 = easeOutCubic(invLerp(0.1, 0.9, lt));
      const p2 = easeOutCubic(invLerp(1.4, 2.5, lt));

      ctx.save(); ctx.globalAlpha = p1;
      fillCard(ctx, 130, 355, 820, 230, 26, C.surface2, C.accentLine, 2.5);
      drawUserIcon(ctx, 215, 470, 82, C.accent);
      ctx.fillStyle = C.accent; ctx.font = `800 24px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText('새 보안담당자 질문', 290, 422);
      ctx.fillStyle = C.fg; ctx.font = `700 30px ${FONT}`;
      ctx.fillText('“이 서버 취약점은 왜 예외 처리됐고,', 290, 478);
      ctx.fillText('다음 점검 마감은 언제인가요?”', 290, 524);
      ctx.restore();

      if (p2 > 0.01) {
        ctx.save(); ctx.globalAlpha = p2;
        fillCard(ctx, 130, 645, 820, 520, 28, C.surface2, C.emerald, 3);
        drawPill(ctx, 325, 712, 'GIJO ASTER 회사 기억 답변', { fontSize: 24, padX: 24, padY: 9, fill: C.emeraldWeak, stroke: C.emerald, color: C.emerald });
        [
          '✓ 근거 문서: 사내 취약점 예외 처리 지침',
          '✓ 승인 기록: 전임 담당자 검토·승인 이력 확인',
          '✓ 다음 일정: 재확인 및 법정 마감 일정 연결',
        ].forEach((line, i) => {
          const y = 785 + i * 115;
          fillCard(ctx, 180, y, 720, 92, 18, C.surface, C.lineStrong, 2);
          ctx.fillStyle = C.fg; ctx.font = `700 26px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(line, 215, y + 46);
        });
        ctx.restore();
      }
      return;
    }
    drawEndCard(ctx, t);
  }

  // ---- EP 12: 고민 — 보안장비 매뉴얼·패치·점검 ----
  function drawEp12(ctx, t) {
    if (t < 5.0) {
      const devices = [
        { name: '방화벽 (FW)', sub: '매뉴얼 · 룰 점검', x: 130, y: 380, col: C.coral, d: 0.0 },
        { name: '웹 방화벽 (WAF)', sub: '정책 · 예외 관리', x: 560, y: 420, col: C.gold, d: 0.35 },
        { name: 'EDR · 백신', sub: '장애 · 에이전트 추적', x: 130, y: 690, col: C.accent, d: 0.7 },
        { name: '운영 서버군', sub: '보안 패치 · 설정', x: 560, y: 730, col: C.violet, d: 1.05 },
      ];
      devices.forEach((dv) => {
        const p = easeOutCubic(invLerp(dv.d, dv.d + 0.75, t));
        if (p <= 0.01) return;
        ctx.save(); ctx.globalAlpha = p;
        fillCard(ctx, dv.x, dv.y + (1 - p) * 32, 390, 220, 22, C.surface2, dv.col, 2.5);
        ctx.fillStyle = dv.col; ctx.font = `800 32px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText(dv.name, dv.x + 32, dv.y + 84);
        ctx.fillStyle = C.muted; ctx.font = `600 24px ${FONT}`; ctx.fillText(dv.sub, dv.x + 32, dv.y + 142);
        ctx.restore();
      });
      const bp = easeOutBack(invLerp(2.0, 2.8, t));
      if (bp > 0.01) {
        ctx.save(); ctx.translate(W / 2, 1080); ctx.scale(bp, bp);
        drawPill(ctx, 0, 0, '매뉴얼·패치·점검, 사람 손으로 한계', { fontSize: 27, padX: 30, padY: 12, fill: C.coralWeak, stroke: C.coral, color: C.coral });
        ctx.restore();
      }
      return;
    }
    if (t < 11.0) {
      drawEp7(ctx, t); // 5~11초 사내 지식 창고 + 문서 근거 인용 연출 재활용
      return;
    }
    if (t < 17.0) {
      drawEp6(ctx, t - 6.0); // 5~11초 KISA·CIS 읽기 전용 진단 연출 재활용
      return;
    }
    if (t < 22.0) {
      drawEp1(ctx, t); // 17~22초 발견→우선순위→조치(사람 승인)→검증→보고 5단계 연결
      return;
    }
    drawEndCard(ctx, t);
  }

  function drawAsterThumbnail(ctx, ep) {
    drawBackground(ctx, 1.5, ['aster-1', 'aster-6', 'aster-9', 'aster-10', 'aster-12'].includes(ep.id) ? C.coral : C.accent);
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H * 0.45, 540);
    g.addColorStop(0, 'rgba(53,214,255,0.22)');
    g.addColorStop(1, 'rgba(7,11,18,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    drawPill(ctx, W / 2, 360, 'GIJO ASTER · 우리 회사에서 시범 운영 중', { fontSize: 32, padX: 38, padY: 14, fill: C.accentWeak, stroke: C.accent, color: C.accent });
    ctx.fillStyle = C.fg; ctx.font = `900 108px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ep.thumbBig, W / 2, 760);
    roundRect(ctx, W / 2 - 220, 860, 440, 12, 6); ctx.fillStyle = C.accent; ctx.fill();
    fillCard(ctx, 100, 940, 880, 130, 26, 'rgba(12,17,26,0.9)', C.accentLine, 3);
    ctx.fillStyle = C.accent; ctx.font = `800 42px ${FONT}`; ctx.fillText(ep.thumbSmall, W / 2, 1008);
    ctx.fillStyle = C.muted; ctx.font = `700 34px ${FONT}`; ctx.fillText('자율 보안 운영 시스템', W / 2, 1320);
    ctx.fillStyle = C.subtle; ctx.font = `600 28px ${FONT}`; ctx.fillText('gijo.co.kr/aster · 도입·파일럿 문의', W / 2, 1384);
  }

  function renderAster(ctx, ep, t, opts = {}) {
    if (opts.thumb) {
      drawAsterThumbnail(ctx, ep);
      return;
    }
    const isIntroWarn = t < 4.5 && ['aster-1', 'aster-2', 'aster-3', 'aster-4', 'aster-6', 'aster-7', 'aster-9', 'aster-10', 'aster-11', 'aster-12'].includes(ep.id);
    drawBackground(ctx, t, isIntroWarn ? C.coral : C.accent);
    drawTopBar(ctx, t);
    switch (ep.id) {
      case 'aster-1': drawEp1(ctx, t); break;
      case 'aster-2': drawEp2(ctx, t); break;
      case 'aster-3': drawEp3(ctx, t); break;
      case 'aster-4': drawEp4(ctx, t); break;
      case 'aster-5': drawEp5(ctx, t); break;
      case 'aster-6': drawEp6(ctx, t); break;
      case 'aster-7': drawEp7(ctx, t); break;
      case 'aster-8': drawEp8(ctx, t); break;
      case 'aster-9': drawEp9(ctx, t); break;
      case 'aster-10': drawEp10(ctx, t); break;
      case 'aster-11': drawEp11(ctx, t); break;
      case 'aster-12': drawEp12(ctx, t); break;
      default: drawEp1(ctx, t);
    }
    drawSubtitleAndProgress(ctx, ep, t);
  }

  window.SHORTS_GFX = {
    W, H, C, FONT, clamp, lerp, invLerp, easeOutCubic, easeInOutCubic, easeOutBack,
    roundRect, fillCard, drawPill, drawPillRight, drawBackground, drawSafeZoneOverlay,
  };
  window.renderAsterShort = renderAster;
})();
