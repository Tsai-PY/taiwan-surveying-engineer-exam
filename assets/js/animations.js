// Original Surveying Engineer Canvas Animations (Homepage Hero + 6 Subject Overview Players)
(function (global) {
  const reducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(300, Math.round((canvas.clientWidth || logicalW) * dpr));
    const h = Math.round(w * (logicalH / logicalW));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(w / logicalW, 0, 0, h / logicalH, 0, 0);
    return ctx;
  }

  function drawPaperGrid(ctx, W, H) {
    ctx.fillStyle = '#f4efe3';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(26, 42, 68, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 40; y < H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  // =========================================================================
  // 1. Homepage Hero Interactive Animation: 全站儀 + GNSS + 地形剖面
  // =========================================================================
  function mountHeroCanvas(canvas, sliderEl, outputEl, readoutEl, toggleBtn) {
    const W = 800, H = 480;
    let dist = Number(sliderEl.value) || 260; // 50..600 m
    let playing = !reducedMotion();
    let userMoved = false;
    let rafId = 0;
    let lastTs = 0;
    let t = 0;

    // Terrain elevation function h(d) in meters (d in 0..650m)
    const terrainY = (d) =>
      28 + 34 * Math.sin((d / 650) * Math.PI * 1.15 - 0.25) + 12 * Math.cos(d / 95);
    const toPxX = (d) => 95 + (d / 620) * 650;
    const toPxY = (elev) => 395 - elev * 2.55;

    function updateReadout() {
      const hA = terrainY(0) + 1.55; // instrument height 1.55 m
      const hB = terrainY(dist) + 1.55; // prism height 1.55 m
      const dH = hB - hA;
      const slope = Math.hypot(dist, dH);
      const vAngle = (Math.atan2(dH, dist) * 180) / Math.PI;
      // Curvature & refraction Ccr = (1-k)/(2R) * D^2, R=6371000, k=0.14
      const ccrMm = ((1 - 0.14) / (2 * 6371000)) * dist * dist * 1000;
      outputEl.textContent = `${Math.round(dist)} m`;
      readoutEl.textContent =
        `水平距 D = ${dist.toFixed(1)} m ｜ 斜距 S = ${slope.toFixed(2)} m ｜ 豎直角 α = ${vAngle >= 0 ? '+' : ''}${vAngle.toFixed(2)}° ｜ 高差 ΔH = ${dH >= 0 ? '+' : ''}${dH.toFixed(2)} m ｜ 兩差改正 Ccr = +${ccrMm.toFixed(1)} mm`;
    }

    function draw(nowSec) {
      const ctx = setupHiDPI(canvas, W, H);
      drawPaperGrid(ctx, W, H);

      // Sky soft wash
      const sky = ctx.createLinearGradient(0, 0, 0, 260);
      sky.addColorStop(0, 'rgba(143, 208, 250, 0.25)');
      sky.addColorStop(1, 'rgba(244, 239, 227, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 260);

      // Orbiting GNSS satellites
      const sats = [
        { x: 210 + Math.sin(nowSec * 0.5) * 35, y: 56 + Math.cos(nowSec * 0.4) * 8, id: 'G07' },
        { x: 460 + Math.cos(nowSec * 0.45) * 40, y: 44 + Math.sin(nowSec * 0.5) * 7, id: 'G14' },
        { x: 675 + Math.sin(nowSec * 0.35 + 1) * 30, y: 68 + Math.cos(nowSec * 0.4) * 8, id: 'E21' }
      ];

      const xA = toPxX(0), yA_ground = toPxY(terrainY(0));
      const yA_inst = toPxY(terrainY(0) + 1.55) - 22;
      const xB = toPxX(dist), yB_ground = toPxY(terrainY(dist));
      const yB_prism = toPxY(terrainY(dist) + 1.55) - 22;

      // GNSS signal dashed rays to station A & prism B
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.2;
      sats.forEach((s) => {
        ctx.strokeStyle = 'rgba(23, 103, 159, 0.28)';
        ctx.beginPath(); ctx.moveTo(s.x, s.y + 8); ctx.lineTo(xA, yA_inst - 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x, s.y + 8); ctx.lineTo(xB, yB_prism - 12); ctx.stroke();

        // Draw satellite icon
        ctx.setLineDash([]);
        ctx.fillStyle = '#17679f';
        ctx.fillRect(s.x - 16, s.y - 3, 11, 6);
        ctx.fillRect(s.x + 5, s.y - 3, 11, 6);
        ctx.fillStyle = '#10151f';
        ctx.fillRect(s.x - 4, s.y - 5, 8, 10);
        ctx.font = 'bold 11px system-ui';
        ctx.fillText(s.id, s.x - 10, s.y - 10);
        ctx.setLineDash([5, 6]);
      });
      ctx.restore();

      // Terrain cross-section polygon
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let d = -80; d <= 680; d += 10) {
        ctx.lineTo(toPxX(d), toPxY(terrainY(Math.max(0, Math.min(620, d)))));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 220, 0, H);
      grad.addColorStop(0, '#c8d6c1');
      grad.addColorStop(1, '#98ad91');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#2d4739';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Elevation datum line (TWVD2001)
      ctx.save();
      ctx.strokeStyle = '#3c7fa3';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 5]);
      ctx.beginPath(); ctx.moveTo(24, 430); ctx.lineTo(W - 24, 430); ctx.stroke();
      ctx.fillStyle = '#1d4f6e';
      ctx.font = 'bold 12px system-ui';
      ctx.fillText('TWVD2001 高程基準面（基隆平均海水面 H = 0 m）', 32, 448);
      ctx.restore();

      // Horizontal reference line from instrument A
      ctx.save();
      ctx.strokeStyle = 'rgba(16, 21, 31, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(xA, yA_inst); ctx.lineTo(xB, yA_inst); ctx.stroke();
      // Vertical ΔH line
      ctx.strokeStyle = '#b45309';
      ctx.beginPath(); ctx.moveTo(xB, yA_inst); ctx.lineTo(xB, yB_prism); ctx.stroke();
      ctx.restore();

      // EDM Laser beam (animated pulse)
      ctx.save();
      ctx.strokeStyle = '#d92d20';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(xA, yA_inst); ctx.lineTo(xB, yB_prism); ctx.stroke();
      const pulse = (nowSec * 0.9) % 1;
      const px = xA + (xB - xA) * pulse;
      const py = yA_inst + (yB_prism - yA_inst) * pulse;
      ctx.fillStyle = '#d92d20';
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Draw Total Station tripod at A
      ctx.strokeStyle = '#10151f';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xA, yA_inst + 6); ctx.lineTo(xA - 12, yA_ground);
      ctx.moveTo(xA, yA_inst + 6); ctx.lineTo(xA + 12, yA_ground);
      ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(xA - 8, yA_inst - 8, 16, 14);
      ctx.strokeRect(xA - 8, yA_inst - 8, 16, 14);
      ctx.fillStyle = '#10151f';
      ctx.font = 'bold 12px system-ui';
      ctx.fillText('測站 A（全站儀）', xA - 28, yA_ground + 18);

      // Draw Prism pole at B
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(xB, yB_prism); ctx.lineTo(xB, yB_ground); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#10151f';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(xB, yB_prism, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#10151f';
      ctx.font = 'bold 12px system-ui';
      ctx.fillText('稜鏡點 B（拖動可測）', Math.min(xB - 40, W - 145), yB_ground + 18);

      // Labels for S, D, ΔH
      ctx.fillStyle = '#991b1b';
      ctx.font = 'bold 13px system-ui';
      ctx.fillText(`斜距 S`, (xA + xB) / 2 - 20, (yA_inst + yB_prism) / 2 - 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillText(`水平距 D = ${Math.round(dist)} m`, (xA + xB) / 2 - 48, yA_inst + 18);
      ctx.fillStyle = '#b45309';
      ctx.fillText(`ΔH`, xB + 8, (yA_inst + yB_prism) / 2 + 4);
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        t += dt;
        if (!userMoved) {
          dist = 310 + 210 * Math.sin(t * 0.42);
          sliderEl.value = String(Math.round(dist));
        }
      }
      updateReadout();
      draw(t);
      rafId = requestAnimationFrame(tick);
    }

    // Pointer interaction on canvas
    let dragging = false;
    const setDistFromPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * W;
      const d = ((x - 95) / 650) * 620;
      dist = Math.max(50, Math.min(600, d));
      userMoved = true;
      sliderEl.value = String(Math.round(dist));
      updateReadout();
      if (!playing) draw(t);
    };

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      setDistFromPointer(e);
    });
    canvas.addEventListener('pointermove', (e) => { if (dragging) setDistFromPointer(e); });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    sliderEl.addEventListener('input', () => {
      dist = Number(sliderEl.value);
      userMoved = true;
      updateReadout();
      if (!playing) draw(t);
    });

    toggleBtn.addEventListener('click', () => {
      playing = !playing;
      toggleBtn.textContent = playing ? '暫停動畫' : '播放動畫';
      toggleBtn.setAttribute('aria-pressed', String(playing));
    });
    toggleBtn.textContent = playing ? '暫停動畫' : '播放動畫';

    updateReadout();
    draw(0);
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }

  // =========================================================================
  // 2. Six Subject Overview Segmented Animations
  // =========================================================================
  function drawSubjectScene(ctx, code, segIdx, localT, W, H) {
    drawPaperGrid(ctx, W, H);
    const ink = '#10151f';
    const blue = '#17679f';
    const gold = '#d97706';
    const green = '#15803d';
    const red = '#dc2626';

    if (code === 'PLN') {
      // Plane Surveying: Traverse + Leveling + Contour + Curve
      ctx.strokeStyle = '#2d4739';
      ctx.lineWidth = 2;
      // Contour rings
      for (let r = 1; r <= 4; r++) {
        ctx.strokeStyle = segIdx === 2 ? 'rgba(21,128,61,0.7)' : 'rgba(45,71,57,0.22)';
        ctx.beginPath();
        ctx.ellipse(540, 220, 48 * r, 28 * r, -0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Control traverse polygon
      const pts = [[120, 350], [260, 140], [520, 160], [660, 340], [380, 390]];
      ctx.strokeStyle = segIdx <= 1 ? blue : '#475569';
      ctx.lineWidth = segIdx <= 1 ? 3.2 : 1.8;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      // Animated moving survey beam along active leg
      const leg = segIdx % pts.length;
      const p1 = pts[leg], p2 = pts[(leg + 1) % pts.length];
      const mx = p1[0] + (p2[0] - p1[0]) * localT;
      const my = p1[1] + (p2[1] - p1[1]) * localT;
      ctx.strokeStyle = red;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(mx, my); ctx.stroke();
      // Road circular curve highlight on seg 4-5
      ctx.strokeStyle = segIdx >= 4 ? gold : 'rgba(217,119,6,0.3)';
      ctx.lineWidth = segIdx >= 4 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(140, 310);
      ctx.quadraticCurveTo(390, 90, 680, 280);
      ctx.stroke();
      pts.forEach(([x, y], i) => {
        ctx.fillStyle = '#ffd166'; ctx.strokeStyle = ink; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = 'bold 13px system-ui';
        ctx.fillText(`P${i + 1}`, x - 8, y - 14);
      });
    } else if (code === 'ADJ') {
      // Adjustment: Bell curve + Error Ellipse + Least Squares Residuals
      // Normal distribution curve (left)
      ctx.strokeStyle = segIdx === 0 ? blue : 'rgba(23,103,159,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 60; x <= 340; x += 4) {
        const z = (x - 200) / 42;
        const y = 340 - 190 * Math.exp(-0.5 * z * z);
        x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Error ellipse (right)
      const cx = 560, cy = 230;
      const rot = 0.45 + (segIdx === 1 ? localT * 0.4 : 0);
      const scale = segIdx === 4 ? 1.15 : 1.0 - localT * 0.15;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(23, 103, 159, 0.16)';
      ctx.strokeStyle = blue;
      ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 120 * scale, 62 * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Semi-major / minor axes
      ctx.strokeStyle = red; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-120 * scale, 0); ctx.lineTo(120 * scale, 0); ctx.stroke();
      ctx.strokeStyle = green;
      ctx.beginPath(); ctx.moveTo(0, -62 * scale); ctx.lineTo(0, 62 * scale); ctx.stroke();
      ctx.restore();
      // Outlier dot for seg 3 (Data Snooping)
      if (segIdx === 3) {
        ctx.fillStyle = red;
        ctx.beginPath(); ctx.arc(690, 120, 8 + Math.sin(localT * 12) * 2, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 13px system-ui';
        ctx.fillText('粗差偵測 |w| > 3.29', 560, 100);
      }
      ctx.fillStyle = ink; ctx.font = 'bold 14px system-ui';
      ctx.fillText('常態誤差分布 N(0, σ²)', 125, 375);
      ctx.fillText('標準誤差橢圓 (Qxx)', 490, 375);
    } else if (code === 'GEO') {
      // Geodesy: Ellipsoid vs Geoid vs Topography + H = h - N + GNSS
      ctx.strokeStyle = blue; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(400, 740, 470, Math.PI * 1.28, Math.PI * 1.72); ctx.stroke(); // Reference Ellipsoid
      // Geoid undulation wavy curve
      ctx.strokeStyle = green; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 80; x <= 720; x += 8) {
        const dx = (x - 400) / 470;
        const ellY = 740 - Math.sqrt(Math.max(1, 470 * 470 - (x - 400) * (x - 400)));
        const geoidY = ellY - 22 - 14 * Math.sin(dx * 9 + localT * 2);
        x === 80 ? ctx.moveTo(x, geoidY) : ctx.lineTo(x, geoidY);
      }
      ctx.stroke();
      // Topography
      ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = 80; x <= 720; x += 8) {
        const ellY = 740 - Math.sqrt(Math.max(1, 470 * 470 - (x - 400) * (x - 400)));
        const topoY = ellY - 78 - 34 * Math.sin((x - 160) / 80) * Math.cos(x / 170);
        x === 80 ? ctx.moveTo(x, topoY) : ctx.lineTo(x, topoY);
      }
      ctx.stroke();
      // Vertical callout H, N, h at x = 400
      const x0 = 400, yEll = 270, yGeo = 246, yTop = 178;
      ctx.strokeStyle = red; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x0, yTop); ctx.lineTo(x0, yEll); ctx.stroke();
      ctx.fillStyle = ink; ctx.font = 'bold 14px system-ui';
      ctx.fillText('地表地形', 110, 180);
      ctx.fillStyle = green; ctx.fillText('大地水準面 (Geoid)', 110, 232);
      ctx.fillStyle = blue; ctx.fillText('旋轉橢球面 (GRS80)', 110, 295);
      ctx.fillStyle = red; ctx.fillText('H = h − N', x0 + 14, 215);
    } else if (code === 'PHO') {
      // Photogrammetry: Dual camera exposure stations + Epipolar rays + 3D ground point
      const cam1 = [240, 100], cam2 = [540, 100];
      const groundP = [390 + Math.sin(localT * Math.PI * 2) * 55, 360];
      // Flight line
      ctx.strokeStyle = '#64748b'; ctx.setLineDash([7, 5]); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(80, 100); ctx.lineTo(720, 100); ctx.stroke();
      ctx.setLineDash([]);
      // Image planes
      [cam1, cam2].forEach(([cx, cy], idx) => {
        ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - 22, cy - 12, 44, 24);
        ctx.strokeStyle = gold; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 56, cy + 52); ctx.lineTo(cx + 56, cy + 52); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = 'bold 13px system-ui';
        ctx.fillText(`攝站 O${idx + 1}`, cx - 22, cy - 20);
      });
      // Rays to groundP
      ctx.strokeStyle = blue; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cam1[0], cam1[1]); ctx.lineTo(groundP[0], groundP[1]); ctx.stroke();
      ctx.strokeStyle = green;
      ctx.beginPath(); ctx.moveTo(cam2[0], cam2[1]); ctx.lineTo(groundP[0], groundP[1]); ctx.stroke();
      // Ground profile
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(70, 390); ctx.quadraticCurveTo(400, 325, 730, 390); ctx.stroke();
      ctx.fillStyle = red;
      ctx.beginPath(); ctx.arc(groundP[0], groundP[1], 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ink; ctx.font = 'bold 13px system-ui';
      ctx.fillText('地面物點 P(X, Y, Z) — 共線條件交會', groundP[0] - 95, groundP[1] + 24);
    } else if (code === 'GIS') {
      // GIS: Stacked Vector / Raster / Network / DEM Layers
      const layers = [
        { name: '地籍向量圖層 (Vector)', color: 'rgba(23,103,159,0.22)', stroke: blue },
        { name: '路網與環域分析 (Buffer)', color: 'rgba(217,119,6,0.22)', stroke: gold },
        { name: '數值高程網格 (Raster DEM)', color: 'rgba(21,128,61,0.22)', stroke: green },
        { name: '3D 建物與空間資料庫', color: 'rgba(147,51,234,0.20)', stroke: '#7e22ce' }
      ];
      layers.forEach((ly, idx) => {
        const yBase = 115 + idx * 72 + (segIdx === idx ? -8 * Math.sin(localT * Math.PI) : 0);
        ctx.save();
        ctx.fillStyle = ly.color;
        ctx.strokeStyle = ly.stroke;
        ctx.lineWidth = segIdx === idx ? 3.2 : 1.8;
        ctx.beginPath();
        ctx.moveTo(190, yBase); ctx.lineTo(540, yBase - 24);
        ctx.lineTo(630, yBase + 38); ctx.lineTo(280, yBase + 62);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ink; ctx.font = 'bold 13px system-ui';
        ctx.fillText(ly.name, 46, yBase + 28);
        ctx.restore();
      });
    } else if (code === 'CAR') {
      // Cartography: Sphere-to-Cylinder TM2 Projection + Tissot Indicatrices
      // Left: Earth graticule
      ctx.strokeStyle = blue; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(200, 235, 115, 0, Math.PI * 2); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.ellipse(200, 235, 115 * Math.cos(i * 0.42), 115, 0, 0, Math.PI * 2); ctx.stroke();
      }
      // Arrow
      ctx.fillStyle = gold; ctx.font = 'bold 26px system-ui'; ctx.fillText('→', 345, 245);
      // Right: Projected TM2 map with Tissot ellipses
      ctx.strokeStyle = ink; ctx.lineWidth = 2;
      ctx.strokeRect(410, 105, 320, 260);
      for (let gx = 450; gx < 730; gx += 60) {
        ctx.strokeStyle = 'rgba(23,103,159,0.35)';
        ctx.beginPath(); ctx.moveTo(gx, 105); ctx.lineTo(gx, 365); ctx.stroke();
      }
      for (let gy = 145; gy < 365; gy += 55) {
        ctx.beginPath(); ctx.moveTo(410, gy); ctx.lineTo(730, gy); ctx.stroke();
      }
      // Tissot ellipses growing away from central meridian 121°E
      const cmX = 570;
      ctx.strokeStyle = red; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cmX, 105); ctx.lineTo(cmX, 365); ctx.stroke();
      [-100, 0, 100].forEach((dx) => {
        const k = 1 + (dx * dx) / 38000;
        ctx.fillStyle = 'rgba(217,119,6,0.28)';
        ctx.strokeStyle = gold;
        ctx.beginPath();
        ctx.arc(cmX + dx, 235, 18 * k + Math.sin(localT * 4) * 1.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = ink; ctx.font = 'bold 13px system-ui';
      ctx.fillText('地球橢球面', 162, 382);
      ctx.fillText('TM2 橫麥卡托投影（中央經線 121°E，k₀=0.9999）', 415, 388);
    }

    // Segment title overlay pill
    ctx.fillStyle = 'rgba(16, 21, 31, 0.86)';
    ctx.fillRect(18, 16, 290, 34);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px system-ui';
    ctx.fillText(`階段 ${segIdx + 1} 動態圖解示意（非實測成果）`, 30, 38);
  }

  function mountSubjectAnimation(container, animData, onSegmentChange) {
    const canvas = container.querySelector('canvas');
    const slider = container.querySelector('.anim-scrub');
    const timeOut = container.querySelector('.anim-time');
    const playBtn = container.querySelector('.anim-play');
    const segBtns = Array.from(container.querySelectorAll('.seg-btn'));
    const W = 800, H = 450;

    let elapsed = 0;
    let playing = !reducedMotion();
    let rafId = 0;
    let lastTs = 0;
    let activeIdx = 0;

    function getSegIdx(sec) {
      const idx = animData.segments.findIndex((s) => sec >= s.start && sec < s.end);
      return idx >= 0 ? idx : animData.segments.length - 1;
    }

    function syncUI() {
      const idx = getSegIdx(elapsed);
      if (idx !== activeIdx) {
        activeIdx = idx;
        segBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
        if (onSegmentChange) onSegmentChange(animData.segments[idx], idx);
      }
      slider.value = String(elapsed.toFixed(1));
      timeOut.textContent = `${Math.floor(elapsed)}s / ${animData.duration}s`;
    }

    function render() {
      const ctx = setupHiDPI(canvas, W, H);
      const seg = animData.segments[activeIdx] || animData.segments[0];
      const localT = Math.max(0, Math.min(1, (elapsed - seg.start) / Math.max(1, seg.end - seg.start)));
      drawSubjectScene(ctx, animData.subject, activeIdx, localT, W, H);
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing) {
        elapsed = (elapsed + dt) % animData.duration;
        syncUI();
      }
      render();
      rafId = requestAnimationFrame(tick);
    }

    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? '暫停' : '播放';
    });
    playBtn.textContent = playing ? '暫停' : '播放';

    slider.addEventListener('input', () => {
      elapsed = Number(slider.value);
      syncUI();
      render();
    });

    segBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        elapsed = animData.segments[i].start + 0.1;
        syncUI();
        render();
      });
    });

    segBtns.forEach((b, i) => b.classList.toggle('active', i === 0));
    syncUI();
    render();
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }

  // Original SVG thumbnails for the 6 subject cards on Homepage
  function subjectThumbSvg(code, accent) {
    const shapes = {
      PLN: `<path d="M24 128 Q110 48 190 96 T300 72" fill="none" stroke="${accent}" stroke-width="3"/><polygon points="58,120 135,54 240,66 268,125" fill="rgba(255,209,102,0.12)" stroke="#8fd0fa" stroke-width="2"/><circle cx="58" cy="120" r="5" fill="${accent}"/><circle cx="135" cy="54" r="5" fill="${accent}"/><circle cx="240" cy="66" r="5" fill="${accent}"/>`,
      ADJ: `<path d="M26 132 Q95 130 120 44 Q145 130 214 132" fill="rgba(125,211,252,0.15)" stroke="${accent}" stroke-width="3"/><ellipse cx="235" cy="86" rx="52" ry="28" transform="rotate(-22 235 86)" fill="rgba(255,209,102,0.14)" stroke="#ffd166" stroke-width="2.5"/><line x1="186" y1="106" x2="284" y2="66" stroke="#f87171" stroke-width="2"/>`,
      GEO: `<path d="M24 128 Q160 72 296 128" fill="none" stroke="${accent}" stroke-width="3"/><path d="M24 114 Q95 82 160 98 T296 110" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="160" y1="50" x2="160" y2="108" stroke="#ffd166" stroke-width="2.5"/><circle cx="160" cy="40" r="7" fill="#ffd166"/>`,
      PHO: `<rect x="78" y="28" width="28" height="14" rx="3" fill="${accent}"/><rect x="214" y="28" width="28" height="14" rx="3" fill="${accent}"/><line x1="92" y1="42" x2="164" y2="128" stroke="#8fd0fa" stroke-width="2"/><line x1="228" y1="42" x2="164" y2="128" stroke="#ffd166" stroke-width="2"/><circle cx="164" cy="128" r="6" fill="#f87171"/>`,
      GIS: `<polygon points="72,54 220,38 256,64 108,80" fill="rgba(244,114,182,0.22)" stroke="${accent}" stroke-width="2"/><polygon points="72,88 220,72 256,98 108,114" fill="rgba(125,211,252,0.2)" stroke="#7dd3fc" stroke-width="2"/><polygon points="72,122 220,106 256,132 108,148" fill="rgba(52,211,153,0.2)" stroke="#34d399" stroke-width="2"/>`,
      CAR: `<circle cx="92" cy="88" r="46" fill="none" stroke="#8fd0fa" stroke-width="2"/><ellipse cx="92" cy="88" rx="22" ry="46" fill="none" stroke="#8fd0fa" stroke-width="1.5"/><rect x="174" y="42" width="120" height="92" fill="rgba(251,146,60,0.12)" stroke="${accent}" stroke-width="2"/><line x1="234" y1="42" x2="234" y2="134" stroke="#f87171" stroke-width="2"/><circle cx="234" cy="88" r="10" fill="rgba(255,209,102,0.35)" stroke="#ffd166" stroke-width="2"/>`
    };
    return `<svg viewBox="0 0 320 168" role="img" aria-hidden="true">${shapes[code] || ''}</svg>`;
  }

  global.SurveyorAnimations = {
    mountHeroCanvas,
    mountSubjectAnimation,
    subjectThumbSvg
  };
})(window);
