// Original Surveying Engineer Interactive Animations
// - Homepage Hero: Interactive Total Station + GNSS + Terrain Cross-Section Canvas
// - 6 Subject Overview Players: Step-by-step Interactive SVG Diagrams + Live Parameter Controls + KaTeX Sync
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
  // 1. Homepage Hero Interactive Canvas (Unchanged core experience)
  // =========================================================================
  function mountHeroCanvas(canvas, sliderEl, outputEl, readoutEl, toggleBtn) {
    const W = 800, H = 480;
    let dist = Number(sliderEl.value) || 260;
    let playing = !reducedMotion();
    let userMoved = false;
    let rafId = 0;
    let lastTs = 0;
    let t = 0;

    const terrainY = (d) =>
      28 + 34 * Math.sin((d / 650) * Math.PI * 1.15 - 0.25) + 12 * Math.cos(d / 95);
    const toPxX = (d) => 95 + (d / 620) * 650;
    const toPxY = (elev) => 395 - elev * 2.55;

    function updateReadout() {
      const hA = terrainY(0) + 1.55;
      const hB = terrainY(dist) + 1.55;
      const dH = hB - hA;
      const slope = Math.hypot(dist, dH);
      const vAngle = (Math.atan2(dH, dist) * 180) / Math.PI;
      const ccrMm = ((1 - 0.14) / (2 * 6371000)) * dist * dist * 1000;
      outputEl.textContent = `${Math.round(dist)} m`;
      readoutEl.textContent =
        `水平距 D = ${dist.toFixed(1)} m ｜ 斜距 S = ${slope.toFixed(2)} m ｜ 豎直角 α = ${vAngle >= 0 ? '+' : ''}${vAngle.toFixed(2)}° ｜ 高差 ΔH = ${dH >= 0 ? '+' : ''}${dH.toFixed(2)} m ｜ 兩差改正 Ccr = +${ccrMm.toFixed(1)} mm`;
    }

    function draw(nowSec) {
      const ctx = setupHiDPI(canvas, W, H);
      drawPaperGrid(ctx, W, H);

      const sky = ctx.createLinearGradient(0, 0, 0, 260);
      sky.addColorStop(0, 'rgba(143, 208, 250, 0.25)');
      sky.addColorStop(1, 'rgba(244, 239, 227, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 260);

      const sats = [
        { x: 210 + Math.sin(nowSec * 0.5) * 35, y: 56 + Math.cos(nowSec * 0.4) * 8, id: 'G07' },
        { x: 460 + Math.cos(nowSec * 0.45) * 40, y: 44 + Math.sin(nowSec * 0.5) * 7, id: 'G14' },
        { x: 675 + Math.sin(nowSec * 0.35 + 1) * 30, y: 68 + Math.cos(nowSec * 0.4) * 8, id: 'E21' }
      ];

      const xA = toPxX(0), yA_ground = toPxY(terrainY(0));
      const yA_inst = toPxY(terrainY(0) + 1.55) - 22;
      const xB = toPxX(dist), yB_ground = toPxY(terrainY(dist));
      const yB_prism = toPxY(terrainY(dist) + 1.55) - 22;

      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.2;
      sats.forEach((s) => {
        ctx.strokeStyle = 'rgba(23, 103, 159, 0.28)';
        ctx.beginPath(); ctx.moveTo(s.x, s.y + 8); ctx.lineTo(xA, yA_inst - 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s.x, s.y + 8); ctx.lineTo(xB, yB_prism - 12); ctx.stroke();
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

      ctx.save();
      ctx.strokeStyle = '#3c7fa3';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 5]);
      ctx.beginPath(); ctx.moveTo(24, 430); ctx.lineTo(W - 24, 430); ctx.stroke();
      ctx.fillStyle = '#1d4f6e';
      ctx.font = 'bold 12px system-ui';
      ctx.fillText('TWVD2001 高程基準面（基隆平均海水面 H = 0 m）', 32, 448);
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(16, 21, 31, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(xA, yA_inst); ctx.lineTo(xB, yA_inst); ctx.stroke();
      ctx.strokeStyle = '#b45309';
      ctx.beginPath(); ctx.moveTo(xB, yA_inst); ctx.lineTo(xB, yB_prism); ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = '#d92d20';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(xA, yA_inst); ctx.lineTo(xB, yB_prism); ctx.stroke();
      const pulse = (nowSec * 0.9) % 1;
      ctx.fillStyle = '#d92d20';
      ctx.beginPath();
      ctx.arc(xA + (xB - xA) * pulse, yA_inst + (yB_prism - yA_inst) * pulse, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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

      ctx.fillStyle = '#991b1b';
      ctx.font = 'bold 13px system-ui';
      ctx.fillText('斜距 S', (xA + xB) / 2 - 20, (yA_inst + yB_prism) / 2 - 10);
      ctx.fillStyle = '#1e293b';
      ctx.fillText(`水平距 D = ${Math.round(dist)} m`, (xA + xB) / 2 - 48, yA_inst + 18);
      ctx.fillStyle = '#b45309';
      ctx.fillText('ΔH', xB + 8, (yA_inst + yB_prism) / 2 + 4);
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
  // 2. Step-by-Step Interactive SVG Engines for ALL 6 Subjects
  // =========================================================================
  const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥'];

  function svgBadge(x, y, idx, active) {
    const fill = active ? '#ffd166' : '#1e293b';
    const stroke = active ? '#b45309' : '#64748b';
    const textCol = active ? '#0f1520' : '#f3efe6';
    return `<g class="step-badge ${active ? 'is-active' : ''}">
      <circle cx="${x}" cy="${y}" r="${active ? 13 : 11}" fill="${fill}" stroke="${stroke}" stroke-width="${active ? 2.4 : 1.5}"/>
      <text x="${x}" y="${y + 4.5}" text-anchor="middle" fill="${textCol}" font-size="12" font-weight="800">${idx + 1}</text>
    </g>`;
  }

  function svgDefs() {
    return `<defs>
      <pattern id="paper-grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(26,42,68,0.08)" stroke-width="1"/>
      </pattern>
      <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/>
      </marker>
      <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/>
      </marker>
      <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#15803d"/>
      </marker>
      <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/>
      </marker>
      <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/>
      </marker>
    </defs>
    <rect width="800" height="460" fill="#f4efe3"/>
    <rect width="800" height="460" fill="url(#paper-grid)"/>`;
  }

  function stepOpacity(stepNum, activeIdx) {
    if (stepNum > activeIdx) return 0.1;
    if (stepNum === activeIdx) return 1.0;
    return 0.78;
  }

  // ---------- Subject 1: PLN 平面測量學 — 六步驟各一支獨立 15 秒互動動畫 ----------
  const PLN_PARCELS = {
    A: {
      name: '宗地 A（商業區）',
      pts: [[75, 130], [215, 118], [225, 222], [82, 234]],
      coords: [
        { id: 'P1', E: 250100.00, N: 2770220.00 },
        { id: 'P2', E: 250135.00, N: 2770223.00 },
        { id: 'P3', E: 250137.50, N: 2770197.00 },
        { id: 'P4', E: 250101.80, N: 2770194.00 }
      ]
    },
    B: {
      name: '宗地 B（住宅區）',
      pts: [[215, 118], [358, 132], [350, 236], [225, 222]],
      coords: [
        { id: 'P2', E: 250135.00, N: 2770223.00 },
        { id: 'P5', E: 250170.80, N: 2770219.50 },
        { id: 'P6', E: 250168.80, N: 2770193.50 },
        { id: 'P3', E: 250137.50, N: 2770197.00 }
      ]
    },
    C: {
      name: '宗地 C（公園預定地）',
      pts: [[82, 234], [225, 222], [350, 236], [336, 338], [96, 344]],
      coords: [
        { id: 'P4', E: 250101.80, N: 2770194.00 },
        { id: 'P3', E: 250137.50, N: 2770197.00 },
        { id: 'P6', E: 250168.80, N: 2770193.50 },
        { id: 'P7', E: 250165.30, N: 2770168.00 },
        { id: 'P8', E: 250105.30, N: 2770166.50 }
      ]
    }
  };

  function shoelaceArea(coords) {
    let sum = 0;
    for (let i = 0; i < coords.length; i++) {
      const j = (i + 1) % coords.length;
      sum += coords[i].E * coords[j].N - coords[j].E * coords[i].N;
    }
    return Math.abs(sum) / 2;
  }

  // Step 1 (PLN-01): 控制點分級金字塔 + 水準儀 i 角兩樁法檢校
  function renderPLN_Step1(localT, state) {
    const iSec = state.iAngle; // 0..60 arcsec
    const dDiff = 50; // m (偏心視距差 D遠 - D近 = 50 m)
    const errMm = dDiff * (iSec / 206265) * 1000;
    const isOver = iSec > 20; // >20" 需檢校
    const statusCol = isOver ? '#dc2626' : '#15803d';

    // Progressive phases within 15s (0..1)
    const pyrLevel = Math.min(4, Math.ceil(localT * 4.5));
    const tiltPx = Math.min(28, (iSec / 60) * 28);
    const bubbleOffset = Math.min(22, (iSec / 60) * 22) * (localT > 0.85 && !isOver ? 0.1 : 1);

    const tiers = [
      { y: 112, w: 120, lbl: '衛星控制點 (e-GNSS)', sub: '一等國家骨架', col: '#1d4ed8' },
      { y: 168, w: 190, lbl: '基本控制點 (二三等)', sub: '區域平面高程基準', col: '#0284c7' },
      { y: 224, w: 260, lbl: '加密控制點', sub: '工程與都市計畫基準', col: '#0d9488' },
      { y: 280, w: 325, lbl: '圖根點 (碎部起算)', sub: '地籍與地形細部施測', col: '#15803d' }
    ];

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 工程規劃與檢校：控制點分級金字塔與水準儀 i 角兩樁法檢校">
      ${svgDefs()}
      <rect x="18" y="16" width="356" height="36" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="39" fill="#ffd166" font-size="13" font-weight="800">步驟 ① PLN-01：控制點分級金字塔</text>
      ${svgBadge(32, 34, 0, true)}

      <!-- Left: Control Hierarchy Pyramid -->
      ${tiers.map((t, idx) => {
        const active = idx < pyrLevel;
        const x = 196 - t.w / 2;
        return `<g opacity="${active ? 1 : 0.16}">
          <rect x="${x}" y="${t.y}" width="${t.w}" height="46" rx="6" fill="${t.col}" fill-opacity="${idx === pyrLevel - 1 ? 0.25 : 0.14}" stroke="${t.col}" stroke-width="${idx === pyrLevel - 1 ? 2.6 : 1.6}"/>
          <text x="196" y="${t.y + 20}" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">${t.lbl}</text>
          <text x="196" y="${t.y + 37}" text-anchor="middle" fill="#475569" font-size="11">${t.sub}</text>
        </g>`;
      }).join('')}
      <text x="196" y="352" text-anchor="middle" fill="#334155" font-size="12" font-weight="700">原則：由整體到局部、先控制後碎部</text>

      <!-- Divider -->
      <line x1="392" y1="24" x2="392" y2="412" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 5"/>

      <!-- Right: Two-Peg Test & i-Angle Bubble Calibration -->
      <rect x="412" y="16" width="370" height="36" rx="8" fill="rgba(15,21,32,0.9)" stroke="${statusCol}" stroke-width="1.6"/>
      <text x="428" y="39" fill="${isOver ? '#fca5a5' : '#6ee7b7'}" font-size="13" font-weight="800">水準儀兩樁法 i 角檢校：${isOver ? '⚠ 超限需校正！' : '✓ 合格範圍 (≤20″)'}</text>

      <!-- Bubble vial indicator -->
      <rect x="520" y="72" width="160" height="28" rx="14" fill="#e2e8f0" stroke="#334155" stroke-width="1.8"/>
      <line x1="590" y1="72" x2="590" y2="100" stroke="#0f172a" stroke-width="1.5"/>
      <line x1="610" y1="72" x2="610" y2="100" stroke="#0f172a" stroke-width="1.5"/>
      <ellipse cx="${(600 + bubbleOffset).toFixed(1)}" cy="86" rx="18" ry="9" fill="${statusCol}" fill-opacity="0.72"/>
      <text x="600" y="118" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="700">水準管氣泡偏移（i = ${iSec}″）</text>

      <!-- Two pegs A & B -->
      <line x1="422" y1="342" x2="776" y2="342" stroke="#475569" stroke-width="2"/>
      <rect x="454" y="176" width="10" height="166" fill="#ffd166" stroke="#0f172a" stroke-width="1.5"/>
      <rect x="734" y="176" width="10" height="166" fill="#ffd166" stroke="#0f172a" stroke-width="1.5"/>
      <text x="459" y="362" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">A 樁</text>
      <text x="739" y="362" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">B 樁</text>

      <!-- True horizontal sightline -->
      <line x1="464" y1="242" x2="734" y2="242" stroke="#15803d" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="640" y="258" fill="#15803d" font-size="11.5" font-weight="700">水平基準視線</text>

      <!-- Eccentric station near A with tilted sightline -->
      <circle cx="508" cy="242" r="7" fill="#1d4ed8" stroke="#fff" stroke-width="1.5"/>
      <line x1="508" y1="249" x2="498" y2="342" stroke="#1e293b" stroke-width="2"/>
      <line x1="508" y1="249" x2="518" y2="342" stroke="#1e293b" stroke-width="2"/>
      <line x1="464" y1="${(242 + tiltPx * 0.18).toFixed(1)}" x2="734" y2="${(242 - tiltPx).toFixed(1)}" stroke="${statusCol}" stroke-width="2.8"/>

      <!-- Error callout at B rod -->
      ${iSec > 0 ? `
        <line x1="726" y1="242" x2="726" y2="${(242 - tiltPx).toFixed(1)}" stroke="${statusCol}" stroke-width="2.4" marker-start="url(#arr-red)" marker-end="url(#arr-red)"/>
        <text x="646" y="${(234 - tiltPx).toFixed(1)}" fill="${statusCol}" font-size="12.5" font-weight="800">δh = ${errMm.toFixed(2)} mm</text>
      ` : ''}
      <text x="600" y="384" text-anchor="middle" fill="#334155" font-size="11.5">偏心設站視距差 ΔD = D<tspan dy="2" font-size="9">遠</tspan><tspan dy="-2"> − D</tspan><tspan dy="2" font-size="9">近</tspan><tspan dy="-2"> = 50 m（另須做經緯儀 2c 正倒鏡檢校）</tspan></text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：視線傾斜角度採誇大示意；一般規範 i 角逾 20″ 須以十字絲校正螺絲調回氣泡居中。</text>
    </svg>`;

    const formulaLatex = `$$\\delta h = \\Delta D \\cdot \\frac{i''}{\\rho''} = 50\\text{ m} \\times \\frac{${iSec}''}{206265''} = ${errMm.toFixed(2)}\\text{ mm}\\quad (${isOver ? '\\text{超限，需校正}' : '\\text{合格}'})$$`;
    const readout = `i 角誤差 = ${iSec}″ ｜ 偏心視距差 ΔD = 50 m ｜ 兩樁高差系統誤差 δh = ${errMm.toFixed(2)} mm ｜ 判定：${isOver ? '超限（>20″），需校正十字絲螺絲' : '合格（≤20″）'}`;
    return { svg, formulaLatex, readout };
  }

  // Step 2 (PLN-02): 水準路線 A→B 累加 + 全站儀導線閉合差 fx/fy 與 Bowditch 平差
  function renderPLN_Step2(localT, state) {
    const legLen = state.legLen; // 100..500 m (single leg AB; other 4 legs sum to 800 m)
    const totalLen = 800 + legLen;
    const fx = 0.048; // m
    const fy = -0.036; // m
    const fS = Math.hypot(fx, fy); // 0.060 m
    const ratio = Math.round(totalLen / fS);
    const pass = ratio >= 10000;

    // Left: 2-station leveling route A -> TP1 -> B
    const st1 = localT >= 0.15;
    const st2 = localT >= 0.40;
    // Right: traverse A->B->C->D->E->A'
    const A = [448, 336], B = [492, 148], C = [635, 130], D = [736, 232], E = [605, 354];
    const Apr = [A[0] + 34, A[1] + 24];
    const rawPts = [A, B, C, D, E, Apr];
    const cumFracs = [0, 0.20, 0.42, 0.62, 0.82, 1.0];
    const adjPts = rawPts.map((p, i) => [p[0] - 34 * cumFracs[i], p[1] - 24 * cumFracs[i]]);
    const showAdj = localT >= 0.72;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 基本測量方法：水準路線前後視累加與全站儀導線閉合差及 Bowditch 平差">
      ${svgDefs()}
      <rect x="18" y="16" width="350" height="36" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="39" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ② PLN-02：水準測量路線 A→B</text>
      ${svgBadge(32, 34, 1, true)}

      <!-- Left: Leveling A -> TP1 -> B -->
      <path d="M 32 345 Q 150 315 215 280 T 362 218 L 362 390 L 32 390 Z" fill="rgba(45,71,57,0.12)"/>
      <path d="M 32 345 Q 150 315 215 280 T 362 218" fill="none" stroke="#2d4739" stroke-width="2.4"/>
      <!-- Rods A, TP1, B -->
      <rect x="52" y="218" width="8" height="122" fill="#ffd166" stroke="#0f172a" stroke-width="1.4"/>
      <rect x="196" y="156" width="8" height="126" fill="#ffd166" stroke="#0f172a" stroke-width="1.4"/>
      <rect x="336" y="106" width="8" height="118" fill="#ffd166" stroke="#0f172a" stroke-width="1.4"/>
      <text x="56" y="362" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800">BM A</text>
      <text x="200" y="302" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800">TP1</text>
      <text x="340" y="242" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800">點 B</text>

      <!-- Station 1 sightline -->
      <g opacity="${st1 ? 1 : 0.15}">
        <line x1="60" y1="234" x2="196" y2="234" stroke="#1d4ed8" stroke-width="2.2"/>
        <circle cx="128" cy="234" r="5" fill="#1d4ed8"/>
        <text x="64" y="226" fill="#1d4ed8" font-size="11" font-weight="800">BS₁=1.820</text>
        <text x="142" y="226" fill="#b45309" font-size="11" font-weight="800">FS₁=0.940</text>
      </g>
      <!-- Station 2 sightline -->
      <g opacity="${st2 ? 1 : 0.15}">
        <line x1="204" y1="176" x2="336" y2="176" stroke="#15803d" stroke-width="2.2"/>
        <circle cx="270" cy="176" r="5" fill="#15803d"/>
        <text x="208" y="168" fill="#15803d" font-size="11" font-weight="800">BS₂=1.650</text>
        <text x="282" y="168" fill="#b45309" font-size="11" font-weight="800">FS₂=0.730</text>
      </g>
      <rect x="30" y="394" width="335" height="34" rx="6" fill="rgba(15,21,32,0.88)"/>
      <text x="44" y="416" fill="#ffd166" font-size="12" font-weight="700">ΣΔH = ΣBS − ΣFS = 3.470 − 1.670 = +1.800 m</text>

      <line x1="392" y1="24" x2="392" y2="426" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 5"/>

      <!-- Right: Total Station Traverse + fx/fy + Bowditch -->
      <rect x="412" y="16" width="370" height="36" rx="8" fill="rgba(15,21,32,0.9)" stroke="${pass ? '#34d399' : '#f87171'}" stroke-width="1.6"/>
      <text x="426" y="39" fill="${pass ? '#6ee7b7' : '#fca5a5'}" font-size="13" font-weight="800">導線閉合比 1/${ratio.toLocaleString()}（${pass ? '✓ 合格 ≥1/10,000' : '⚠ 未達 1/10,000'}）</text>

      <!-- Raw traverse dashed -->
      <polyline points="${rawPts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#1d4ed8" stroke-width="2.2" stroke-dasharray="${showAdj ? '6 4' : ''}"/>
      <!-- Bowditch adjusted solid green -->
      <g opacity="${showAdj ? 1 : 0.12}">
        <polyline points="${adjPts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#15803d" stroke-width="2.8"/>
        <text x="615" y="388" fill="#15803d" font-size="12" font-weight="800">Bowditch 平差閉合(綠)</text>
      </g>
      ${[['A', A, -18, 6], ['B', B, -16, -8], ['C', C, 4, -10], ['D', D, 10, 4], ['E', E, 8, 16]].map(([lbl, pt, ox, oy]) =>
        `<circle cx="${pt[0]}" cy="${pt[1]}" r="5" fill="#ffd166" stroke="#0f172a" stroke-width="1.6"/>
         <text x="${pt[0] + ox}" y="${pt[1] + oy}" fill="#0f172a" font-size="12.5" font-weight="800">${lbl}</text>`
      ).join('')}
      <text x="480" y="250" fill="#1d4ed8" font-size="12" font-weight="800">S<tspan dy="2" font-size="9">AB</tspan><tspan dy="-2">=${legLen}m</tspan></text>

      <!-- Misclosure vector fx, fy, fS -->
      <line x1="${A[0]}" y1="${A[1]}" x2="${Apr[0]}" y2="${A[1]}" stroke="#b45309" stroke-width="2" marker-end="url(#arr-amber)"/>
      <line x1="${Apr[0]}" y1="${A[1]}" x2="${Apr[0]}" y2="${Apr[1]}" stroke="#b45309" stroke-width="2" marker-end="url(#arr-amber)"/>
      <line x1="${A[0]}" y1="${A[1]}" x2="${Apr[0]}" y2="${Apr[1]}" stroke="#dc2626" stroke-width="2.8" marker-end="url(#arr-red)"/>
      <text x="${Apr[0] + 6}" y="${Apr[1] + 5}" fill="#dc2626" font-size="12" font-weight="800">A′ (f<tspan dy="2" font-size="9">S</tspan><tspan dy="-2">=60mm)</tspan></text>
      <text x="415" y="388" fill="#b45309" font-size="11.5" font-weight="700">f<tspan dy="2" font-size="9">x</tspan><tspan dy="-2">=+48mm, f</tspan><tspan dy="2" font-size="9">y</tspan><tspan dy="-2">=−36mm</tspan></text>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：右圖閉合差向量誇大示意；改變 AB 邊長可觀察總長 ΣS 增加對相對閉合比 1/(ΣS/f<tspan dy="2" font-size="9">S</tspan><tspan dy="-2">) 的影響。</tspan></text>
    </svg>`;

    const formulaLatex = `$$\\Sigma S = 800 + ${legLen} = ${totalLen}\\text{ m}, \\quad f_S = \\sqrt{48^2+(-36)^2} = 60.0\\text{ mm}, \\quad \\text{閉合比} = \\frac{1}{${ratio.toLocaleString()}}$$`;
    const readout = `調整 AB 邊長 = ${legLen} m ｜ 導線總長 ΣS = ${totalLen} m ｜ 閉合差 fS = 60.0 mm ｜ 相對閉合比 = 1/${ratio.toLocaleString()}（${pass ? '合格 ≥ 1/10,000' : '未達 1/10,000 標準'}）`;
    return { svg, formulaLatex, readout };
  }

  // Step 3 (PLN-03): 散亂點雲 → TIN → 等高線 → DEM + 斷面挖填土方平衡
  function renderPLN_Step3(localT, state) {
    const Hd = state.designH; // 22..38 m
    // Profile ground elevations at 7 stations (0, 20, 40, 60, 80, 100, 120 m)
    const groundZ = [21, 25, 31, 37, 34, 28, 23];
    const dStep = 20; // m per segment, road width W = 10 m
    const width = 10;

    // Exact trapezoidal integration of Cut (z > Hd) and Fill (z < Hd)
    let cutVol = 0, fillVol = 0;
    const balanceXs = [];
    for (let i = 0; i < groundZ.length - 1; i++) {
      const z1 = groundZ[i] - Hd;
      const z2 = groundZ[i + 1] - Hd;
      if (z1 >= 0 && z2 >= 0) {
        cutVol += ((z1 + z2) / 2) * dStep * width;
      } else if (z1 <= 0 && z2 <= 0) {
        fillVol += (-(z1 + z2) / 2) * dStep * width;
      } else {
        const frac = Math.abs(z1) / (Math.abs(z1) + Math.abs(z2));
        const xZero = (i + frac) * dStep;
        balanceXs.push(xZero);
        const l1 = frac * dStep, l2 = (1 - frac) * dStep;
        if (z1 > 0) {
          cutVol += (z1 / 2) * l1 * width;
          fillVol += (-z2 / 2) * l2 * width;
        } else {
          fillVol += (-z1 / 2) * l1 * width;
          cutVol += (z2 / 2) * l2 * width;
        }
      }
    }
    const netVol = cutVol - fillVol;

    // Upper workflow 4-stage reveal (0..1)
    const st = Math.min(4, Math.ceil(localT * 4.5));
    // Lower cross-section coordinates: x: 75..735 (0..120m), y: 405..265 (18..42m)
    const xOf = (m) => 75 + (m / 120) * 660;
    const yOf = (z) => 405 - ((z - 18) / 24) * 135;
    const yDes = yOf(Hd);

    // Build filled cut/fill polygons per segment
    let cutFillPolys = '';
    for (let i = 0; i < groundZ.length - 1; i++) {
      const x1 = xOf(i * dStep), x2 = xOf((i + 1) * dStep);
      const y1 = yOf(groundZ[i]), y2 = yOf(groundZ[i + 1]);
      const d1 = groundZ[i] - Hd, d2 = groundZ[i + 1] - Hd;
      if (d1 >= 0 && d2 >= 0) {
        cutFillPolys += `<polygon points="${x1},${y1} ${x2},${y2} ${x2},${yDes} ${x1},${yDes}" fill="rgba(220,38,38,0.34)"/>`;
      } else if (d1 <= 0 && d2 <= 0) {
        cutFillPolys += `<polygon points="${x1},${y1} ${x2},${y2} ${x2},${yDes} ${x1},${yDes}" fill="rgba(37,99,235,0.32)"/>`;
      } else {
        const frac = Math.abs(d1) / (Math.abs(d1) + Math.abs(d2));
        const xz = x1 + frac * (x2 - x1);
        cutFillPolys += `<polygon points="${x1},${y1} ${xz},${yDes} ${x1},${yDes}" fill="${d1 > 0 ? 'rgba(220,38,38,0.34)' : 'rgba(37,99,235,0.32)'}"/>`;
        cutFillPolys += `<polygon points="${xz},${yDes} ${x2},${y2} ${x2},${yDes}" fill="${d2 > 0 ? 'rgba(220,38,38,0.34)' : 'rgba(37,99,235,0.32)'}"/>`;
      }
    }

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 地形與土石方：點雲至TIN、等高線、DEM 及縱斷面挖填土方計算">
      ${svgDefs()}
      <rect x="18" y="14" width="430" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ③ PLN-03：點雲→TIN→等高線→DEM 與挖填土方</text>
      ${svgBadge(32, 31, 2, true)}

      <!-- Upper 4 mini-panels: Point Cloud -> TIN -> Contours -> DEM -->
      ${[
        { x: 24, t: '1. 散亂點雲', col: '#1d4ed8', body: '<circle cx="52" cy="94" r="3.5" fill="#1d4ed8"/><circle cx="96" cy="84" r="3.5" fill="#1d4ed8"/><circle cx="148" cy="96" r="3.5" fill="#1d4ed8"/><circle cx="72" cy="144" r="3.5" fill="#1d4ed8"/><circle cx="122" cy="136" r="3.5" fill="#1d4ed8"/><circle cx="164" cy="152" r="3.5" fill="#1d4ed8"/>' },
        { x: 214, t: '2. Delaunay TIN', col: '#0d9488', body: '<polygon points="242,94 286,84 262,144" fill="rgba(13,148,136,0.16)" stroke="#0d9488" stroke-width="1.6"/><polygon points="286,84 338,96 312,136" fill="rgba(13,148,136,0.12)" stroke="#0d9488" stroke-width="1.6"/><polygon points="286,84 262,144 312,136" fill="rgba(13,148,136,0.22)" stroke="#0d9488" stroke-width="1.6"/><polygon points="338,96 312,136 354,152" fill="rgba(13,148,136,0.16)" stroke="#0d9488" stroke-width="1.6"/>' },
        { x: 404, t: '3. 等高線內插', col: '#b45309', body: '<ellipse cx="490" cy="120" rx="64" ry="34" fill="none" stroke="#b45309" stroke-width="1.6"/><ellipse cx="490" cy="120" rx="42" ry="22" fill="none" stroke="#b45309" stroke-width="1.8"/><ellipse cx="490" cy="120" rx="18" ry="10" fill="none" stroke="#dc2626" stroke-width="2"/>' },
        { x: 594, t: '4. DEM 格網著色', col: '#15803d', body: '<rect x="616" y="84" width="36" height="36" fill="#86efac" stroke="#15803d"/><rect x="652" y="84" width="36" height="36" fill="#4ade80" stroke="#15803d"/><rect x="688" y="84" width="36" height="36" fill="#fde047" stroke="#15803d"/><rect x="724" y="84" width="36" height="36" fill="#4ade80" stroke="#15803d"/><rect x="616" y="120" width="36" height="36" fill="#4ade80" stroke="#15803d"/><rect x="652" y="120" width="36" height="36" fill="#fde047" stroke="#15803d"/><rect x="688" y="120" width="36" height="36" fill="#fb923c" stroke="#15803d"/><rect x="724" y="120" width="36" height="36" fill="#86efac" stroke="#15803d"/>' }
      ].map((p, idx) => `
        <g opacity="${idx < st ? 1 : 0.16}">
          <rect x="${p.x}" y="58" width="180" height="114" rx="8" fill="#fff" fill-opacity="0.7" stroke="${p.col}" stroke-width="${idx === st - 1 ? 2.4 : 1.4}"/>
          <text x="${p.x + 12}" y="76" fill="${p.col}" font-size="12" font-weight="800">${p.t}</text>
          ${p.body}
        </g>
      `).join('')}

      <!-- Lower: Longitudinal Profile Cut (Red) & Fill (Blue) -->
      <rect x="24" y="186" width="752" height="240" rx="8" fill="#fff" fill-opacity="0.72" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="40" y="210" fill="#0f172a" font-size="13" font-weight="800">縱斷面挖填土方計算（路寬 W = 10 m、樁距 20 m）</text>
      <text x="455" y="210" fill="#dc2626" font-size="12.5" font-weight="800">■ 挖方 ${cutVol.toFixed(0)} m³</text>
      <text x="580" y="210" fill="#2563eb" font-size="12.5" font-weight="800">■ 填方 ${fillVol.toFixed(0)} m³</text>

      <!-- Axes -->
      <line x1="75" y1="405" x2="745" y2="405" stroke="#334155" stroke-width="1.6"/>
      <line x1="75" y1="248" x2="75" y2="405" stroke="#334155" stroke-width="1.6"/>
      <text x="42" y="274" fill="#475569" font-size="11">40m</text>
      <text x="42" y="338" fill="#475569" font-size="11">30m</text>
      <text x="42" y="405" fill="#475569" font-size="11">18m</text>

      <!-- Cut & Fill shaded areas -->
      ${cutFillPolys}

      <!-- Ground line -->
      <polyline points="${groundZ.map((z, i) => `${xOf(i * dStep)},${yOf(z).toFixed(1)}`).join(' ')}" fill="none" stroke="#1e293b" stroke-width="2.6"/>
      <!-- Design Elevation Line Hd -->
      <line x1="75" y1="${yDes.toFixed(1)}" x2="735" y2="${yDes.toFixed(1)}" stroke="#b45309" stroke-width="2.6" stroke-dasharray="8 4"/>
      <text x="640" y="${(yDes - 8).toFixed(1)}" fill="#b45309" font-size="12.5" font-weight="800">設計高程 H<tspan dy="2" font-size="9">d</tspan><tspan dy="-2">=${Hd}m</tspan></text>

      <!-- Zero balance points -->
      ${balanceXs.map((bx) => `
        <circle cx="${xOf(bx).toFixed(1)}" cy="${yDes.toFixed(1)}" r="5.5" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
        <text x="${xOf(bx).toFixed(1)}" y="${(yDes + 18).toFixed(1)}" text-anchor="middle" fill="#0f172a" font-size="11" font-weight="800">零點 ${bx.toFixed(0)}m</text>
      `).join('')}

      <text x="18" y="446" fill="#475569" font-size="11.5">註：調整設計高程 H<tspan dy="2" font-size="9">d</tspan><tspan dy="-2"> 可觀察挖填零點移動與挖填平衡（淨土方趨近 0 m³ 約在 H</tspan><tspan dy="2" font-size="9">d</tspan><tspan dy="-2">≈29.3 m）。</tspan></text>
    </svg>`;

    const formulaLatex = `$$V_{\\text{挖}} = ${cutVol.toFixed(0)}\\text{ m}^3, \\quad V_{\\text{填}} = ${fillVol.toFixed(0)}\\text{ m}^3, \\quad \\Delta V = V_{\\text{挖}} - V_{\\text{填}} = ${netVol >= 0 ? '+' : ''}${netVol.toFixed(0)}\\text{ m}^3$$`;
    const readout = `設計高程 Hd = ${Hd} m ｜ 挖方量 = ${cutVol.toFixed(0)} m³ ｜ 填方量 = ${fillVol.toFixed(0)} m³ ｜ 淨土方 = ${netVol >= 0 ? '+' : ''}${netVol.toFixed(0)} m³（${Math.abs(netVol) < 1200 ? '接近挖填平衡' : (netVol > 0 ? '餘土須外運' : '土方不足須借土')}）`;
    return { svg, formulaLatex, readout };
  }

  // Step 4 (PLN-04): 地籍圖根加密與界址宗地 + 都市計畫樁位 + 多音束河海測深
  function renderPLN_Step4(localT, state) {
    const selKey = state.parcel || 'A';
    const sel = PLN_PARCELS[selKey];
    const areaM2 = shoelaceArea(sel.coords);
    const areaPing = areaM2 * 0.3025;
    const beamSweep = 0.5 + 0.5 * Math.sin(localT * Math.PI * 2);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 地籍與特種測量：地籍宗地界址座標面積、都市計畫樁位與多音束河海測深">
      ${svgDefs()}
      <rect x="18" y="14" width="372" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ④ PLN-04：地籍界址加密與宗地查詢</text>
      ${svgBadge(32, 31, 3, true)}

      <!-- Left: Cadastral Parcels A, B, C (clickable!) -->
      ${Object.entries(PLN_PARCELS).map(([k, p]) => {
        const isSel = k === selKey;
        const cx = p.pts.reduce((a, b) => a + b[0], 0) / p.pts.length;
        const cy = p.pts.reduce((a, b) => a + b[1], 0) / p.pts.length;
        return `<g data-parcel-svg="${k}" style="cursor:pointer;">
          <polygon points="${p.pts.map((pt) => pt.join(',')).join(' ')}"
            fill="${isSel ? 'rgba(234,179,8,0.38)' : 'rgba(125,211,252,0.16)'}"
            stroke="${isSel ? '#b45309' : '#1d4ed8'}" stroke-width="${isSel ? 3.2 : 1.8}"/>
          <text x="${cx.toFixed(0)}" y="${cy.toFixed(0)}" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="800">宗地 ${k}</text>
          <text x="${cx.toFixed(0)}" y="${(cy + 16).toFixed(0)}" text-anchor="middle" fill="#475569" font-size="11">${shoelaceArea(p.coords).toFixed(0)} m²</text>
        </g>`;
      }).join('')}

      <!-- Control & Boundary Pins -->
      ${sel.pts.map((pt, idx) => `
        <circle cx="${pt[0]}" cy="${pt[1]}" r="5.5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>
        <text x="${pt[0] + 7}" y="${pt[1] - 6}" fill="#dc2626" font-size="11" font-weight="800">${sel.coords[idx].id}</text>
      `).join('')}

      <!-- Urban planning monument -->
      <polygon points="48,96 40,112 56,112" fill="#15803d" stroke="#0f172a" stroke-width="1.4"/>
      <text x="64" y="109" fill="#15803d" font-size="11.5" font-weight="800">都市計畫樁位檢測（圖根加密）</text>

      <!-- Selected Parcel Coordinate Table Box -->
      <rect x="24" y="356" width="366" height="72" rx="7" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="36" y="376" fill="#ffd166" font-size="12" font-weight="800">${sel.name}：面積 ${areaM2.toFixed(1)} m²（約 ${areaPing.toFixed(1)} 坪）</text>
      <text x="36" y="396" fill="#e2e8f0" font-size="11">${sel.coords.slice(0, 2).map((c) => `${c.id}(${c.E.toFixed(1)}, ${c.N.toFixed(1)})`).join(' ｜ ')}</text>
      <text x="36" y="414" fill="#cbd5e1" font-size="11">${sel.coords.slice(2, 4).map((c) => `${c.id}(${c.E.toFixed(1)}, ${c.N.toFixed(1)})`).join(' ｜ ')}</text>

      <line x1="406" y1="24" x2="406" y2="428" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 5"/>

      <!-- Right: Multibeam Bathymetry Survey -->
      <rect x="422" y="14" width="360" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="438" y="36" fill="#7dd3fc" font-size="13" font-weight="800">多音束河海測深（MBES）＋潮位歸化</text>

      <!-- Water & Datum -->
      <rect x="424" y="128" width="356" height="240" fill="rgba(56,189,248,0.12)"/>
      <line x1="424" y1="128" x2="780" y2="128" stroke="#0284c7" stroke-width="2.6"/>
      <line x1="424" y1="164" x2="780" y2="164" stroke="#15803d" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="432" y="120" fill="#0284c7" font-size="11.5" font-weight="800">瞬時水面（GNSS + IMU 姿態）</text>
      <text x="432" y="180" fill="#15803d" font-size="11.5" font-weight="800">深度基準面（潮位改正 −H<tspan dy="2" font-size="9">潮</tspan><tspan dy="-2">）</tspan></text>

      <!-- Survey vessel -->
      <polygon points="568,112 642,112 630,130 580,130" fill="#1e293b"/>
      <rect x="596" y="96" width="16" height="16" fill="#ffd166"/>

      <!-- Multibeam fan rays -->
      <polygon points="605,130 475,326 735,310" fill="rgba(14,165,233,0.22)" stroke="#0284c7" stroke-width="1.4"/>
      ${[-60, -36, -12, 12, 36, 60].map((ang, i) => {
        const rad = (ang * Math.PI) / 180;
        const x2 = 605 + Math.sin(rad) * 190;
        const y2 = 130 + Math.cos(rad) * 190;
        return `<line x1="605" y1="130" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i === Math.floor(beamSweep * 5.9) ? '#dc2626' : '#0284c7'}" stroke-width="${i === Math.floor(beamSweep * 5.9) ? 2.4 : 1.1}"/>`;
      }).join('')}

      <!-- Seabed profile -->
      <path d="M 424 342 Q 520 315 605 332 T 780 302 L 780 390 L 424 390 Z" fill="rgba(180,83,9,0.22)"/>
      <path d="M 424 342 Q 520 315 605 332 T 780 302" fill="none" stroke="#92400e" stroke-width="2.6"/>
      <text x="600" y="410" text-anchor="middle" fill="#92400e" font-size="12" font-weight="800">聲速剖面 SVP ＋ Patch Test 四參數率定</text>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：點選上方按鈕或左圖任一宗地，即可檢視該宗地各界址點 TWD97 坐標與 Shoelace 面積計算。</text>
    </svg>`;

    const formulaLatex = `$$A = \\frac{1}{2}\\left|\\sum (E_i N_{i+1} - E_{i+1} N_i)\\right| = ${areaM2.toFixed(1)}\\text{ m}^2 \\approx ${areaPing.toFixed(1)}\\text{ 坪}$$`;
    const readout = `已選 ${sel.name} ｜ 界址點數 ${sel.coords.length} 點 ｜ 坐標面積 = ${areaM2.toFixed(1)} m²（約 ${areaPing.toFixed(1)} 坪）｜ 起算點 ${sel.coords[0].id}(${sel.coords[0].E}, ${sel.coords[0].N})`;
    return { svg, formulaLatex, readout };
  }

  // Step 5 (PLN-05): 路工線形（直線→單曲線→克羅梭緩和曲線、PC/PT/PI、偏角法放樣）
  function renderPLN_Step5(localT, state) {
    const R = state.radius; // 150..600 m
    const deltaDeg = 60; // 交角 Δ = 60°
    const deltaRad = (deltaDeg * Math.PI) / 180;
    const T = R * Math.tan(deltaRad / 2);
    const L = R * deltaRad;
    const E = R * (1 / Math.cos(deltaRad / 2) - 1);
    const defl20Deg = (20 / (2 * R)) * (180 / Math.PI); // 20m 整樁偏角

    // Geometry in SVG (PI at 400, 76; tangents at ±30° down-left & down-right)
    const piX = 400, piY = 82;
    const halfAngle = Math.PI / 6; // 30 deg
    // Map T (86..346 m) -> pixel tangent length 115..265 px
    const tPx = 115 + ((R - 150) / 450) * 150;
    const rPx = tPx / Math.tan(halfAngle);
    const pcX = piX - tPx * Math.cos(halfAngle);
    const pcY = piY + tPx * Math.sin(halfAngle);
    const ptX = piX + tPx * Math.cos(halfAngle);
    const ptY = piY + tPx * Math.sin(halfAngle);
    // Circle center directly below PI at distance R / cos(30°)
    const oX = piX;
    const oY = piY + rPx / Math.cos(halfAngle);

    // 5 stakeout points along circular arc from PC to PT
    const stakes = [];
    for (let k = 1; k <= 5; k++) {
      const ang = -Math.PI / 2 - halfAngle + (k / 6) * (2 * halfAngle);
      stakes.push([oX + rPx * Math.cos(ang), oY + rPx * Math.sin(ang)]);
    }
    const activeStakeIdx = Math.min(stakes.length - 1, Math.floor(localT * stakes.length));

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 路工線形與放樣：單曲線 PC/PT/PI 要素與偏角法逐樁放樣">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ⑤ PLN-05：單曲線要素、緩和曲線與偏角放樣</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Tangent lines -->
      <line x1="70" y1="${(piY + 330 * Math.tan(halfAngle)).toFixed(1)}" x2="${piX}" y2="${piY}" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>
      <line x1="${piX}" y1="${piY}" x2="730" y2="${(piY + 330 * Math.tan(halfAngle)).toFixed(1)}" stroke="#64748b" stroke-width="2" stroke-dasharray="6 4"/>

      <!-- Radius lines from Center O (clipped within view) -->
      <line x1="${pcX.toFixed(1)}" y1="${pcY.toFixed(1)}" x2="${oX}" y2="${Math.min(430, oY).toFixed(1)}" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4"/>
      <line x1="${ptX.toFixed(1)}" y1="${ptY.toFixed(1)}" x2="${oX}" y2="${Math.min(430, oY).toFixed(1)}" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4"/>

      <!-- Circular Arc PC -> PT -->
      <path d="M ${pcX.toFixed(1)} ${pcY.toFixed(1)} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 1 ${ptX.toFixed(1)} ${ptY.toFixed(1)}"
        fill="none" stroke="#d97706" stroke-width="4"/>

      <!-- Clothoid transition highlight near PC & PT -->
      <line x1="${(pcX - 36).toFixed(1)}" y1="${(pcY + 21).toFixed(1)}" x2="${pcX.toFixed(1)}" y2="${pcY.toFixed(1)}" stroke="#15803d" stroke-width="4"/>
      <line x1="${ptX.toFixed(1)}" y1="${ptY.toFixed(1)}" x2="${(ptX + 36).toFixed(1)}" y2="${(ptY + 21).toFixed(1)}" stroke="#15803d" stroke-width="4"/>
      <text x="${(pcX - 96).toFixed(1)}" y="${(pcY + 34).toFixed(1)}" fill="#15803d" font-size="11.5" font-weight="800">克羅梭緩和段</text>

      <!-- Deflection Angle Sightlines from PC to Stakeout Points -->
      ${stakes.map((st, idx) => {
        const show = idx <= activeStakeIdx;
        const isCur = idx === activeStakeIdx;
        return show ? `
          <line x1="${pcX.toFixed(1)}" y1="${pcY.toFixed(1)}" x2="${st[0].toFixed(1)}" y2="${st[1].toFixed(1)}"
            stroke="${isCur ? '#dc2626' : 'rgba(29,78,216,0.35)'}" stroke-width="${isCur ? 2.4 : 1.3}"/>
          <circle cx="${st[0].toFixed(1)}" cy="${st[1].toFixed(1)}" r="${isCur ? 6 : 4.5}" fill="${isCur ? '#dc2626' : '#1d4ed8'}" stroke="#fff" stroke-width="1.4"/>
          <text x="${st[0].toFixed(1)}" y="${(st[1] - 10).toFixed(1)}" text-anchor="middle" fill="${isCur ? '#dc2626' : '#1e293b'}" font-size="11" font-weight="800">樁${idx + 1}</text>
        ` : '';
      }).join('')}

      <!-- Key Points PI, PC, PT -->
      <circle cx="${piX}" cy="${piY}" r="6" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>
      <text x="${piX + 10}" y="${piY + 4}" fill="#dc2626" font-size="13" font-weight="800">PI（交角 Δ = ${deltaDeg}°）</text>

      <circle cx="${pcX.toFixed(1)}" cy="${pcY.toFixed(1)}" r="6.5" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
      <text x="${(pcX - 54).toFixed(1)}" y="${(pcY - 6).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">PC(BC)</text>

      <circle cx="${ptX.toFixed(1)}" cy="${ptY.toFixed(1)}" r="6.5" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
      <text x="${(ptX + 10).toFixed(1)}" y="${(ptY - 6).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">PT(EC)</text>

      <!-- Live Curve Elements HUD -->
      <rect x="520" y="14" width="262" height="92" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="534" y="36" fill="#ffd166" font-size="12.5" font-weight="800">單曲線即時要素（Δ = 60°）</text>
      <text x="534" y="56" fill="#f3efe6" font-size="12">半徑 R = ${R} m ｜ 切線長 T = ${T.toFixed(2)} m</text>
      <text x="534" y="76" fill="#7dd3fc" font-size="12">曲線長 L = ${L.toFixed(2)} m ｜ 外距 E = ${E.toFixed(2)} m</text>
      <text x="534" y="96" fill="#6ee7b7" font-size="11.5">20m 整樁偏角 δ<tspan dy="2" font-size="9">20</tspan><tspan dy="-2"> = ${defl20Deg.toFixed(3)}°</tspan></text>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：樁號推算必為 EC = BC + L（切勿用 IP + T）；紅線為全站儀置於 PC 之偏角法放樣視線。</text>
    </svg>`;

    const formulaLatex = `$$T = R\\tan\\frac{\\Delta}{2} = ${T.toFixed(2)}\\text{ m}, \\quad L = R\\Delta_{\\text{rad}} = ${L.toFixed(2)}\\text{ m}, \\quad \\delta_{20} = \\frac{20}{2R}\\cdot\\frac{180^\\circ}{\\pi} = ${defl20Deg.toFixed(3)}^\\circ$$`;
    const readout = `半徑 R = ${R} m（交角 Δ = 60°）｜ 切線長 T = ${T.toFixed(2)} m ｜ 曲線長 L = ${L.toFixed(2)} m ｜ 外距 E = ${E.toFixed(2)} m ｜ 20m 弦偏角 = ${defl20Deg.toFixed(3)}°`;
    return { svg, formulaLatex, readout };
  }

  // Step 6 (PLN-06): 隧道雷射點雲 + 橋梁索塔定線 + 建物沉陷監測警戒曲線
  function renderPLN_Step6(localT, state) {
    const day = state.day; // 0..180 days
    // Realistic consolidation settlement curve S(t) = -30 * (1 - exp(-t / 75)) mm
    const settleAt = (d) => -31.5 * (1 - Math.exp(-d / 78));
    const curS = settleAt(day); // negative mm
    const absS = Math.abs(curS);
    const tiltRatio = Math.round(1 / Math.max(0.0001, (absS / 1000) / 15)); // over 15m base
    const status = absS >= 25 ? { txt: '🔴 超越行動值 (≥25mm) 立即停工補強！', col: '#dc2626' }
      : absS >= 15 ? { txt: '🟠 達警戒值 (≥15mm) 加密監測！', col: '#d97706' }
      : { txt: '🟢 正常安全範圍 (<15mm)', col: '#15803d' };

    // Chart coords: x 80..740 (0..180 days), y 242..406 (0..-35 mm)
    const xD = (d) => 80 + (d / 180) * 660;
    const yS = (s) => 244 + (Math.abs(s) / 35) * 158;

    let curvePath = '';
    for (let d = 0; d <= day; d += 3) {
      curvePath += `${d === 0 ? 'M' : 'L'} ${xD(d).toFixed(1)} ${yS(settleAt(d)).toFixed(1)} `;
    }
    if (day === 0) curvePath = `M ${xD(0)} ${yS(0)}`;

    // Tunnel scan dots
    const scanPts = [];
    const nPts = Math.max(6, Math.round(localT * 18));
    for (let i = 0; i <= nPts; i++) {
      const a = Math.PI + (i / 18) * Math.PI;
      scanPts.push([195 + 78 * Math.cos(a), 178 + 78 * Math.sin(a)]);
    }

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟6 精密工程與監測：隧道雷射掃描、橋梁定線與建物沉陷警戒監測曲線">
      ${svgDefs()}
      <rect x="18" y="14" width="365" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#f87171" stroke-width="1.5"/>
      <text x="48" y="36" fill="#fca5a5" font-size="13" font-weight="800">步驟 ⑥ PLN-06：隧道掃描、橋梁定線與變形監測</text>
      ${svgBadge(32, 31, 5, true)}

      <!-- Top-Left: Tunnel Laser Scanning Cross-Section -->
      <rect x="24" y="58" width="356" height="142" rx="8" fill="#fff" fill-opacity="0.72" stroke="#64748b" stroke-width="1.4"/>
      <text x="38" y="78" fill="#0f172a" font-size="12" font-weight="800">隧道斷面雷射掃描（收斂變形與貫通誤差預估）</text>
      <path d="M 117 178 A 78 78 0 0 1 273 178 Z" fill="rgba(148,163,184,0.16)" stroke="#475569" stroke-width="2"/>
      ${scanPts.map(([px, py]) => `
        <line x1="195" y1="172" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" stroke="rgba(220,38,38,0.22)" stroke-width="1"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3" fill="#dc2626"/>
      `).join('')}
      <circle cx="195" cy="172" r="5" fill="#ffd166" stroke="#0f172a" stroke-width="1.5"/>
      <text x="288" y="140" fill="#1d4ed8" font-size="11.5" font-weight="700">TLS 點雲</text>
      <text x="288" y="158" fill="#475569" font-size="11">m<tspan dy="2" font-size="9">q</tspan><tspan dy="-2">=√(m</tspan><tspan dy="2" font-size="9">o</tspan><tspan dy="-2">²+m</tspan><tspan dy="2" font-size="9">A</tspan><tspan dy="-2">²+m</tspan><tspan dy="2" font-size="9">B</tspan><tspan dy="-2">²)</tspan></text>

      <!-- Top-Right: Cable-Stayed Bridge Tower Laser Alignment -->
      <rect x="396" y="58" width="380" height="142" rx="8" fill="#fff" fill-opacity="0.72" stroke="#1d4ed8" stroke-width="1.4"/>
      <text x="412" y="78" fill="#1d4ed8" font-size="12" font-weight="800">橋梁索塔垂直度雷射定線（獨立坐標系防尺度變形）</text>
      <line x1="420" y1="176" x2="755" y2="176" stroke="#334155" stroke-width="4"/>
      <rect x="578" y="92" width="16" height="96" fill="#475569"/>
      <line x1="586" y1="98" x2="465" y2="176" stroke="#64748b" stroke-width="1.4"/>
      <line x1="586" y1="98" x2="515" y2="176" stroke="#64748b" stroke-width="1.4"/>
      <line x1="586" y1="98" x2="655" y2="176" stroke="#64748b" stroke-width="1.4"/>
      <line x1="586" y1="98" x2="705" y2="176" stroke="#64748b" stroke-width="1.4"/>
      <line x1="586" y1="188" x2="586" y2="84" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="5 3"/>
      <text x="604" y="114" fill="#dc2626" font-size="11.5" font-weight="800">雷射垂準定線</text>

      <!-- Bottom: Settlement Time-Series Chart with Alert & Action Thresholds -->
      <rect x="24" y="212" width="752" height="216" rx="8" fill="#fff" fill-opacity="0.82" stroke="${status.col}" stroke-width="2"/>
      <text x="40" y="234" fill="#0f172a" font-size="12.5" font-weight="800">鄰房建物累積沉陷監測曲線（第 ${day} 天：${curS.toFixed(1)} mm）</text>
      <text x="435" y="234" fill="${status.col}" font-size="12.5" font-weight="800">${status.txt}</text>

      <!-- Axes -->
      <line x1="80" y1="244" x2="740" y2="244" stroke="#334155" stroke-width="1.6"/>
      <line x1="80" y1="244" x2="80" y2="408" stroke="#334155" stroke-width="1.6"/>
      <text x="36" y="248" fill="#475569" font-size="10.5">0 mm</text>
      <text x="26" y="${(yS(-15) + 4).toFixed(1)}" fill="#d97706" font-size="10.5" font-weight="700">-15 mm</text>
      <text x="26" y="${(yS(-25) + 4).toFixed(1)}" fill="#dc2626" font-size="10.5" font-weight="700">-25 mm</text>

      <!-- Warning (-15mm) & Action (-25mm) Lines -->
      <line x1="80" y1="${yS(-15).toFixed(1)}" x2="740" y2="${yS(-15).toFixed(1)}" stroke="#d97706" stroke-width="1.6" stroke-dasharray="6 4"/>
      <text x="652" y="${(yS(-15) - 5).toFixed(1)}" fill="#d97706" font-size="11" font-weight="700">警戒值 −15 mm</text>
      <line x1="80" y1="${yS(-25).toFixed(1)}" x2="740" y2="${yS(-25).toFixed(1)}" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="652" y="${(yS(-25) - 5).toFixed(1)}" fill="#dc2626" font-size="11" font-weight="700">行動值 −25 mm</text>

      <!-- Settlement Curve -->
      <path d="${curvePath}" fill="none" stroke="${status.col}" stroke-width="3.2"/>
      <circle cx="${xD(day).toFixed(1)}" cy="${yS(curS).toFixed(1)}" r="6" fill="${status.col}" stroke="#fff" stroke-width="1.8"/>
      <text x="${Math.min(640, xD(day) + 10).toFixed(1)}" y="${(yS(curS) + 16).toFixed(1)}" fill="${status.col}" font-size="12" font-weight="800">t=${day}天 (${curS.toFixed(1)}mm)</text>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：監測基準點須設於開挖影響半徑（2～3 倍開挖深度）外，並先做自由網穩定性檢定。</text>
    </svg>`;

    const formulaLatex = `$$S(${day}) = -31.5\\left(1 - e^{-${day}/78}\\right) = ${curS.toFixed(1)}\\text{ mm}, \\quad \\text{推估傾斜率} \\approx \\frac{1}{${Math.min(99999, tiltRatio).toLocaleString()}}$$`;
    const readout = `監測經過天數 t = ${day} 天 ｜ 累積沉陷量 = ${curS.toFixed(1)} mm ｜ 推估傾斜率 ≈ 1/${Math.min(99999, tiltRatio).toLocaleString()} ｜ 狀態：${status.txt}`;
    return { svg, formulaLatex, readout };
  }

  function renderPLN(stepIdx, localT, state) {
    if (stepIdx === 0) return renderPLN_Step1(localT, state);
    if (stepIdx === 1) return renderPLN_Step2(localT, state);
    if (stepIdx === 2) return renderPLN_Step3(localT, state);
    if (stepIdx === 3) return renderPLN_Step4(localT, state);
    if (stepIdx === 4) return renderPLN_Step5(localT, state);
    return renderPLN_Step6(localT, state);
  }

  // ---------- Subject 2: ADJ 測量平差法 (座標軸+σ刻度、Q_xx/Q_xy 正確排版、互動改 σx/σy/ρ) ----------
  function renderADJ(stepIdx, localT, state) {
    const sx = state.sx; // 5..30 mm
    const sy = state.sy; // 5..30 mm
    const rho = state.rho; // -0.85..+0.85
    const qxx = sx * sx;
    const qyy = sy * sy;
    const qxy = rho * sx * sy;

    const trace = qxx + qyy;
    const disc = Math.sqrt((qxx - qyy) * (qxx - qyy) + 4 * qxy * qxy);
    const lam1 = (trace + disc) / 2;
    const lam2 = Math.max(0.1, (trace - disc) / 2);
    const a = Math.sqrt(lam1);
    const b = Math.sqrt(lam2);
    // Angle of major axis from +E (x-axis) counterclockwise in math coords
    const thetaRad = 0.5 * Math.atan2(2 * qxy, qxx - qyy);
    const thetaDeg = (thetaRad * 180) / Math.PI;
    // Surveying azimuth from North (+y) clockwise
    const azDeg = ((90 - thetaDeg) % 180 + 180) % 180;

    // Coordinate system for Error Ellipse on right side: center (515, 225), scale = 4.6 px/mm (range -35..+35 mm)
    const cx = 515, cy = 225, sc = 4.6;
    const rxPx = a * sc, ryPx = b * sc;
    const svgRot = -thetaDeg; // SVG y is down, so math CCW = SVG CW negative

    // Step 0 Bell curve points on left (x: 45..265, baseline y=340)
    let bellPts = '';
    for (let i = 0; i <= 44; i++) {
      const u = -3 + (i / 44) * 6;
      const px = 155 + u * 34;
      const py = 335 - 150 * Math.exp(-0.5 * u * u);
      bellPts += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    }

    // Ticks for σ axes (-30, -20, -10, +10, +20, +30 mm)
    const ticks = [-30, -20, -10, 10, 20, 30];
    const animScale = stepIdx === 1 ? 0.35 + 0.65 * Math.min(1, localT * 1.4) : 1;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="測量平差法誤差橢圓座標軸與σ刻度、協變方矩陣 Qxx/Qxy 與逐步偵錯示意">
      ${svgDefs()}
      <!-- Step 0: Normal distribution N(0, σ²) -->
      <g opacity="${stepOpacity(0, stepIdx)}">
        <line x1="45" y1="335" x2="265" y2="335" stroke="#334155" stroke-width="1.8"/>
        <path d="${bellPts}" fill="rgba(29,78,216,0.14)" stroke="#1d4ed8" stroke-width="2.6"/>
        <line x1="155" y1="175" x2="155" y2="335" stroke="#b45309" stroke-width="1.6" stroke-dasharray="5 3"/>
        <text x="72" y="166" fill="#1d4ed8" font-size="13" font-weight="800">觀測量誤差 ~ N(0, σ<tspan dy="-4" font-size="9">2</tspan><tspan dy="4">)</tspan></text>
        <text x="118" y="356" fill="#334155" font-size="11.5">-1σ</text>
        <text x="180" y="356" fill="#334155" font-size="11.5">+1σ</text>
        ${svgBadge(62, 162, 0, stepIdx === 0)}
      </g>

      <!-- Step 1: Error Ellipse Coordinate Axes + σ Ticks + Q_xx / Q_xy -->
      <g opacity="${stepOpacity(1, stepIdx)}">
        <!-- Axes -->
        <line x1="${cx - 165}" y1="${cy}" x2="${cx + 175}" y2="${cy}" stroke="#0f172a" stroke-width="1.8" marker-end="url(#arr-dark)"/>
        <line x1="${cx}" y1="${cy + 165}" x2="${cx}" y2="${cy - 175}" stroke="#0f172a" stroke-width="1.8" marker-end="url(#arr-dark)"/>
        <text x="${cx + 180}" y="${cy + 5}" fill="#0f172a" font-size="13" font-weight="800">E (mm)</text>
        <text x="${cx - 8}" y="${cy - 182}" fill="#0f172a" font-size="13" font-weight="800">N (mm)</text>
        <!-- σ scale ticks -->
        ${ticks.map((v) => `
          <line x1="${cx + v * sc}" y1="${cy - 4}" x2="${cx + v * sc}" y2="${cy + 4}" stroke="#475569" stroke-width="1.5"/>
          <text x="${cx + v * sc}" y="${cy + 17}" text-anchor="middle" fill="#475569" font-size="10">${v}</text>
          <line x1="${cx - 4}" y1="${cy - v * sc}" x2="${cx + 4}" y2="${cy - v * sc}" stroke="#475569" stroke-width="1.5"/>
          <text x="${cx - 16}" y="${cy - v * sc + 4}" text-anchor="end" fill="#475569" font-size="10">${v}</text>
        `).join('')}

        <!-- σx / σy bounding box dashed -->
        <rect x="${(cx - sx * sc).toFixed(1)}" y="${(cy - sy * sc).toFixed(1)}" width="${(sx * 2 * sc).toFixed(1)}" height="${(sy * 2 * sc).toFixed(1)}"
          fill="none" stroke="#94a3b8" stroke-width="1.3" stroke-dasharray="4 4"/>

        <!-- Rotated Standard Error Ellipse -->
        <g transform="translate(${cx},${cy}) rotate(${svgRot.toFixed(2)}) scale(${animScale.toFixed(3)})">
          <ellipse cx="0" cy="0" rx="${rxPx.toFixed(1)}" ry="${ryPx.toFixed(1)}" fill="rgba(29,78,216,0.16)" stroke="#1d4ed8" stroke-width="2.8"/>
          <line x1="${(-rxPx).toFixed(1)}" y1="0" x2="${rxPx.toFixed(1)}" y2="0" stroke="#dc2626" stroke-width="2.2"/>
          <line x1="0" y1="${(-ryPx).toFixed(1)}" x2="0" y2="${ryPx.toFixed(1)}" stroke="#15803d" stroke-width="2.2"/>
          <text x="${(rxPx + 6).toFixed(1)}" y="4" fill="#dc2626" font-size="12" font-weight="800">a=${a.toFixed(1)}</text>
          <text x="5" y="${(-ryPx - 6).toFixed(1)}" fill="#15803d" font-size="12" font-weight="800">b=${b.toFixed(1)}</text>
        </g>

        <!-- Q_xx / Q_xy / Q_yy properly formatted box -->
        <rect x="20" y="18" width="268" height="92" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
        <text x="34" y="42" fill="#ffd166" font-size="13" font-weight="800">協變方矩陣元素（1σ = 39.4%）</text>
        <text x="34" y="66" fill="#f3efe6" font-size="12.5">Q<tspan dy="3" font-size="9.5">xx</tspan><tspan dy="-3">=${qxx.toFixed(0)} ｜ Q</tspan><tspan dy="3" font-size="9.5">yy</tspan><tspan dy="-3">=${qyy.toFixed(0)} ｜ Q</tspan><tspan dy="3" font-size="9.5">xy</tspan><tspan dy="-3">=${qxy.toFixed(0)} mm²</tspan></text>
        <text x="34" y="92" fill="#7dd3fc" font-size="12.5">a=${a.toFixed(1)} mm ｜ b=${b.toFixed(1)} mm ｜ φ=${azDeg.toFixed(1)}°</text>
        ${svgBadge(304, 52, 1, stepIdx === 1)}
      </g>

      <!-- Step 2: Least Squares Residual Vector v -->
      <g opacity="${stepOpacity(2, stepIdx)}">
        <line x1="${cx}" y1="${cy}" x2="${cx + 42}" y2="${cy - 86}" stroke="#b45309" stroke-width="2.6" marker-end="url(#arr-amber)"/>
        <text x="${cx + 50}" y="${cy - 92}" fill="#b45309" font-size="12.5" font-weight="800">殘差 v = A x̂ − l（min VᵀPV）</text>
        ${svgBadge(cx + 30, cy - 114, 2, stepIdx === 2)}
      </g>

      <!-- Step 3: Data Snooping Outlier Detection -->
      <g opacity="${stepOpacity(3, stepIdx)}">
        <circle cx="705" cy="96" r="8" fill="#dc2626" stroke="#fff" stroke-width="2"/>
        <line x1="${cx}" y1="${cy}" x2="698" y2="103" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5 4"/>
        <text x="580" y="76" fill="#dc2626" font-size="12.5" font-weight="800">粗差檢定 |w<tspan dy="3" font-size="9">i</tspan><tspan dy="-3">| &gt; 3.29 剔除</tspan></text>
        ${svgBadge(732, 96, 3, stepIdx === 3)}
      </g>

      <!-- Step 4: Free Network Rank Deficiency Note -->
      <g opacity="${stepOpacity(4, stepIdx)}">
        <rect x="20" y="376" width="295" height="46" rx="7" fill="rgba(21,128,61,0.14)" stroke="#15803d" stroke-width="1.5"/>
        <text x="48" y="404" fill="#14532d" font-size="12" font-weight="800">自由網內約制：tr(Q<tspan dy="3" font-size="9">xx</tspan><tspan dy="-3">) 最小，不扭曲殘差</tspan></text>
        ${svgBadge(32, 399, 4, stepIdx === 4)}
      </g>

      <!-- Step 5: Deformation F-Test -->
      <g opacity="${stepOpacity(5, stepIdx)}">
        <rect x="340" y="396" width="380" height="36" rx="7" fill="rgba(15,21,32,0.88)" stroke="#ffd166" stroke-width="1.4"/>
        <text x="366" y="419" fill="#ffd166" font-size="12" font-weight="700">兩期變形檢定：d = x̂₂ − x̂₁，以 F 檢定判斷位移顯著性</text>
        ${svgBadge(348, 414, 5, stepIdx === 5)}
      </g>
    </svg>`;

    const formulaLatex = `$$\\Sigma_{XX}=\\begin{bmatrix}Q_{xx}&Q_{xy}\\\\Q_{xy}&Q_{yy}\\end{bmatrix}=\\begin{bmatrix}${qxx.toFixed(0)}&${qxy.toFixed(0)}\\\\${qxy.toFixed(0)}&${qyy.toFixed(0)}\\end{bmatrix}, \\quad a=${a.toFixed(2)}\\text{ mm},\\; b=${b.toFixed(2)}\\text{ mm},\\; \\varphi=${azDeg.toFixed(1)}^\\circ$$`;
    const readout = `σx = ${sx} mm ｜ σy = ${sy} mm ｜ ρxy = ${rho.toFixed(2)} ｜ Qxy = ${qxy.toFixed(1)} mm² ｜ 半長軸 a = ${a.toFixed(2)} mm ｜ 半短軸 b = ${b.toFixed(2)} mm ｜ 長軸方位角 φ = ${azDeg.toFixed(1)}°`;
    return { svg, formulaLatex, readout };
  }

  // ---------- Subject 3: GEO 大地測量學 (嚴格修正 h, N, H 三層標示與 H = h - N 互動) ----------
  function renderGEO(stepIdx, localT, state) {
    const hVal = state.hVal; // 80..180 m (Ellipsoidal height)
    const nVal = state.nVal; // -25..+40 m (Geoid undulation N)
    const HVal = hVal - nVal; // Orthometric height H = h - N

    // Vertical mapping at probe x0 = 400 (Exaggerated vertical scale: 1.55 px/m, Ellipsoid baseline y = 340)
    const x0 = 400;
    const yEll0 = 335;
    const pxPerM = 1.45;
    const yGeo0 = yEll0 - nVal * pxPerM;
    const ySurf0 = yEll0 - hVal * pxPerM;

    // Curves across x = 60..740
    const ellY = (x) => yEll0 + ((x - x0) * (x - x0)) / 4200;
    const geoY = (x) => ellY(x) - nVal * pxPerM - 10 * Math.sin((x - x0) / 85);
    const surfY = (x) => ellY(x) - hVal * pxPerM + 18 * Math.sin((x - x0) / 70) * Math.cos((x - x0) / 130);

    const makePath = (fn) => {
      let d = '';
      for (let x = 60; x <= 740; x += 12) {
        d += `${x === 60 ? 'M' : 'L'} ${x} ${fn(x).toFixed(1)} `;
      }
      return d;
    };

    const yEll = ellY(x0);
    const yGeo = geoY(x0);
    const ySurf = surfY(x0);

    // Three clean, non-overlapping vertical dimension segments:
    // Left (x0 - 52): h (Ellipsoid -> Surface)
    // Right-top (x0 + 42): H (Geoid -> Surface)
    // Right-bottom (x0 + 42): N (Ellipsoid -> Geoid)
    const xHleft = x0 - 54;
    const xRight = x0 + 46;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="大地測量學參考橢球面、大地水準面與自然地表三層剖面，精確標示 h、N、H 與 H=h-N 關係">
      ${svgDefs()}
      <!-- Step 0: Reference Ellipsoid (GRS80) -->
      <g opacity="${stepOpacity(0, stepIdx)}">
        <path d="${makePath(ellY)}" fill="none" stroke="#1d4ed8" stroke-width="3.2"/>
        <text x="72" y="${(ellY(80) + 22).toFixed(1)}" fill="#1d4ed8" font-size="13" font-weight="800">參考橢球面（GRS80 / TWD97，幾何計算面）</text>
        ${svgBadge(96, ellY(96) + 38, 0, stepIdx === 0)}
      </g>

      <!-- Step 1: Geoid + Natural Surface + EXACT h, N, H three segments -->
      <g opacity="${stepOpacity(1, stepIdx)}">
        <!-- Geoid -->
        <path d="${makePath(geoY)}" fill="none" stroke="#15803d" stroke-width="3" stroke-dasharray="9 5"/>
        <text x="72" y="${(geoY(80) - 10).toFixed(1)}" fill="#15803d" font-size="13" font-weight="800">大地水準面（Geoid / TWVD2001，H = 0）</text>
        <!-- Surface Topography -->
        <path d="${makePath(surfY)} L 740 460 L 60 460 Z" fill="rgba(120,53,15,0.08)"/>
        <path d="${makePath(surfY)}" fill="none" stroke="#78350f" stroke-width="3"/>
        <text x="72" y="${(surfY(80) - 12).toFixed(1)}" fill="#78350f" font-size="13" font-weight="800">自然地表地形（點 P）</text>

        <!-- Vertical Plumb Line at x0 -->
        <line x1="${x0}" y1="${ySurf.toFixed(1)}" x2="${x0}" y2="${Math.max(yEll, yGeo).toFixed(1)}" stroke="#0f172a" stroke-width="1.6" stroke-dasharray="4 3"/>
        <circle cx="${x0}" cy="${ySurf.toFixed(1)}" r="5.5" fill="#dc2626"/>
        <circle cx="${x0}" cy="${yGeo.toFixed(1)}" r="5" fill="#15803d"/>
        <circle cx="${x0}" cy="${yEll.toFixed(1)}" r="5" fill="#1d4ed8"/>

        <!-- Horizontal extension guide lines -->
        <line x1="${xHleft - 8}" y1="${ySurf.toFixed(1)}" x2="${xRight + 10}" y2="${ySurf.toFixed(1)}" stroke="#78350f" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="${x0}" y1="${yGeo.toFixed(1)}" x2="${xRight + 10}" y2="${yGeo.toFixed(1)}" stroke="#15803d" stroke-width="1" stroke-dasharray="3 3"/>
        <line x1="${xHleft - 8}" y1="${yEll.toFixed(1)}" x2="${xRight + 10}" y2="${yEll.toFixed(1)}" stroke="#1d4ed8" stroke-width="1" stroke-dasharray="3 3"/>

        <!-- Segment h: Ellipsoid -> Surface (Blue) -->
        <line x1="${xHleft}" y1="${yEll.toFixed(1)}" x2="${xHleft}" y2="${ySurf.toFixed(1)}" stroke="#1d4ed8" stroke-width="2.8" marker-start="url(#arr-blue)" marker-end="url(#arr-blue)"/>
        <rect x="${xHleft - 115}" y="${((yEll + ySurf) / 2 - 14).toFixed(1)}" width="106" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#1d4ed8"/>
        <text x="${xHleft - 62}" y="${((yEll + ySurf) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#1d4ed8" font-size="12.5" font-weight="800">h = ${hVal.toFixed(1)} m</text>

        <!-- Segment H: Geoid -> Surface (Red) -->
        <line x1="${xRight}" y1="${yGeo.toFixed(1)}" x2="${xRight}" y2="${ySurf.toFixed(1)}" stroke="#dc2626" stroke-width="2.8" marker-start="url(#arr-red)" marker-end="url(#arr-red)"/>
        <rect x="${xRight + 10}" y="${((yGeo + ySurf) / 2 - 14).toFixed(1)}" width="128" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#dc2626"/>
        <text x="${xRight + 74}" y="${((yGeo + ySurf) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="800">正高 H = ${HVal.toFixed(1)} m</text>

        <!-- Segment N: Ellipsoid -> Geoid (Green) -->
        ${Math.abs(nVal) >= 1 ? `
          <line x1="${xRight}" y1="${yEll.toFixed(1)}" x2="${xRight}" y2="${yGeo.toFixed(1)}" stroke="#15803d" stroke-width="2.8" marker-start="url(#arr-green)" marker-end="url(#arr-green)"/>
        ` : ''}
        <rect x="${xRight + 10}" y="${((yEll + yGeo) / 2 - 14).toFixed(1)}" width="142" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#15803d"/>
        <text x="${xRight + 81}" y="${((yEll + yGeo) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#15803d" font-size="12.5" font-weight="800">起伏 N = ${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)} m</text>

        ${svgBadge(x0, ySurf - 26, 1, stepIdx === 1)}
      </g>

      <!-- Step 2: Control Reduction Box -->
      <g opacity="${stepOpacity(2, stepIdx)}">
        <rect x="20" y="18" width="230" height="50" rx="8" fill="rgba(15,21,32,0.88)" stroke="#a78bfa" stroke-width="1.5"/>
        <text x="52" y="40" fill="#e9d5ff" font-size="12" font-weight="800">橢球面化算＋TM2 投影</text>
        <text x="52" y="58" fill="#cbd5e1" font-size="11.5">D_圖 = D_實 (1 − H/R) · k</text>
        ${svgBadge(34, 43, 2, stepIdx === 2)}
      </g>

      <!-- Step 3: Gravity Anomaly -> Geoid N -->
      <g opacity="${stepOpacity(3, stepIdx)}">
        <line x1="635" y1="${(geoY(635) - 55).toFixed(1)}" x2="635" y2="${(geoY(635) - 4).toFixed(1)}" stroke="#b45309" stroke-width="2.4" marker-end="url(#arr-amber)"/>
        <text x="598" y="${(geoY(635) - 64).toFixed(1)}" fill="#b45309" font-size="12" font-weight="800">重力異常 Δg → Stokes 求 N</text>
        ${svgBadge(635, geoY(635) - 86, 3, stepIdx === 3)}
      </g>

      <!-- Step 4: GNSS Satellite measuring h -->
      <g opacity="${stepOpacity(4, stepIdx)}">
        <rect x="378" y="24" width="44" height="14" rx="3" fill="#1d4ed8"/>
        <rect x="360" y="27" width="16" height="8" fill="#7dd3fc"/>
        <rect x="424" y="27" width="16" height="8" fill="#7dd3fc"/>
        <line x1="400" y1="38" x2="${x0}" y2="${ySurf.toFixed(1)}" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="6 4"/>
        <text x="448" y="36" fill="#1d4ed8" font-size="12.5" font-weight="800">GNSS 測得橢球高 h → 扣模式 N 得 H</text>
        ${svgBadge(342, 31, 4, stepIdx === 4)}
      </g>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：曲率與垂直起伏（h、N、H）採誇大示意以便分辨三層幾何對應；當 N &gt; 0 時大地水準面高於橢球面（臺灣多為 +15～+28 m）。</text>
    </svg>`;

    const formulaLatex = `$$H = h - N = ${hVal.toFixed(1)} - (${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)}) = ${HVal.toFixed(1)}\\text{ m}$$`;
    const readout = `橢球高 h = ${hVal.toFixed(1)} m ｜ 大地起伏 N = ${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)} m ｜ 正高 H = h − N = ${HVal.toFixed(1)} m（${nVal >= 0 ? 'Geoid 在橢球面之上' : 'Geoid 在橢球面之下'}）`;
    return { svg, formulaLatex, readout };
  }

  // ---------- Subject 4: PHO 航空測量學 (標 p1/p2/f/B/重疊區，共線光線逐步繪製，改航高算比例尺與 GSD) ----------
  function renderPHO(stepIdx, localT, state) {
    const H = state.H; // 200..2000 m
    const fMm = 50; // mm
    const pUm = 5; // μm
    const scaleDenom = Math.round(H / (fMm / 1000)); // M = H / f
    const gsdCm = ((pUm * 1e-6 * H) / (fMm * 1e-3)) * 100; // cm

    // Visual mapping: H from 200..2000 -> camY from 210 down to 112 (keeps clear of top HUD)
    const camY = 210 - ((H - 200) / 1800) * 98;
    const imgY = camY + 58; // focal length f visual representation
    const groundY = 395;
    const o1x = 245, o2x = 515; // Baseline B
    const Px = 392, Py = 372; // Ground 3D point P

    // Exact collinear intersection of O1->P and O2->P with image plane y = imgY
    const t1 = (imgY - camY) / (Py - camY);
    const p1x = o1x + (Px - o1x) * t1;
    const p2x = o2x + (Px - o2x) * t1;

    // Ground coverage of each 60% overlapping photo (half-width on image plane = 68 px)
    const halfImg = 68;
    const gFactor = (groundY - camY) / (imgY - camY);
    const g1L = o1x - halfImg * gFactor, g1R = o1x + halfImg * gFactor;
    const g2L = o2x - halfImg * gFactor, g2R = o2x + halfImg * gFactor;
    const ovL = Math.max(g1L, g2L), ovR = Math.min(g1R, g2R);

    const rayProg = stepIdx < 2 ? 0 : (stepIdx === 2 ? Math.max(0.2, localT) : 1);
    const r1x = o1x + (Px - o1x) * rayProg, r1y = camY + (Py - camY) * rayProg;
    const r2x = o2x + (Px - o2x) * rayProg, r2y = camY + (Py - camY) * rayProg;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="航空測量學雙攝站基線 B、焦距 f、像點 p1/p2、重疊區與共線光線交會示意">
      ${svgDefs()}
      <!-- Ground profile -->
      <path d="M 40 405 Q 230 390 392 372 T 760 400 L 760 460 L 40 460 Z" fill="rgba(45,71,57,0.14)"/>
      <path d="M 40 405 Q 230 390 392 372 T 760 400" fill="none" stroke="#2d4739" stroke-width="2.6"/>

      <!-- Step 0: Camera O1, Focal Length f, Image Plane 1 -->
      <g opacity="${stepOpacity(0, stepIdx)}">
        <rect x="${o1x - 18}" y="${(camY - 12).toFixed(1)}" width="36" height="16" rx="3" fill="#0f172a"/>
        <circle cx="${o1x}" cy="${camY.toFixed(1)}" r="4.5" fill="#ffd166"/>
        <text x="${o1x - 36}" y="${(camY - 18).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">攝站 O<tspan dy="3" font-size="9.5">1</tspan></text>
        <!-- Image plane 1 -->
        <line x1="${o1x - halfImg}" y1="${imgY.toFixed(1)}" x2="${o1x + halfImg}" y2="${imgY.toFixed(1)}" stroke="#d97706" stroke-width="3.5"/>
        <!-- Focal length f callout -->
        <line x1="${o1x - 52}" y1="${camY.toFixed(1)}" x2="${o1x - 52}" y2="${imgY.toFixed(1)}" stroke="#b45309" stroke-width="2" marker-start="url(#arr-amber)" marker-end="url(#arr-amber)"/>
        <text x="${o1x - 95}" y="${((camY + imgY) / 2 + 4).toFixed(1)}" fill="#b45309" font-size="12.5" font-weight="800">焦距 f</text>
        ${svgBadge(o1x - 72, camY - 6, 0, stepIdx === 0)}
      </g>

      <!-- Step 1: Second Camera O2, Baseline B & 60% Overlap Zone -->
      <g opacity="${stepOpacity(1, stepIdx)}">
        <line x1="${o1x}" y1="${camY.toFixed(1)}" x2="${o2x}" y2="${camY.toFixed(1)}" stroke="#1d4ed8" stroke-width="2.2" marker-start="url(#arr-blue)" marker-end="url(#arr-blue)"/>
        <text x="${(o1x + o2x) / 2 - 42}" y="${(camY - 10).toFixed(1)}" fill="#1d4ed8" font-size="13" font-weight="800">攝影基線 B</text>
        <rect x="${o2x - 18}" y="${(camY - 12).toFixed(1)}" width="36" height="16" rx="3" fill="#0f172a"/>
        <circle cx="${o2x}" cy="${camY.toFixed(1)}" r="4.5" fill="#ffd166"/>
        <text x="${o2x - 14}" y="${(camY - 18).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">攝站 O<tspan dy="3" font-size="9.5">2</tspan></text>
        <line x1="${o2x - halfImg}" y1="${imgY.toFixed(1)}" x2="${o2x + halfImg}" y2="${imgY.toFixed(1)}" stroke="#d97706" stroke-width="3.5"/>
        <!-- Field-of-view cones -->
        <polygon points="${o1x},${camY.toFixed(1)} ${Math.max(30, g1L).toFixed(1)},${groundY} ${Math.min(770, g1R).toFixed(1)},${groundY}" fill="rgba(29,78,216,0.06)" stroke="rgba(29,78,216,0.28)" stroke-dasharray="4 4"/>
        <polygon points="${o2x},${camY.toFixed(1)} ${Math.max(30, g2L).toFixed(1)},${groundY} ${Math.min(770, g2R).toFixed(1)},${groundY}" fill="rgba(21,128,61,0.06)" stroke="rgba(21,128,61,0.28)" stroke-dasharray="4 4"/>
        <!-- Overlap shaded band -->
        ${ovR > ovL ? `
          <rect x="${Math.max(40, ovL).toFixed(1)}" y="${groundY - 10}" width="${Math.max(10, Math.min(760, ovR) - Math.max(40, ovL)).toFixed(1)}" height="18" fill="rgba(234,179,8,0.45)" stroke="#b45309" stroke-width="1.4"/>
          <text x="${((Math.max(40, ovL) + Math.min(760, ovR)) / 2).toFixed(1)}" y="${groundY + 24}" text-anchor="middle" fill="#b45309" font-size="12.5" font-weight="800">立體重疊區（約 60% 前後重疊）</text>
        ` : ''}
        <!-- Flight height H dimension -->
        <line x1="728" y1="${camY.toFixed(1)}" x2="728" y2="${groundY}" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-dark)" marker-end="url(#arr-dark)"/>
        <text x="736" y="${((camY + groundY) / 2).toFixed(1)}" fill="#0f172a" font-size="12.5" font-weight="800">H=${H}m</text>
        ${svgBadge((o1x + o2x) / 2, camY - 28, 1, stepIdx === 1)}
      </g>

      <!-- Step 2: Collinear Rays O1->p1->P & O2->p2->P -->
      <g opacity="${stepOpacity(2, stepIdx)}">
        <line x1="${o1x}" y1="${camY.toFixed(1)}" x2="${r1x.toFixed(1)}" y2="${r1y.toFixed(1)}" stroke="#dc2626" stroke-width="2.6"/>
        <line x1="${o2x}" y1="${camY.toFixed(1)}" x2="${r2x.toFixed(1)}" y2="${r2y.toFixed(1)}" stroke="#15803d" stroke-width="2.6"/>
        <circle cx="${p1x.toFixed(1)}" cy="${imgY.toFixed(1)}" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.4"/>
        <text x="${(p1x + 8).toFixed(1)}" y="${(imgY - 7).toFixed(1)}" fill="#dc2626" font-size="12.5" font-weight="800">像點 p<tspan dy="3" font-size="9.5">1</tspan></text>
        <circle cx="${p2x.toFixed(1)}" cy="${imgY.toFixed(1)}" r="5" fill="#15803d" stroke="#fff" stroke-width="1.4"/>
        <text x="${(p2x - 42).toFixed(1)}" y="${(imgY - 7).toFixed(1)}" fill="#15803d" font-size="12.5" font-weight="800">像點 p<tspan dy="3" font-size="9.5">2</tspan></text>
        ${rayProg >= 0.95 ? `
          <circle cx="${Px}" cy="${Py}" r="6.5" fill="#dc2626" stroke="#ffd166" stroke-width="2"/>
          <text x="${Px - 45}" y="${Py - 12}" fill="#dc2626" font-size="13" font-weight="800">物點 P(X,Y,Z)</text>
        ` : ''}
        ${svgBadge(Px + 56, Py - 22, 2, stepIdx === 2)}
      </g>

      <!-- Step 3: Scale & GSD Live HUD -->
      <g opacity="${stepOpacity(3, stepIdx)}">
        <rect x="20" y="18" width="232" height="72" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
        <text x="34" y="40" fill="#34d399" font-size="12.5" font-weight="800">即時像片比例尺與 GSD</text>
        <text x="34" y="60" fill="#f3efe6" font-size="12.5">比例尺 = 1 : ${scaleDenom.toLocaleString()}</text>
        <text x="34" y="80" fill="#ffd166" font-size="12.5">GSD = ${gsdCm.toFixed(1)} cm（p=5μm, f=50mm）</text>
        ${svgBadge(266, 48, 3, stepIdx === 3)}
      </g>

      <!-- Step 4: Remote Sensing Multispectral & Accuracy -->
      <g opacity="${stepOpacity(4, stepIdx)}">
        <rect x="530" y="18" width="248" height="46" rx="8" fill="rgba(15,21,32,0.88)" stroke="#7dd3fc" stroke-width="1.4"/>
        <text x="556" y="46" fill="#7dd3fc" font-size="12" font-weight="700">多光譜 NDVI 與混淆矩陣 Kappa 評估</text>
        ${svgBadge(540, 41, 4, stepIdx === 4)}
      </g>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：像片面與焦距 f 依示意比例放大繪製以利標示 p<tspan dy="2" font-size="9">1</tspan><tspan dy="-2">、p</tspan><tspan dy="2" font-size="9">2</tspan><tspan dy="-2">；比例尺與 GSD 依嚴密公式即時計算。</tspan></text>
    </svg>`;

    const formulaLatex = `$$S = \\frac{f}{H} = \\frac{0.05}{${H}} = \\frac{1}{${scaleDenom.toLocaleString()}}, \\qquad \\text{GSD} = \\frac{p \\cdot H}{f} = \\frac{5\\,\\mu\\text{m} \\times ${H}\\text{ m}}{50\\text{ mm}} = ${gsdCm.toFixed(1)}\\text{ cm}$$`;
    const readout = `相對航高 H = ${H} m ｜ 焦距 f = 50 mm ｜ 像元 p = 5 μm ｜ 像片比例尺 1:${scaleDenom.toLocaleString()} ｜ 地面解析度 GSD = ${gsdCm.toFixed(1)} cm`;
    return { svg, formulaLatex, readout };
  }

  // ---------- Subject 5: GIS 地理資訊系統 (四層真實填入道路/水系/建物/DEM，疊合分析逐步顯示，開關圖層) ----------
  function renderGIS(stepIdx, localT, state) {
    const on = state.layers; // { road, water, bldg, dem }
    const activeCount = Object.values(on).filter(Boolean).length;

    // Helper: isometric parallelogram projection (u, v in 0..1) -> (x, y) centered on layer base y0
    const iso = (u, v, y0) => [
      180 + u * 270 + v * 125,
      y0 - u * 28 + v * 52
    ];
    const polyPts = (coords, y0) => coords.map(([u, v]) => iso(u, v, y0).map((n) => n.toFixed(1)).join(',')).join(' ');

    const layerDefs = [
      { key: 'road', name: '① 道路網層 (Road)', y0: 78, fill: 'rgba(239,68,68,0.08)', stroke: '#dc2626', step: 1 },
      { key: 'water', name: '② 水系＋50m 環域', y0: 152, fill: 'rgba(29,78,216,0.08)', stroke: '#1d4ed8', step: 1 },
      { key: 'bldg', name: '③ 建物宗地層 (Building)', y0: 226, fill: 'rgba(217,119,6,0.09)', stroke: '#b45309', step: 1 },
      { key: 'dem', name: '④ DEM 高程網格層', y0: 300, fill: 'rgba(21,128,61,0.09)', stroke: '#15803d', step: 1 }
    ];

    // Building polygons in (u,v): 3 inside river buffer (near u=0.45..0.62), 3 outside
    const bldgs = [
      { pts: [[0.14, 0.18], [0.26, 0.18], [0.26, 0.36], [0.14, 0.36]], risk: false },
      { pts: [[0.18, 0.58], [0.30, 0.58], [0.30, 0.78], [0.18, 0.78]], risk: false },
      { pts: [[0.44, 0.22], [0.56, 0.22], [0.56, 0.40], [0.44, 0.40]], risk: true },
      { pts: [[0.47, 0.52], [0.59, 0.52], [0.59, 0.72], [0.47, 0.72]], risk: true },
      { pts: [[0.58, 0.38], [0.68, 0.38], [0.68, 0.54], [0.58, 0.54]], risk: true },
      { pts: [[0.76, 0.20], [0.88, 0.20], [0.88, 0.42], [0.76, 0.42]], risk: false }
    ];

    const drawFeatures = (key, y0) => {
      if (key === 'road') {
        const p1 = iso(0.08, 0.48, y0), p2 = iso(0.92, 0.48, y0);
        const p3 = iso(0.36, 0.08, y0), p4 = iso(0.36, 0.92, y0);
        const p5 = iso(0.72, 0.08, y0), p6 = iso(0.72, 0.92, y0);
        return `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#dc2626" stroke-width="2.6"/>
                <line x1="${p3[0]}" y1="${p3[1]}" x2="${p4[0]}" y2="${p4[1]}" stroke="#dc2626" stroke-width="2.2"/>
                <line x1="${p5[0]}" y1="${p5[1]}" x2="${p6[0]}" y2="${p6[1]}" stroke="#dc2626" stroke-width="2.2"/>
                <circle cx="${iso(0.36, 0.48, y0)[0]}" cy="${iso(0.36, 0.48, y0)[1]}" r="3.5" fill="#ffd166" stroke="#dc2626"/>
                <circle cx="${iso(0.72, 0.48, y0)[0]}" cy="${iso(0.72, 0.48, y0)[1]}" r="3.5" fill="#ffd166" stroke="#dc2626"/>`;
      }
      if (key === 'water') {
        const buf = [[0.40, 0.05], [0.66, 0.05], [0.62, 0.95], [0.36, 0.95]];
        const r1 = iso(0.53, 0.05, y0), r2 = iso(0.49, 0.95, y0);
        return `<polygon points="${polyPts(buf, y0)}" fill="rgba(56,189,248,0.28)" stroke="#0284c7" stroke-width="1.4" stroke-dasharray="4 3"/>
                <line x1="${r1[0]}" y1="${r1[1]}" x2="${r2[0]}" y2="${r2[1]}" stroke="#1d4ed8" stroke-width="4.5" stroke-linecap="round"/>`;
      }
      if (key === 'bldg') {
        return bldgs.map((b) =>
          `<polygon points="${polyPts(b.pts, y0)}" fill="${b.risk && stepIdx >= 2 && on.water ? 'rgba(220,38,38,0.55)' : 'rgba(245,158,11,0.45)'}" stroke="${b.risk && stepIdx >= 2 && on.water ? '#991b1b' : '#b45309'}" stroke-width="1.6"/>`
        ).join('');
      }
      if (key === 'dem') {
        let cells = '';
        const cols = ['#86efac', '#4ade80', '#22c55e', '#16a34a', '#a3e635'];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            const u0 = 0.08 + c * 0.21, v0 = 0.1 + r * 0.27;
            cells += `<polygon points="${polyPts([[u0, v0], [u0 + 0.2, v0], [u0 + 0.2, v0 + 0.25], [u0, v0 + 0.25]], y0)}" fill="${cols[(r + c) % cols.length]}" fill-opacity="0.48" stroke="#15803d" stroke-width="0.9"/>`;
          }
        }
        return cells;
      }
      return '';
    };

    const yOut = 382;
    const riskCount = (on.bldg && on.water) ? 3 : 0;
    const roadCross = (on.road && on.water) ? 1 : 0;
    const lowElevFlag = on.dem ? '含低窪高程濾除' : '未套疊高程';

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="地理資訊系統四層圖層道路、水系環域、建物、DEM 與逐步疊合分析示意">
      ${svgDefs()}
      <!-- Four Stacked Isometric Layers -->
      ${layerDefs.map((ly) => {
        const enabled = on[ly.key];
        const op = enabled ? (stepIdx === 0 ? 0.72 : 1) : 0.14;
        return `<g opacity="${op}">
          <polygon points="${polyPts([[0, 0], [1, 0], [1, 1], [0, 1]], ly.y0)}" fill="${ly.fill}" stroke="${ly.stroke}" stroke-width="${enabled ? 2 : 1.2}"/>
          ${enabled && stepIdx >= 1 ? drawFeatures(ly.key, ly.y0) : ''}
          <text x="20" y="${ly.y0 + 20}" fill="${enabled ? ly.stroke : '#94a3b8'}" font-size="12.5" font-weight="800">${ly.name}</text>
        </g>`;
      }).join('')}

      <!-- Projection Drop Lines when step >= 2 -->
      <g opacity="${stepOpacity(2, stepIdx)}">
        ${[[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => {
          const top = iso(u, v, 78), bot = iso(u, v, yOut);
          return `<line x1="${top[0].toFixed(1)}" y1="${top[1].toFixed(1)}" x2="${bot[0].toFixed(1)}" y2="${bot[1].toFixed(1)}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 4"/>`;
        }).join('')}
        ${svgBadge(620, 210, 2, stepIdx === 2)}
        <text x="638" y="214" fill="#0f172a" font-size="12.5" font-weight="800">Buffer + Intersect 疊合</text>
      </g>

      <!-- Step 3: Combined Overlay Result Layer at Bottom -->
      <g opacity="${stepOpacity(3, stepIdx)}">
        <polygon points="${polyPts([[0, 0], [1, 0], [1, 1], [0, 1]], yOut)}" fill="rgba(15,21,32,0.08)" stroke="#0f172a" stroke-width="2.6"/>
        ${on.dem ? drawFeatures('dem', yOut) : ''}
        ${on.water ? drawFeatures('water', yOut) : ''}
        ${on.road ? drawFeatures('road', yOut) : ''}
        ${on.bldg ? drawFeatures('bldg', yOut) : ''}
        <text x="20" y="${yOut + 18}" fill="#0f172a" font-size="13" font-weight="800">疊合決策結果層</text>
        ${svgBadge(620, yOut + 8, 3, stepIdx === 3)}
        <text x="638" y="${yOut + 12}" fill="#dc2626" font-size="12.5" font-weight="800">警戒區建物：${riskCount} 棟</text>
      </g>

      <!-- Step 0 & Step 4 badges -->
      ${svgBadge(145, 42, 0, stepIdx === 0)}
      ${svgBadge(620, 128, 1, stepIdx === 1)}
      <g opacity="${stepOpacity(4, stepIdx)}">
        <rect x="605" y="24" width="176" height="58" rx="8" fill="rgba(15,21,32,0.9)" stroke="#f472b6" stroke-width="1.4"/>
        <text x="634" y="47" fill="#f472b6" font-size="12" font-weight="800">R-tree 空間索引</text>
        <text x="620" y="68" fill="#e2e8f0" font-size="11.5">WMS / WMTS / WFS 發布</text>
        ${svgBadge(618, 42, 4, stepIdx === 4)}
      </g>
    </svg>`;

    const activeExpr = [
      on.road ? '\\text{Road}' : null,
      on.water ? '\\text{Buffer}(\\text{River}, 50\\text{m})' : null,
      on.bldg ? '\\text{Building}' : null,
      on.dem ? '\\text{DEM}_{<15\\text{m}}' : null
    ].filter(Boolean).join(' \\cap ') || '\\varnothing';

    const formulaLatex = `$$\\text{Result} = ${activeExpr} \\implies \\text{風險建物} = ${riskCount}\\text{ 棟},\\; \\text{跨河路口} = ${roadCross}\\text{ 處}$$`;
    const readout = `已啟用 ${activeCount}/4 層 ｜ 50m 河川環域交集風險建物：${riskCount} 棟 ｜ 跨河受影響路段：${roadCross} 處 ｜ ${lowElevFlag}`;
    return { svg, formulaLatex, readout };
  }

  // ---------- Subject 6: CAR 製圖學 (中央經線 k0=0.9999 微縮、經緯線標籤、誇大註明、互動改經度) ----------
  function renderCAR(stepIdx, localT, state) {
    const lon = state.lon; // 119.5..122.5 °E
    const lat = 23.5; // °N
    const k0 = 0.9999;
    const R = 6371.0; // km
    const dLon = lon - 121.0;
    const xKm = dLon * 111.32 * Math.cos((lat * Math.PI) / 180);
    const k = k0 * (1 + (xKm * xKm) / (2 * R * R));
    const ppm = (k - 1) * 1e6;
    const gammaDeg = dLon * Math.sin((lat * Math.PI) / 180);

    // Exaggerate (k - 1) by 1500x so k0=0.9999 (-100 ppm -> -15%) is visibly smaller than k=1.0000!
    const baseR = 24;
    const tissotR = (kVal) => Math.max(10, baseR * (1 + (kVal - 1) * 1500));

    // Right map box: x 375..755 (lon 119..123 => 95 px/deg), y 95..355 (lat 25..22)
    const lonToX = (l) => 375 + (l - 119) * 95;
    const probeX = lonToX(lon);
    const probeY = 225;
    const rProbe = tissotR(k);

    const kAt = (l) => {
      const dx = (l - 121) * 111.32 * Math.cos((lat * Math.PI) / 180);
      return k0 * (1 + (dx * dx) / (2 * R * R));
    };

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="製圖學地球經緯網格與臺灣 TM2 投影 Tissot 變形圓示意，中央經線 121°E 尺度因子 0.9999 微縮">
      ${svgDefs()}
      <!-- Step 0: Cartographic Scale Header -->
      <g opacity="${stepOpacity(0, stepIdx)}">
        <rect x="20" y="16" width="275" height="46" rx="8" fill="rgba(15,21,32,0.9)" stroke="#fb923c" stroke-width="1.5"/>
        <text x="50" y="44" fill="#ffd166" font-size="12.5" font-weight="800">地圖投影：球面(φ,λ) → TM2 平面(E,N)</text>
        ${svgBadge(34, 39, 0, stepIdx === 0)}
      </g>

      <!-- Step 1: Earth Ellipsoid Graticule with Lat/Lon Labels -->
      <g opacity="${stepOpacity(1, stepIdx)}">
        <circle cx="165" cy="225" r="112" fill="rgba(29,78,216,0.08)" stroke="#1d4ed8" stroke-width="2.4"/>
        ${[-60, -25, 0, 25, 60].map((rx) =>
          `<ellipse cx="165" cy="225" rx="${Math.abs(rx) || 1}" ry="112" fill="none" stroke="rgba(29,78,216,0.45)" stroke-width="${rx === 0 ? 2 : 1.2}"/>`
        ).join('')}
        ${[-55, 0, 55].map((dy) =>
          `<line x1="${(165 - Math.sqrt(112 * 112 - dy * dy)).toFixed(1)}" y1="${225 + dy}" x2="${(165 + Math.sqrt(112 * 112 - dy * dy)).toFixed(1)}" y2="${225 + dy}" stroke="rgba(29,78,216,0.45)" stroke-width="1.2"/>`
        ).join('')}
        <text x="148" y="106" fill="#1d4ed8" font-size="11.5" font-weight="800">121°E</text>
        <text x="279" y="174" fill="#1d4ed8" font-size="11">25°N</text>
        <text x="281" y="229" fill="#1d4ed8" font-size="11" font-weight="700">23.5°N</text>
        <text x="279" y="284" fill="#1d4ed8" font-size="11">22°N</text>
        <text x="115" y="360" fill="#0f172a" font-size="13" font-weight="800">參考橢球面 (GRS80)</text>
        ${svgBadge(76, 130, 1, stepIdx === 1)}
      </g>

      <!-- Step 2: TM2 Projection Frame & Central Meridian 121°E -->
      <g opacity="${stepOpacity(2, stepIdx)}">
        <text x="322" y="232" fill="#d97706" font-size="28" font-weight="800">→</text>
        <rect x="375" y="95" width="380" height="260" fill="rgba(255,255,255,0.65)" stroke="#0f172a" stroke-width="2.2"/>
        <!-- Meridians 119..123 -->
        ${[119, 120, 121, 122, 123].map((l) => {
          const x = lonToX(l);
          const isCM = l === 121;
          return `<line x1="${x}" y1="95" x2="${x}" y2="355" stroke="${isCM ? '#dc2626' : 'rgba(29,78,216,0.35)'}" stroke-width="${isCM ? 2.6 : 1.2}"/>
                  <text x="${x}" y="86" text-anchor="middle" fill="${isCM ? '#dc2626' : '#334155'}" font-size="12" font-weight="${isCM ? '800' : '600'}">${l}°E</text>`;
        }).join('')}
        <!-- Parallels 25N, 23.5N, 22N -->
        ${[[25, 135], [23.5, 225], [22, 315]].map(([la, y]) => `
          <line x1="375" y1="${y}" x2="755" y2="${y}" stroke="rgba(29,78,216,0.35)" stroke-width="1.2"/>
          <text x="761" y="${y + 4}" fill="#334155" font-size="11">${la}°N</text>
        `).join('')}
        <!-- Secant zero-distortion lines (k=1.0000 at ±0.88°) -->
        <line x1="${lonToX(120.12).toFixed(1)}" y1="95" x2="${lonToX(120.12).toFixed(1)}" y2="355" stroke="#15803d" stroke-width="1.5" stroke-dasharray="5 4"/>
        <line x1="${lonToX(121.88).toFixed(1)}" y1="95" x2="${lonToX(121.88).toFixed(1)}" y2="355" stroke="#15803d" stroke-width="1.5" stroke-dasharray="5 4"/>
        <text x="${lonToX(121.88).toFixed(1)}" y="374" text-anchor="middle" fill="#15803d" font-size="11" font-weight="700">k=1.0000 割線</text>
        <text x="${lonToX(121).toFixed(1)}" y="388" text-anchor="middle" fill="#dc2626" font-size="11.5" font-weight="800">中央經線 k<tspan dy="2" font-size="9">0</tspan><tspan dy="-2">=0.9999</tspan></text>
        ${svgBadge(565, 52, 2, stepIdx === 2)}
      </g>

      <!-- Step 3: Reference Tissot Circles (k0=0.9999 SHRUNK!) + Interactive Probe Circle -->
      <g opacity="${stepOpacity(3, stepIdx)}">
        <!-- Reference unit circle (k=1.0000 dashed) at 121°E to visibly prove k0=0.9999 is smaller -->
        <circle cx="${lonToX(121)}" cy="225" r="${baseR}" fill="none" stroke="#64748b" stroke-width="1.4" stroke-dasharray="3 3"/>
        <circle cx="${lonToX(121)}" cy="225" r="${tissotR(k0).toFixed(1)}" fill="rgba(220,38,38,0.18)" stroke="#dc2626" stroke-width="2"/>
        <text x="${lonToX(121)}" y="264" text-anchor="middle" fill="#dc2626" font-size="11" font-weight="800">0.9999 (微縮)</text>

        <!-- Reference circles at 119.5°E and 122.5°E -->
        ${[119.5, 122.5].map((l) => {
          const kv = kAt(l), rv = tissotR(kv), x = lonToX(l);
          return `<circle cx="${x}" cy="225" r="${baseR}" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="3 3"/>
                  <circle cx="${x}" cy="225" r="${rv.toFixed(1)}" fill="rgba(29,78,216,0.14)" stroke="#1d4ed8" stroke-width="1.8"/>
                  <text x="${x}" y="266" text-anchor="middle" fill="#1d4ed8" font-size="10.5" font-weight="700">${kv.toFixed(5)}</text>`;
        }).join('')}

        <!-- Interactive Probe Tissot Circle at user-selected longitude -->
        <circle cx="${probeX.toFixed(1)}" cy="${probeY}" r="${baseR}" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="${probeX.toFixed(1)}" cy="${probeY}" r="${rProbe.toFixed(1)}" fill="rgba(234,179,8,0.38)" stroke="#b45309" stroke-width="2.8"/>
        <circle cx="${probeX.toFixed(1)}" cy="${probeY}" r="3.5" fill="#0f172a"/>
        <text x="${probeX.toFixed(1)}" y="${(probeY - rProbe - 8).toFixed(1)}" text-anchor="middle" fill="#b45309" font-size="12" font-weight="800">${lon.toFixed(1)}°E: k=${k.toFixed(5)}</text>
        ${svgBadge(probeX, probeY + 52, 3, stepIdx === 3)}
      </g>

      <!-- Step 4 & Step 5 Info Pills -->
      <g opacity="${stepOpacity(4, stepIdx)}">
        <rect x="20" y="388" width="320" height="36" rx="7" fill="rgba(251,146,60,0.16)" stroke="#d97706" stroke-width="1.4"/>
        <text x="48" y="411" fill="#9a3412" font-size="12" font-weight="800">編製概約化（簡化/融合/錯位）＋視覺變數配色</text>
        ${svgBadge(32, 406, 4, stepIdx === 4)}
      </g>
      <g opacity="${stepOpacity(5, stepIdx)}">
        <rect x="360" y="388" width="420" height="36" rx="7" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.4"/>
        <text x="388" y="411" fill="#7dd3fc" font-size="12" font-weight="700">數值製圖：Douglas-Peucker 簡化 ＋ 向量圖磚 (MVT) 多尺度</text>
        ${svgBadge(372, 406, 5, stepIdx === 5)}
      </g>

      <text x="18" y="446" fill="#475569" font-size="11.5">註：虛線圓為無變形基準 k=1.0000；實線 Tissot 圓將尺度差異 (k−1) 放大 1500 倍誇大示意，實際中央經線 121°E 縮尺為 −100 ppm。</text>
    </svg>`;

    const formulaLatex = `$$k \\approx k_0\\!\\left(1 + \\frac{x^2}{2R^2}\\right) = ${k.toFixed(6)}\\;(${ppm >= 0 ? '+' : ''}${ppm.toFixed(1)}\\text{ ppm}), \\quad \\gamma = \\Delta\\lambda\\sin\\varphi = ${gammaDeg >= 0 ? '+' : ''}${gammaDeg.toFixed(2)}^\\circ$$`;
    const readout = `測點經度 λ = ${lon.toFixed(1)}°E（φ=23.5°N）｜ 距 121°E 橫距 x = ${xKm >= 0 ? '+' : ''}${xKm.toFixed(1)} km ｜ 尺度因子 k = ${k.toFixed(6)}（${ppm >= 0 ? '+' : ''}${ppm.toFixed(1)} ppm）｜ 子午線收斂角 γ = ${gammaDeg >= 0 ? '+' : ''}${gammaDeg.toFixed(2)}°`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // Interactive Controls Builder + Main Player Mount
  // =========================================================================
  function buildControlsHtml(code, state, stepIdx) {
    if (code === 'PLN') {
      if (stepIdx === 0) {
        return `<div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>水準儀 i 角大小（檢校門檻 20″）</span>
            <input type="range" data-param="iAngle" min="0" max="60" step="2" value="${state.iAngle}">
            <output data-out="iAngle">${state.iAngle}″</output>
          </label>
        </div>`;
      }
      if (stepIdx === 1) {
        return `<div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>導線 AB 邊長（其餘四邊共 800 m）</span>
            <input type="range" data-param="legLen" min="100" max="500" step="25" value="${state.legLen}">
            <output data-out="legLen">${state.legLen} m</output>
          </label>
        </div>`;
      }
      if (stepIdx === 2) {
        return `<div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>設計高程 H<sub>d</sub>（挖填平衡調整）</span>
            <input type="range" data-param="designH" min="22" max="38" step="0.5" value="${state.designH}">
            <output data-out="designH">${state.designH.toFixed(1)} m</output>
          </label>
        </div>`;
      }
      if (stepIdx === 3) {
        return `<div class="anim-ctrl-row" role="group" aria-label="選擇查詢宗地">
          ${['A', 'B', 'C'].map((k) => `
            <button type="button" class="btn btn-sm layer-toggle-btn ${state.parcel === k ? 'btn-primary' : ''}" data-parcel="${k}" aria-pressed="${state.parcel === k}">
              ${state.parcel === k ? '✓ ' : '○ '}${PLN_PARCELS[k].name}
            </button>`).join('')}
        </div>`;
      }
      if (stepIdx === 4) {
        return `<div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>單曲線半徑 R（交角 Δ = 60°）</span>
            <input type="range" data-param="radius" min="150" max="600" step="25" value="${state.radius}">
            <output data-out="radius">${state.radius} m</output>
          </label>
        </div>`;
      }
      return `<div class="anim-ctrl-row">
        <label class="slider-wrap">
          <span>監測經過天數 t（警戒 −15mm / 行動 −25mm）</span>
          <input type="range" data-param="day" min="0" max="180" step="5" value="${state.day}">
          <output data-out="day">第 ${state.day} 天</output>
        </label>
      </div>`;
    }
    if (code === 'ADJ') {
      return `
        <div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>σ<sub>x</sub> (mm)</span>
            <input type="range" data-param="sx" min="5" max="30" step="1" value="${state.sx}">
            <output data-out="sx">${state.sx} mm</output>
          </label>
          <label class="slider-wrap">
            <span>σ<sub>y</sub> (mm)</span>
            <input type="range" data-param="sy" min="5" max="30" step="1" value="${state.sy}">
            <output data-out="sy">${state.sy} mm</output>
          </label>
          <label class="slider-wrap">
            <span>相關係數 ρ<sub>xy</sub></span>
            <input type="range" data-param="rho" min="-0.85" max="0.85" step="0.05" value="${state.rho}">
            <output data-out="rho">${state.rho.toFixed(2)}</output>
          </label>
        </div>`;
    }
    if (code === 'GEO') {
      return `
        <div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>大地起伏 N</span>
            <input type="range" data-param="nVal" min="-25" max="40" step="1" value="${state.nVal}">
            <output data-out="nVal">${state.nVal >= 0 ? '+' : ''}${state.nVal} m</output>
          </label>
          <label class="slider-wrap">
            <span>GNSS 橢球高 h</span>
            <input type="range" data-param="hVal" min="80" max="180" step="2" value="${state.hVal}">
            <output data-out="hVal">${state.hVal} m</output>
          </label>
        </div>`;
    }
    if (code === 'PHO') {
      return `
        <div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>相對航高 H（f=50mm, p=5μm）</span>
            <input type="range" data-param="H" min="200" max="2000" step="50" value="${state.H}">
            <output data-out="H">${state.H} m</output>
          </label>
        </div>`;
    }
    if (code === 'GIS') {
      const items = [
        ['road', '① 道路網'],
        ['water', '② 水系＋50m環域'],
        ['bldg', '③ 建物宗地'],
        ['dem', '④ DEM高程']
      ];
      return `
        <div class="anim-ctrl-row" role="group" aria-label="圖層疊合開關">
          ${items.map(([k, lbl]) => `
            <button type="button" class="btn btn-sm layer-toggle-btn ${state.layers[k] ? 'btn-primary' : ''}" data-layer="${k}" aria-pressed="${state.layers[k]}">
              ${state.layers[k] ? '✓ ' : '○ '}${lbl}
            </button>`).join('')}
        </div>`;
    }
    if (code === 'CAR') {
      return `
        <div class="anim-ctrl-row">
          <label class="slider-wrap">
            <span>測點經度 λ（中央經線 121°E）</span>
            <input type="range" data-param="lon" min="119.5" max="122.5" step="0.1" value="${state.lon}">
            <output data-out="lon">${state.lon.toFixed(1)}°E</output>
          </label>
        </div>`;
    }
    return '';
  }

  function defaultState(code) {
    if (code === 'PLN') return { iAngle: 24, legLen: 200, designH: 29.5, parcel: 'A', radius: 300, day: 75 };
    if (code === 'ADJ') return { sx: 18, sy: 12, rho: 0.60 };
    if (code === 'GEO') return { nVal: 20, hVal: 120 };
    if (code === 'PHO') return { H: 1000 };
    if (code === 'GIS') return { layers: { road: true, water: true, bldg: true, dem: true } };
    if (code === 'CAR') return { lon: 121.0 };
    return {};
  }

  function renderBySubject(code, stepIdx, localT, state) {
    if (code === 'PLN') return renderPLN(stepIdx, localT, state);
    if (code === 'ADJ') return renderADJ(stepIdx, localT, state);
    if (code === 'GEO') return renderGEO(stepIdx, localT, state);
    if (code === 'PHO') return renderPHO(stepIdx, localT, state);
    if (code === 'GIS') return renderGIS(stepIdx, localT, state);
    if (code === 'CAR') return renderCAR(stepIdx, localT, state);
    return { svg: '', formulaLatex: '', readout: '' };
  }

  function mountSubjectAnimation(container, animData, onSegmentChange) {
    const stageEl = container.querySelector('.anim-stage-wrap');
    const slider = container.querySelector('.anim-scrub');
    const timeOut = container.querySelector('.anim-time');
    const playBtn = container.querySelector('.anim-play');
    const interactEl = container.querySelector('.anim-interact-panel');
    const formulaEl = container.querySelector('.anim-formula-box');
    const readoutEl = container.querySelector('.anim-readout');
    const segBtns = Array.from(container.querySelectorAll('.seg-btn'));

    const code = animData.subject;
    const state = defaultState(code);
    // Spec 3: Do NOT auto-play on page load! Start paused at Segment 1 (or interactive step)
    let elapsed = 0;
    let playing = false;
    let rafId = 0;
    let lastTs = 0;
    let activeIdx = -1;
    let lastFormulaStr = '';

    function getSegIdx(sec) {
      const idx = animData.segments.findIndex((s) => sec >= s.start && sec < s.end);
      return idx >= 0 ? idx : animData.segments.length - 1;
    }

    function mountControlsForStep(stepIdx) {
      if (!interactEl) return;
      interactEl.innerHTML = buildControlsHtml(code, state, stepIdx);
      interactEl.querySelectorAll('input[data-param]').forEach((inp) => {
        inp.addEventListener('input', () => {
          const p = inp.dataset.param;
          state[p] = Number(inp.value);
          const out = interactEl.querySelector(`output[data-out="${p}"]`);
          if (out) {
            if (p === 'legLen' || p === 'hVal' || p === 'H' || p === 'radius') out.textContent = `${state[p]} m`;
            else if (p === 'designH') out.textContent = `${state[p].toFixed(1)} m`;
            else if (p === 'iAngle') out.textContent = `${state[p]}″`;
            else if (p === 'day') out.textContent = `第 ${state[p]} 天`;
            else if (p === 'nVal') out.textContent = `${state[p] >= 0 ? '+' : ''}${state[p]} m`;
            else if (p === 'sx' || p === 'sy') out.textContent = `${state[p]} mm`;
            else if (p === 'rho') out.textContent = state[p].toFixed(2);
            else if (p === 'lon') out.textContent = `${state[p].toFixed(1)}°E`;
          }
          if (activeIdx === 0 && (code === 'ADJ' || code === 'GEO' || code === 'PHO' || code === 'CAR')) {
            const targetIdx = code === 'CAR' ? 3 : (code === 'PHO' ? 2 : 1);
            elapsed = animData.segments[targetIdx].start + 2;
          }
          updateStage(true);
        });
      });
      interactEl.querySelectorAll('button[data-layer]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.layer;
          state.layers[k] = !state.layers[k];
          btn.classList.toggle('btn-primary', state.layers[k]);
          btn.setAttribute('aria-pressed', String(state.layers[k]));
          const label = btn.textContent.trim().replace(/^[✓○]\s*/, '');
          btn.textContent = `${state.layers[k] ? '✓ ' : '○ '}${label}`;
          if (activeIdx < 3) elapsed = animData.segments[3].start + 2;
          updateStage(true);
        });
      });
      interactEl.querySelectorAll('button[data-parcel]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.parcel = btn.dataset.parcel;
          mountControlsForStep(activeIdx);
          updateStage(true);
        });
      });
    }

    function updateStage(forceFormula) {
      const idx = getSegIdx(elapsed);
      if (idx !== activeIdx) {
        const firstMount = activeIdx === -1;
        activeIdx = idx;
        segBtns.forEach((b, i) => b.classList.toggle('active', i === idx));
        if (firstMount || code === 'PLN') mountControlsForStep(idx);
        if (onSegmentChange) onSegmentChange(animData.segments[idx], idx);
      }
      slider.value = String(elapsed.toFixed(1));
      timeOut.textContent = `${Math.floor(elapsed)}s / ${animData.duration}s（第 ${idx + 1}/${animData.segments.length} 步）`;

      const seg = animData.segments[idx] || animData.segments[0];
      const localT = reducedMotion()
        ? 1
        : Math.max(0.25, Math.min(1, (elapsed - seg.start) / Math.max(1, seg.end - seg.start)));
      const res = renderBySubject(code, idx, localT, state);
      stageEl.innerHTML = res.svg;
      if (code === 'PLN' && idx === 3) {
        stageEl.querySelectorAll('[data-parcel-svg]').forEach((g) => {
          g.addEventListener('click', () => {
            state.parcel = g.getAttribute('data-parcel-svg');
            mountControlsForStep(activeIdx);
            updateStage(true);
          });
        });
      }
      if (readoutEl) readoutEl.textContent = res.readout;

      if (formulaEl && (forceFormula || res.formulaLatex !== lastFormulaStr)) {
        lastFormulaStr = res.formulaLatex;
        formulaEl.innerHTML = res.formulaLatex;
        if (global.SurveyorMarkdown && global.SurveyorMarkdown.renderMath) {
          global.SurveyorMarkdown.renderMath(formulaEl);
        }
      }
    }

    function tick(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (playing && !reducedMotion()) {
        elapsed = (elapsed + dt) % animData.duration;
        updateStage(false);
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    }

    function setPlaying(next) {
      playing = next;
      playBtn.textContent = playing ? '⏸ 暫停' : '▶ 播放';
      playBtn.setAttribute('aria-pressed', String(playing));
      if (playing && !rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    playBtn.addEventListener('click', () => setPlaying(!playing));
    playBtn.textContent = '▶ 播放';
    playBtn.setAttribute('aria-pressed', 'false');

    slider.addEventListener('input', () => {
      elapsed = Number(slider.value);
      updateStage(false);
    });

    segBtns.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        elapsed = animData.segments[i].start + Math.min(5, (animData.segments[i].end - animData.segments[i].start) * 0.6);
        updateStage(false);
      });
    });

    // Initial static render at Step 1 (paused, no auto-play)
    segBtns.forEach((b, i) => b.classList.toggle('active', i === 0));
    elapsed = 2;
    updateStage(true);

    return () => {
      playing = false;
      if (rafId) cancelAnimationFrame(rafId);
    };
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
