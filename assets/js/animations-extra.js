// Dedicated per-step 15-second interactive SVG animations for ADJ (6), GEO (5), PHO (5), GIS (5), CAR (6)
(function (global) {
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
      <marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/></marker>
      <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#1d4ed8"/></marker>
      <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#15803d"/></marker>
      <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#b45309"/></marker>
      <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a"/></marker>
    </defs>
    <rect width="800" height="460" fill="#f4efe3"/>
    <rect width="800" height="460" fill="url(#paper-grid)"/>`;
  }

  // =========================================================================
  // ADJ 測量平差法 (6 Independent Step Animations)
  // =========================================================================
  function renderADJ_Step1(localT, st) {
    const b = st.bias; // 0..30 mm systematic bias
    const n = st.nObs; // 1..25 observations
    const sigSingle = 12; // mm
    const sigMean = sigSingle / Math.sqrt(n);
    const rmse = Math.hypot(sigMean, b);

    // Target bullseye at (195, 240); dots clustered around (195 + b*2.6, 240 - b*1.1)
    const cx = 195, cy = 240;
    const bx = cx + b * 2.3, by = cy - b * 0.9;
    const dots = [];
    for (let i = 0; i < Math.min(n, Math.max(3, Math.round(localT * n))); i++) {
      const ang = i * 2.39996;
      const rad = (sigMean / 12) * 34 * (0.3 + 0.7 * ((i * 0.618) % 1));
      dots.push([bx + rad * Math.cos(ang), by + rad * Math.sin(ang)]);
    }

    // Normal curve on right (x: 420..760, center 520 = true value 0, shifted by b)
    let bell = '';
    const xZero = 510;
    const xMean = xZero + b * 4.2;
    const sdPx = Math.max(12, sigMean * 3.8);
    for (let i = 0; i <= 60; i++) {
      const px = 415 + (i / 60) * 350;
      const z = (px - xMean) / sdPx;
      const py = 355 - 180 * Math.exp(-0.5 * z * z);
      bell += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    }

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 誤差理論基礎：精密度與準確度打靶圖及常態分布曲線">
      ${svgDefs()}
      <rect x="18" y="14" width="365" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ① ADJ-01：精密度 vs 準確度（打靶示意）</text>
      ${svgBadge(32, 31, 0, true)}

      <!-- Left: Target Bullseye -->
      ${[96, 68, 40, 14].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 === 0 ? 'rgba(29,78,216,0.08)' : 'rgba(255,255,255,0.65)'}" stroke="#64748b" stroke-width="1.4"/>`).join('')}
      <line x1="${cx - 108}" y1="${cy}" x2="${cx + 108}" y2="${cy}" stroke="#94a3b8" stroke-width="1"/>
      <line x1="${cx}" y1="${cy - 108}" x2="${cx}" y2="${cy + 108}" stroke="#94a3b8" stroke-width="1"/>
      ${dots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#dc2626" stroke="#fff" stroke-width="1"/>`).join('')}
      ${b > 0 ? `<line x1="${cx}" y1="${cy}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#b45309" stroke-width="2.2" marker-end="url(#arr-amber)"/>` : ''}
      <text x="${cx}" y="368" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">精密度 σ<tspan dy="2" font-size="9">x̄</tspan><tspan dy="-2">=${sigMean.toFixed(1)}mm ｜ 準確度 RMSE=${rmse.toFixed(1)}mm</tspan></text>

      <!-- Right: Shifted Normal Distribution -->
      <line x1="415" y1="355" x2="765" y2="355" stroke="#334155" stroke-width="1.8"/>
      <line x1="${xZero}" y1="120" x2="${xZero}" y2="355" stroke="#15803d" stroke-width="2" stroke-dasharray="5 4"/>
      <text x="${xZero - 22}" y="112" fill="#15803d" font-size="12" font-weight="800">真值 μ</text>
      <path d="${bell}" fill="rgba(29,78,216,0.16)" stroke="#1d4ed8" stroke-width="2.6"/>
      <line x1="${xMean.toFixed(1)}" y1="168" x2="${xMean.toFixed(1)}" y2="355" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="${Math.min(690, xMean + 6).toFixed(1)}" y="162" fill="#dc2626" font-size="12" font-weight="800">偏差 b=${b}mm</text>
      <text x="585" y="382" text-anchor="middle" fill="#334155" font-size="12" font-weight="700">增加觀測次數 n=${n} 僅縮小隨機寬度 σ/√n，無法消除系統偏差 b</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：單次觀測標準差固定 σ = 12 mm；系統誤差須靠儀器檢校或物理改正消除。</text>
    </svg>`;
    const formulaLatex = `$$\\sigma_{\\bar{x}} = \\frac{\\sigma}{\\sqrt{n}} = \\frac{12}{\\sqrt{${n}}} = ${sigMean.toFixed(2)}\\text{ mm}, \\quad \\text{RMSE} = \\sqrt{\\sigma_{\\bar{x}}^2 + b^2} = ${rmse.toFixed(2)}\\text{ mm}$$`;
    const readout = `重複觀測 n = ${n} 次 ｜ 系統偏差 b = ${b} mm ｜ 平均值標準差 σx̄ = ${sigMean.toFixed(2)} mm ｜ 總均方根誤差 RMSE = ${rmse.toFixed(2)} mm`;
    return { svg, formulaLatex, readout };
  }

  function renderADJ_Step2(localT, st) {
    const sx = st.sx, sy = st.sy, rho = st.rho;
    const qxx = sx * sx, qyy = sy * sy, qxy = rho * sx * sy;
    const trace = qxx + qyy;
    const disc = Math.sqrt((qxx - qyy) * (qxx - qyy) + 4 * qxy * qxy);
    const a = Math.sqrt((trace + disc) / 2);
    const b = Math.sqrt(Math.max(0.1, (trace - disc) / 2));
    const thetaDeg = (0.5 * Math.atan2(2 * qxy, qxx - qyy) * 180) / Math.PI;
    const azDeg = ((90 - thetaDeg) % 180 + 180) % 180;
    const cx = 485, cy = 228, sc = 4.6;
    const ticks = [-30, -20, -10, 10, 20, 30];
    const animSc = 0.4 + 0.6 * Math.min(1, localT * 1.3);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 誤差傳播定律：標準誤差橢圓座標軸、σ刻度與 Qxx/Qxy">
      ${svgDefs()}
      <rect x="18" y="14" width="320" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ② ADJ-02：協變方傳播與標準誤差橢圓</text>
      ${svgBadge(32, 31, 1, true)}

      <!-- Left Matrix Box -->
      <rect x="24" y="76" width="256" height="145" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="38" y="102" fill="#ffd166" font-size="13" font-weight="800">協變方矩陣（1σ 涵蓋 39.4%）</text>
      <text x="38" y="130" fill="#f3efe6" font-size="13">Q<tspan dy="3" font-size="9.5">xx</tspan><tspan dy="-3"> = ${qxx.toFixed(0)} mm²</tspan></text>
      <text x="38" y="154" fill="#f3efe6" font-size="13">Q<tspan dy="3" font-size="9.5">yy</tspan><tspan dy="-3"> = ${qyy.toFixed(0)} mm²</tspan></text>
      <text x="38" y="178" fill="#7dd3fc" font-size="13">Q<tspan dy="3" font-size="9.5">xy</tspan><tspan dy="-3"> = ρ·σ</tspan><tspan dy="3" font-size="9.5">x</tspan><tspan dy="-3">σ</tspan><tspan dy="3" font-size="9.5">y</tspan><tspan dy="-3"> = ${qxy.toFixed(1)} mm²</tspan></text>
      <text x="38" y="206" fill="#6ee7b7" font-size="12.5" font-weight="700">95% 誤差橢圓倍率 = 2.448×</text>

      <!-- Coordinate Axes + σ Ticks -->
      <line x1="${cx - 165}" y1="${cy}" x2="${cx + 175}" y2="${cy}" stroke="#0f172a" stroke-width="1.8" marker-end="url(#arr-dark)"/>
      <line x1="${cx}" y1="${cy + 165}" x2="${cx}" y2="${cy - 175}" stroke="#0f172a" stroke-width="1.8" marker-end="url(#arr-dark)"/>
      <text x="${cx + 182}" y="${cy + 5}" fill="#0f172a" font-size="13" font-weight="800">E (mm)</text>
      <text x="${cx - 8}" y="${cy - 182}" fill="#0f172a" font-size="13" font-weight="800">N (mm)</text>
      ${ticks.map((v) => `
        <line x1="${cx + v * sc}" y1="${cy - 4}" x2="${cx + v * sc}" y2="${cy + 4}" stroke="#475569" stroke-width="1.4"/>
        <text x="${cx + v * sc}" y="${cy + 17}" text-anchor="middle" fill="#475569" font-size="10">${v}</text>
        <line x1="${cx - 4}" y1="${cy - v * sc}" x2="${cx + 4}" y2="${cy - v * sc}" stroke="#475569" stroke-width="1.4"/>
        <text x="${cx - 14}" y="${cy - v * sc + 4}" text-anchor="end" fill="#475569" font-size="10">${v}</text>
      `).join('')}
      <rect x="${(cx - sx * sc).toFixed(1)}" y="${(cy - sy * sc).toFixed(1)}" width="${(sx * 2 * sc).toFixed(1)}" height="${(sy * 2 * sc).toFixed(1)}" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 4"/>
      <g transform="translate(${cx},${cy}) rotate(${(-thetaDeg).toFixed(2)}) scale(${animSc.toFixed(3)})">
        <ellipse cx="0" cy="0" rx="${(a * sc).toFixed(1)}" ry="${(b * sc).toFixed(1)}" fill="rgba(29,78,216,0.16)" stroke="#1d4ed8" stroke-width="2.8"/>
        <line x1="${(-a * sc).toFixed(1)}" y1="0" x2="${(a * sc).toFixed(1)}" y2="0" stroke="#dc2626" stroke-width="2.4"/>
        <line x1="0" y1="${(-b * sc).toFixed(1)}" x2="0" y2="${(b * sc).toFixed(1)}" stroke="#15803d" stroke-width="2.4"/>
        <text x="${(a * sc + 6).toFixed(1)}" y="4" fill="#dc2626" font-size="12" font-weight="800">a=${a.toFixed(1)}</text>
        <text x="6" y="${(-b * sc - 6).toFixed(1)}" fill="#15803d" font-size="12" font-weight="800">b=${b.toFixed(1)}</text>
      </g>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：當 ρ<tspan dy="2" font-size="9">xy</tspan><tspan dy="-2">=0 時橢圓主軸與 E/N 軸重合；改變相關係數 ρ</tspan><tspan dy="2" font-size="9">xy</tspan><tspan dy="-2"> 可觀察長軸旋轉與狹長化。</tspan></text>
    </svg>`;
    const formulaLatex = `$$\\Sigma_{XX}=\\begin{bmatrix}Q_{xx}&Q_{xy}\\\\Q_{xy}&Q_{yy}\\end{bmatrix}=\\begin{bmatrix}${qxx}&${qxy.toFixed(0)}\\\\${qxy.toFixed(0)}&${qyy}\\end{bmatrix}, \\quad a=${a.toFixed(2)}\\text{ mm},\\; b=${b.toFixed(2)}\\text{ mm},\\; \\varphi=${azDeg.toFixed(1)}^\\circ$$`;
    const readout = `σx = ${sx} mm ｜ σy = ${sy} mm ｜ ρxy = ${rho.toFixed(2)} ｜ a = ${a.toFixed(2)} mm ｜ b = ${b.toFixed(2)} mm ｜ 長軸方位角 φ = ${azDeg.toFixed(1)}°`;
    return { svg, formulaLatex, readout };
  }

  function renderADJ_Step3(localT, st) {
    // 3-point leveling network: A fixed (H=100.000m), obs: l1(A->B)=+2.000, l2(B->C)=+3.000, l3(A->C)=+5.000 + e3/1000
    const e3 = st.e3; // -30..+30 mm misclosure on obs 3 (equal weights P=I)
    // Exact LS for triangle A(fixed), B, C with equal weights: v1 = +e3/3, v2 = +e3/3, v3 = -e3/3
    const v1 = e3 / 3, v2 = e3 / 3, v3 = -e3 / 3;
    const hB = 102.0 + v1 / 1000;
    const hC = 105.0 + (v1 + v2) / 1000;
    const vtpv = v1 * v1 + v2 * v2 + v3 * v3; // mm^2
    const s0 = Math.sqrt(vtpv / 1); // r = 3 - 2 = 1

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 最小二乘平差：水準網間接觀測法方程式與幾何正交投影">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ③ ADJ-03：最小二乘平差（水準網＋正交投影）</text>
      ${svgBadge(32, 31, 2, true)}

      <!-- Left: 3-point Leveling Network -->
      <line x1="95" y1="310" x2="215" y2="120" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr-blue)"/>
      <line x1="215" y1="120" x2="355" y2="310" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr-blue)"/>
      <line x1="95" y1="310" x2="355" y2="310" stroke="#dc2626" stroke-width="2.8" marker-end="url(#arr-red)"/>
      <polygon points="95,298 84,318 106,318" fill="#ffd166" stroke="#0f172a" stroke-width="2"/>
      <circle cx="215" cy="120" r="8" fill="#7dd3fc" stroke="#0f172a" stroke-width="2"/>
      <circle cx="355" cy="310" r="8" fill="#34d399" stroke="#0f172a" stroke-width="2"/>
      <text x="72" y="340" fill="#0f172a" font-size="12.5" font-weight="800">BM A (100.000m)</text>
      <text x="172" y="102" fill="#0f172a" font-size="12.5" font-weight="800">B (${hB.toFixed(4)}m)</text>
      <text x="310" y="340" fill="#0f172a" font-size="12.5" font-weight="800">C (${hC.toFixed(4)}m)</text>
      <text x="92" y="205" fill="#1d4ed8" font-size="12" font-weight="800">l<tspan dy="2" font-size="9">1</tspan><tspan dy="-2">: v</tspan><tspan dy="2" font-size="9">1</tspan><tspan dy="-2">=${v1 >= 0 ? '+' : ''}${v1.toFixed(1)}mm</tspan></text>
      <text x="292" y="205" fill="#1d4ed8" font-size="12" font-weight="800">l<tspan dy="2" font-size="9">2</tspan><tspan dy="-2">: v</tspan><tspan dy="2" font-size="9">2</tspan><tspan dy="-2">=${v2 >= 0 ? '+' : ''}${v2.toFixed(1)}mm</tspan></text>
      <text x="165" y="330" fill="#dc2626" font-size="12" font-weight="800">l<tspan dy="2" font-size="9">3</tspan><tspan dy="-2"> 誤差 ${e3 >= 0 ? '+' : ''}${e3}mm → v</tspan><tspan dy="2" font-size="9">3</tspan><tspan dy="-2">=${v3 >= 0 ? '+' : ''}${v3.toFixed(1)}mm</tspan></text>

      <!-- Right: Geometric Orthogonal Projection A^T P V = 0 -->
      <line x1="435" y1="330" x2="760" y2="295" stroke="#15803d" stroke-width="3"/>
      <line x1="475" y1="326" x2="640" y2="155" stroke="#1d4ed8" stroke-width="2.6" marker-end="url(#arr-blue)"/>
      <line x1="640" y1="155" x2="656" y2="306" stroke="#dc2626" stroke-width="2.6" stroke-dasharray="6 4"/>
      <line x1="475" y1="326" x2="656" y2="306" stroke="#15803d" stroke-width="3.4" marker-end="url(#arr-green)"/>
      <rect x="642" y="294" width="12" height="12" fill="none" stroke="#0f172a" stroke-width="1.5"/>
      <text x="518" y="218" fill="#1d4ed8" font-size="13" font-weight="800">觀測向量 L</text>
      <text x="664" y="232" fill="#dc2626" font-size="13" font-weight="800">殘差 V (AᵀPV=0)</text>
      <text x="520" y="348" fill="#15803d" font-size="13" font-weight="800">平差解 Âx = A(AᵀPA)⁻¹AᵀPL</text>
      <rect x="440" y="72" width="320" height="58" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="456" y="96" fill="#ffd166" font-size="12.5" font-weight="800">自由度 r = n − u = 3 − 2 = 1</text>
      <text x="456" y="118" fill="#e2e8f0" font-size="12">VᵀPV = ${vtpv.toFixed(1)} mm² ｜ 後驗 σ<tspan dy="2" font-size="9">0</tspan><tspan dy="-2"> = ${s0.toFixed(1)} mm</tspan></text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：等權水準閉合網將閉合差依最小二乘均攤至三條觀測邊，使加權殘差平方和 VᵀPV 達全域最小。</text>
    </svg>`;
    const formulaLatex = `$$\\hat{x} = (A^T P A)^{-1}A^T P l, \\quad V^T P V = ${vtpv.toFixed(1)}\\text{ mm}^2, \\quad \\hat{\\sigma}_0 = \\sqrt{\\frac{V^T P V}{1}} = ${s0.toFixed(2)}\\text{ mm}$$`;
    const readout = `觀測 l3 誤差 = ${e3 >= 0 ? '+' : ''}${e3} mm ｜ 平差後 HB = ${hB.toFixed(4)} m、HC = ${hC.toFixed(4)} m ｜ VᵀPV = ${vtpv.toFixed(1)} mm² ｜ 後驗 σ0 = ${s0.toFixed(2)} mm`;
    return { svg, formulaLatex, readout };
  }

  function renderADJ_Step4(localT, st) {
    const blunder = st.blunder; // 0..45 mm injected into obs #2
    const sig0 = 5.0; // a priori 5 mm
    // Assume local redundancy r2 = 0.50 -> residual v2 = -r2 * blunder, sigma_v2 = sig0 * sqrt(r2)
    const rVals = [0.45, 0.50, 0.55, 0.0]; // obs #4 is cantilever r4=0!
    const v2 = -rVals[1] * blunder;
    const w2 = Math.abs(v2) / (sig0 * Math.sqrt(rVals[1]));
    const wVals = [w2 * 0.42, w2, w2 * 0.38, 0.0];
    const detected = w2 > 3.29;
    const mdb2 = (4.13 * sig0) / Math.sqrt(rVals[1]); // alpha=0.1%, beta=80% -> delta0=4.13

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 統計檢定與偵錯：Baarda Data Snooping 標準化殘差 wi 與局部冗餘度 ri">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="${detected ? '#dc2626' : '#34d399'}" stroke-width="1.6"/>
      <text x="48" y="36" fill="${detected ? '#fca5a5' : '#6ee7b7'}" font-size="13" font-weight="800">步驟 ④ ADJ-04：Baarda Data Snooping — ${detected ? '⚠ 抓到粗差 (|w₂|>3.29)！' : '✓ 通過檢定 (|w|≤3.29)'}</text>
      ${svgBadge(32, 31, 3, true)}

      <!-- Bar Chart of |w_i| -->
      <line x1="85" y1="355" x2="735" y2="355" stroke="#334155" stroke-width="2"/>
      <line x1="85" y1="90" x2="85" y2="355" stroke="#334155" stroke-width="2"/>
      <!-- Critical threshold w0 = 3.29 (scale: 1 unit = 32 px -> y = 355 - 3.29*32 = 249.7) -->
      <line x1="85" y1="250" x2="735" y2="250" stroke="#dc2626" stroke-width="2" stroke-dasharray="7 4"/>
      <text x="580" y="242" fill="#dc2626" font-size="12.5" font-weight="800">臨界門檻 w<tspan dy="2" font-size="9">0</tspan><tspan dy="-2"> = 3.29 (α=0.1%)</tspan></text>

      ${wVals.map((wv, i) => {
        const bx = 145 + i * 148;
        const bh = Math.min(245, wv * 32);
        const isBad = wv > 3.29;
        const col = i === 3 ? '#94a3b8' : (isBad ? '#dc2626' : '#1d4ed8');
        return `
          <rect x="${bx}" y="${(355 - bh).toFixed(1)}" width="74" height="${bh.toFixed(1)}" rx="5" fill="${col}" fill-opacity="0.78" stroke="#0f172a" stroke-width="1.4"/>
          <text x="${bx + 37}" y="${(347 - bh).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="12.5" font-weight="800">${wv.toFixed(2)}</text>
          <text x="${bx + 37}" y="376" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">觀測 l<tspan dy="2" font-size="9">${i + 1}</tspan></text>
          <text x="${bx + 37}" y="396" text-anchor="middle" fill="#475569" font-size="11">r<tspan dy="2" font-size="8.5">${i + 1}</tspan><tspan dy="-2">=${rVals[i].toFixed(2)}${i === 3 ? ' (支導線!)' : ''}</tspan></text>
        `;
      }).join('')}

      <rect x="465" y="76" width="295" height="62" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="480" y="100" fill="#ffd166" font-size="12.5" font-weight="800">內部可靠性 MDB (l₂)</text>
      <text x="480" y="122" fill="#e2e8f0" font-size="12">最小可偵測粗差 ∇₀l₂ = ${mdb2.toFixed(1)} mm</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：觀測 l₄ 局部冗餘度 r₄ = 0（如支導線端邊），即使含粗差殘差仍為 0，完全無法偵測！</text>
    </svg>`;
    const formulaLatex = `$$w_2 = \\frac{|v_2|}{\\sigma_0\\sqrt{q_{vv,22}}} = \\frac{${Math.abs(v2).toFixed(1)}}{5\\sqrt{0.5}} = ${w2.toFixed(2)}\\quad (${detected ? '> 3.29\\text{ 拒斥粗差}' : '\\le 3.29\\text{ 正常}'})$$`;
    const readout = `注入 l2 粗差 = ${blunder} mm ｜ 標準化殘差 |w2| = ${w2.toFixed(2)}（門檻 3.29）｜ 內部可靠性 MDB = ${mdb2.toFixed(1)} mm ｜ ${detected ? '已成功定位 l2 粗差' : '低於偵測門檻'}`;
    return { svg, formulaLatex, readout };
  }

  function renderADJ_Step5(localT, st) {
    const mode = st.netMode || 'inner'; // 'min' | 'inner' | 'over'
    const configs = {
      min: { title: '最小約制（固定 P1）', trQ: 18.4, vtpv: 12.0, ell: [2, 16, 22, 26], col: '#1d4ed8', note: '固定點誤差為 0，越遠點誤差橢圓越大；不扭曲觀測殘差。' },
      inner: { title: '內約制自由網（擬逆 N⁺）', trQ: 9.6, vtpv: 12.0, ell: [12, 12, 12, 12], col: '#15803d', note: '全網橢圓均勻且 tr(Qxx) 最小；與最小約制擁有完全相同的 VᵀPV！' },
      over: { title: '過度約制（固定 P1、P4 含位移）', trQ: 8.2, vtpv: 48.6, ell: [2, 11, 12, 2], col: '#dc2626', note: '已知點本身微小位移被迫灌入殘差，導致 VᵀPV 暴增扭曲網形！' }
    };
    const c = configs[mode];
    const pts = [[165, 290], [285, 130], [515, 135], [635, 290]];

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 自由網與混合平差：最小約制、內約制與過度約制誤差橢圓比較">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="${c.col}" stroke-width="1.6"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ⑤ ADJ-05：${c.title}</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Network edges -->
      <polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="rgba(125,211,252,0.1)" stroke="#475569" stroke-width="2"/>
      <line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[2][0]}" y2="${pts[2][1]}" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 4"/>
      <line x1="${pts[1][0]}" y1="${pts[1][1]}" x2="${pts[3][0]}" y2="${pts[3][1]}" stroke="#475569" stroke-width="1.6" stroke-dasharray="5 4"/>

      <!-- Error Ellipses at each node -->
      ${pts.map(([x, y], i) => `
        <ellipse cx="${x}" cy="${y}" rx="${(c.ell[i] * 1.6).toFixed(1)}" ry="${(c.ell[i] * 1.1).toFixed(1)}" fill="${c.col}" fill-opacity="0.22" stroke="${c.col}" stroke-width="2.2"/>
        <circle cx="${x}" cy="${y}" r="5.5" fill="${c.ell[i] <= 2 ? '#ffd166' : '#0f172a'}" stroke="#0f172a" stroke-width="1.6"/>
        <text x="${x}" y="${y + 38}" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="800">P${i + 1}${c.ell[i] <= 2 ? ' (固定)' : ''}</text>
      `).join('')}

      <rect x="145" y="355" width="510" height="62" rx="8" fill="rgba(15,21,32,0.9)" stroke="${c.col}" stroke-width="1.5"/>
      <text x="165" y="380" fill="#ffd166" font-size="13" font-weight="800">tr(Q<tspan dy="2" font-size="9.5">xx</tspan><tspan dy="-2">) = ${c.trQ.toFixed(1)} ｜ VᵀPV = ${c.vtpv.toFixed(1)} mm²</tspan></text>
      <text x="165" y="403" fill="#e2e8f0" font-size="12">${c.note}</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：2D 邊角網秩虧數 d=3（2平移+1旋轉）；純測角網 d=4（另缺尺度）；水準網 d=1。</text>
    </svg>`;
    const formulaLatex = `$$\\text{tr}(Q_{\\hat{x}\\hat{x}}) = ${c.trQ.toFixed(1)}, \\qquad V^T P V = ${c.vtpv.toFixed(1)}\\text{ mm}^2$$`;
    const readout = `基準模式：${c.title} ｜ tr(Qxx) = ${c.trQ.toFixed(1)} ｜ VᵀPV = ${c.vtpv.toFixed(1)} mm² ｜ ${c.note}`;
    return { svg, formulaLatex, readout };
  }

  function renderADJ_Step6(localT, st) {
    const disp = st.disp; // 0..20 mm displacement between Epoch 1 & Epoch 2
    const sigD = 4.0; // combined epoch std = 4.0 mm
    const fVal = (disp * disp) / (2 * sigD * sigD); // 2D F-stat
    const fCrit = 3.00; // F(2, ∞, 0.95) ≈ 3.00
    const sig = fVal > fCrit;
    const col = sig ? '#dc2626' : '#15803d';

    const cx1 = 310, cy1 = 235;
    const cx2 = cx1 + disp * 9.5, cy2 = cy1 - disp * 3.8;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟6 實務應用與優化：兩期變形監測誤差橢圓與 F 檢定顯著性">
      ${svgDefs()}
      <rect x="18" y="14" width="445" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="${col}" stroke-width="1.6"/>
      <text x="48" y="36" fill="${sig ? '#fca5a5' : '#6ee7b7'}" font-size="13" font-weight="800">步驟 ⑥ ADJ-06：兩期變形分析 — ${sig ? '⚠ 顯著位移 (F > 3.00)！' : '✓ 屬隨機誤差範圍 (F ≤ 3.00)'}</text>
      ${svgBadge(32, 31, 5, true)}

      <!-- Epoch 1 Ellipse -->
      <ellipse cx="${cx1}" cy="${cy1}" rx="64" ry="42" fill="rgba(29,78,216,0.16)" stroke="#1d4ed8" stroke-width="2.4"/>
      <circle cx="${cx1}" cy="${cy1}" r="5.5" fill="#1d4ed8"/>
      <text x="${cx1 - 54}" y="${cy1 + 60}" fill="#1d4ed8" font-size="12.5" font-weight="800">第 1 期 x̂<tspan dy="2" font-size="9">1</tspan><tspan dy="-2"> (95% 橢圓)</tspan></text>

      <!-- Epoch 2 Ellipse -->
      <ellipse cx="${cx2.toFixed(1)}" cy="${cy2.toFixed(1)}" rx="64" ry="42" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="2.6"/>
      <circle cx="${cx2.toFixed(1)}" cy="${cy2.toFixed(1)}" r="5.5" fill="${col}"/>
      <text x="${(cx2 - 36).toFixed(1)}" y="${(cy2 - 52).toFixed(1)}" fill="${col}" font-size="12.5" font-weight="800">第 2 期 x̂<tspan dy="2" font-size="9">2</tspan></text>

      <!-- Displacement Vector d -->
      ${disp > 0 ? `<line x1="${cx1}" y1="${cy1}" x2="${cx2.toFixed(1)}" y2="${cy2.toFixed(1)}" stroke="${col}" stroke-width="3" marker-end="url(#arr-red)"/>` : ''}
      <text x="${((cx1 + cx2) / 2 - 10).toFixed(1)}" y="${((cy1 + cy2) / 2 - 14).toFixed(1)}" fill="${col}" font-size="13" font-weight="800">|d| = ${disp.toFixed(1)} mm</text>

      <rect x="24" y="346" width="752" height="72" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="42" y="374" fill="#ffd166" font-size="13" font-weight="800">控制網優化四階設計：ZOD(基準) → FOD(幾何 A) → SOD(權重 P) → TOD(加密)</text>
      <text x="42" y="400" fill="#e2e8f0" font-size="12.5">兩期差值中誤差 σ<tspan dy="2" font-size="9">d</tspan><tspan dy="-2"> = 4.0 mm ｜ F 統計量 = ${fVal.toFixed(2)}（95% 臨界值 3.00）</tspan></text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：單純看到位移數值不可直接宣告變形，必須除以合併協變方矩陣 Q<tspan dy="2" font-size="9">dd</tspan><tspan dy="-2"> 進行統計顯著性檢定。</tspan></text>
    </svg>`;
    const formulaLatex = `$$F = \\frac{d^T Q_{dd}^{-1} d}{2\\,\\hat{\\sigma}_0^2} = \\frac{${disp.toFixed(1)}^2}{2 \\times 4.0^2} = ${fVal.toFixed(2)}\\quad (${sig ? '> 3.00\\text{ 顯著變形}' : '\\le 3.00\\text{ 未達顯著}'})$$`;
    const readout = `兩期實測位移 |d| = ${disp.toFixed(1)} mm ｜ 合併中誤差 σd = 4.0 mm ｜ 檢定統計量 F = ${fVal.toFixed(2)}（臨界值 3.00）｜ ${sig ? '達 95% 顯著變形' : '未達顯著，屬誤差範圍'}`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // GEO 大地測量學 (5 Independent Step Animations)
  // =========================================================================
  function renderGEO_Step1(localT, st) {
    const lat = st.lat; // 0..90 deg
    const a = 6378137.0, f = 1 / 298.257222101;
    const e2 = 2 * f - f * f;
    const rad = (lat * Math.PI) / 180;
    const W = Math.sqrt(1 - e2 * Math.sin(rad) * Math.sin(rad));
    const M = (a * (1 - e2)) / (W * W * W);
    const N = a / W;
    const Ravg = Math.sqrt(M * N);

    // Visual exaggerated ellipsoid (rx=165, ry=112) at (240, 235)
    const cx = 240, cy = 235, rx = 165, ry = 112;
    const px = cx + rx * Math.cos(rad);
    const py = cy - ry * Math.sin(rad);
    // Normal line meets polar axis below center
    const normEndY = cy + 26 * Math.sin(rad);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 地球形狀與幾何：GRS80 旋轉橢球子午圈 M 與卯酉圈曲率半徑 N">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#a78bfa" stroke-width="1.5"/>
      <text x="48" y="36" fill="#e9d5ff" font-size="13" font-weight="800">步驟 ① GEO-01：GRS80 旋轉橢球曲率半徑 M 與 N</text>
      ${svgBadge(32, 31, 0, true)}

      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(167,139,250,0.14)" stroke="#6d28d9" stroke-width="2.6"/>
      <line x1="${cx - 190}" y1="${cy}" x2="${cx + 195}" y2="${cy}" stroke="#475569" stroke-width="1.6"/>
      <line x1="${cx}" y1="${cy + 135}" x2="${cx}" y2="${cy - 140}" stroke="#475569" stroke-width="1.6"/>
      <!-- Normal N segment -->
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${cx}" y2="${normEndY.toFixed(1)}" stroke="#dc2626" stroke-width="2.8"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
      <text x="${(px + 10).toFixed(1)}" y="${(py - 6).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">P (φ = ${lat.toFixed(1)}°)</text>
      <text x="${((px + cx) / 2 + 8).toFixed(1)}" y="${((py + normEndY) / 2).toFixed(1)}" fill="#dc2626" font-size="12.5" font-weight="800">卯酉圈半徑 N</text>

      <!-- Right: Live GRS80 Curvature Table -->
      <rect x="445" y="76" width="330" height="270" rx="10" fill="rgba(15,21,32,0.92)" stroke="#a78bfa" stroke-width="1.5"/>
      <text x="465" y="108" fill="#ffd166" font-size="14" font-weight="800">GRS80 橢球即時曲率計算（φ = ${lat.toFixed(1)}°）</text>
      <text x="465" y="144" fill="#7dd3fc" font-size="13">子午圈曲率半徑 M = ${(M / 1000).toFixed(3)} km</text>
      <text x="465" y="178" fill="#fca5a5" font-size="13">卯酉圈曲率半徑 N = ${(N / 1000).toFixed(3)} km</text>
      <text x="465" y="212" fill="#6ee7b7" font-size="13">平均曲率半徑 √(MN) = ${(Ravg / 1000).toFixed(3)} km</text>
      <text x="465" y="246" fill="#e2e8f0" font-size="13">差距 N − M = ${((N - M) / 1000).toFixed(3)} km</text>
      <text x="465" y="286" fill="#cbd5e1" font-size="12">• 赤道 (0°)：N − M 最大（約 42.7 km）</text>
      <text x="465" y="310" fill="#cbd5e1" font-size="12">• 兩極 (90°)：M = N = c ≈ 6399.594 km</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：橢球扁率採誇大示意（真實扁率 f ≈ 1/298.257）；全緯度恆滿足 N ≥ M。</text>
    </svg>`;
    const formulaLatex = `$$M = \\frac{a(1-e^2)}{W^3} = ${(M / 1000).toFixed(3)}\\text{ km}, \\quad N = \\frac{a}{W} = ${(N / 1000).toFixed(3)}\\text{ km}$$`;
    const readout = `緯度 φ = ${lat.toFixed(1)}° ｜ M = ${(M / 1000).toFixed(3)} km ｜ N = ${(N / 1000).toFixed(3)} km ｜ 平均半徑 √(MN) = ${(Ravg / 1000).toFixed(3)} km ｜ N−M = ${((N - M) / 1000).toFixed(3)} km`;
    return { svg, formulaLatex, readout };
  }

  function renderGEO_Step2(localT, st) {
    const hVal = st.hVal, nVal = st.nVal, HVal = hVal - nVal;
    const x0 = 400, yEll0 = 340, pxPerM = 1.45;
    const ellY = (x) => yEll0 + ((x - x0) * (x - x0)) / 4200;
    const geoY = (x) => ellY(x) - nVal * pxPerM - 10 * Math.sin((x - x0) / 85);
    const surfY = (x) => ellY(x) - hVal * pxPerM + 18 * Math.sin((x - x0) / 70) * Math.cos((x - x0) / 130);
    const makePath = (fn) => { let d = ''; for (let x = 60; x <= 740; x += 12) d += `${x === 60 ? 'M' : 'L'} ${x} ${fn(x).toFixed(1)} `; return d; };
    const yEll = ellY(x0), yGeo = geoY(x0), ySurf = surfY(x0);
    const xHleft = x0 - 54, xRight = x0 + 46;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 基準與坐標系統：參考橢球面、大地水準面、自然地表三層與 h、N、H 精確關係">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ② GEO-02：三基準面與 H = h − N 高程換算</text>
      ${svgBadge(32, 31, 1, true)}

      <path d="${makePath(ellY)}" fill="none" stroke="#1d4ed8" stroke-width="3.2"/>
      <text x="68" y="${(ellY(80) + 22).toFixed(1)}" fill="#1d4ed8" font-size="12.5" font-weight="800">參考橢球面（GRS80 / TWD97）</text>
      <path d="${makePath(geoY)}" fill="none" stroke="#15803d" stroke-width="3" stroke-dasharray="9 5"/>
      <text x="68" y="${(geoY(80) - 10).toFixed(1)}" fill="#15803d" font-size="12.5" font-weight="800">大地水準面（Geoid / TWVD2001）</text>
      <path d="${makePath(surfY)} L 740 460 L 60 460 Z" fill="rgba(120,53,15,0.08)"/>
      <path d="${makePath(surfY)}" fill="none" stroke="#78350f" stroke-width="3"/>
      <text x="68" y="${(surfY(80) - 12).toFixed(1)}" fill="#78350f" font-size="12.5" font-weight="800">自然地表地形（點 P）</text>

      <line x1="${x0}" y1="${ySurf.toFixed(1)}" x2="${x0}" y2="${Math.max(yEll, yGeo).toFixed(1)}" stroke="#0f172a" stroke-width="1.6" stroke-dasharray="4 3"/>
      <circle cx="${x0}" cy="${ySurf.toFixed(1)}" r="5.5" fill="#dc2626"/>
      <circle cx="${x0}" cy="${yGeo.toFixed(1)}" r="5" fill="#15803d"/>
      <circle cx="${x0}" cy="${yEll.toFixed(1)}" r="5" fill="#1d4ed8"/>

      <line x1="${xHleft - 8}" y1="${ySurf.toFixed(1)}" x2="${xRight + 10}" y2="${ySurf.toFixed(1)}" stroke="#78350f" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="${x0}" y1="${yGeo.toFixed(1)}" x2="${xRight + 10}" y2="${yGeo.toFixed(1)}" stroke="#15803d" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="${xHleft - 8}" y1="${yEll.toFixed(1)}" x2="${xRight + 10}" y2="${yEll.toFixed(1)}" stroke="#1d4ed8" stroke-width="1" stroke-dasharray="3 3"/>

      <line x1="${xHleft}" y1="${yEll.toFixed(1)}" x2="${xHleft}" y2="${ySurf.toFixed(1)}" stroke="#1d4ed8" stroke-width="2.8" marker-start="url(#arr-blue)" marker-end="url(#arr-blue)"/>
      <rect x="${xHleft - 115}" y="${((yEll + ySurf) / 2 - 14).toFixed(1)}" width="106" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#1d4ed8"/>
      <text x="${xHleft - 62}" y="${((yEll + ySurf) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#1d4ed8" font-size="12.5" font-weight="800">h = ${hVal.toFixed(1)} m</text>

      <line x1="${xRight}" y1="${yGeo.toFixed(1)}" x2="${xRight}" y2="${ySurf.toFixed(1)}" stroke="#dc2626" stroke-width="2.8" marker-start="url(#arr-red)" marker-end="url(#arr-red)"/>
      <rect x="${xRight + 10}" y="${((yGeo + ySurf) / 2 - 14).toFixed(1)}" width="128" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#dc2626"/>
      <text x="${xRight + 74}" y="${((yGeo + ySurf) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="800">正高 H = ${HVal.toFixed(1)} m</text>

      ${Math.abs(nVal) >= 1 ? `<line x1="${xRight}" y1="${yEll.toFixed(1)}" x2="${xRight}" y2="${yGeo.toFixed(1)}" stroke="#15803d" stroke-width="2.8" marker-start="url(#arr-green)" marker-end="url(#arr-green)"/>` : ''}
      <rect x="${xRight + 10}" y="${((yEll + yGeo) / 2 - 14).toFixed(1)}" width="142" height="28" rx="5" fill="rgba(255,255,255,0.92)" stroke="#15803d"/>
      <text x="${xRight + 81}" y="${((yEll + yGeo) / 2 + 5).toFixed(1)}" text-anchor="middle" fill="#15803d" font-size="12.5" font-weight="800">起伏 N = ${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)} m</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：垂直起伏採誇大示意；臺灣地區 N 多為 +15～+28 m（大地水準面高於橢球面）。</text>
    </svg>`;
    const formulaLatex = `$$H = h - N = ${hVal.toFixed(1)} - (${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)}) = ${HVal.toFixed(1)}\\text{ m}$$`;
    const readout = `橢球高 h = ${hVal.toFixed(1)} m ｜ 大地起伏 N = ${nVal >= 0 ? '+' : ''}${nVal.toFixed(1)} m ｜ 正高 H = h − N = ${HVal.toFixed(1)} m`;
    return { svg, formulaLatex, readout };
  }

  function renderGEO_Step3(localT, st) {
    const Hm = st.Hm; // 0..3000 m mean elevation
    const Dg = 1000.0; // m ground distance
    const R = 6371000.0;
    const elevFactor = 1 - Hm / R;
    const Dell = Dg * elevFactor;
    const kTM2 = 0.9999 * (1 + (50000 * 50000) / (2 * R * R)); // at x = 50 km
    const Dmap = Dell * kTM2;
    const corrElevMm = (Dell - Dg) * 1000;
    const corrProjMm = (Dmap - Dell) * 1000;
    const totalCorrMm = (Dmap - Dg) * 1000;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 控制測量計算：實地距離高程歸化至橢球面再投影至 TM2 平面">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ③ GEO-03：距離兩次歸化（實地→橢球→TM2 平面）</text>
      ${svgBadge(32, 31, 2, true)}

      <!-- 3-stage Reduction Boxes -->
      <rect x="32" y="96" width="215" height="165" rx="10" fill="#fff" stroke="#d97706" stroke-width="2.2"/>
      <text x="50" y="126" fill="#b45309" font-size="14" font-weight="800">1. 實地水平距 D<tspan dy="2" font-size="9.5">實</tspan></text>
      <text x="50" y="162" fill="#0f172a" font-size="18" font-weight="800">${Dg.toFixed(3)} m</text>
      <text x="50" y="196" fill="#475569" font-size="12">工區平均高程 H<tspan dy="2" font-size="9">m</tspan><tspan dy="-2"> = ${Hm} m</tspan></text>
      <text x="50" y="222" fill="#475569" font-size="12">高程歸化：${corrElevMm.toFixed(1)} mm</text>

      <line x1="252" y1="178" x2="286" y2="178" stroke="#0f172a" stroke-width="2.5" marker-end="url(#arr-dark)"/>

      <rect x="292" y="96" width="215" height="165" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="2.2"/>
      <text x="310" y="126" fill="#1d4ed8" font-size="14" font-weight="800">2. 橢球面弧長 D<tspan dy="2" font-size="9.5">橢</tspan></text>
      <text x="310" y="162" fill="#0f172a" font-size="18" font-weight="800">${Dell.toFixed(4)} m</text>
      <text x="310" y="196" fill="#475569" font-size="12">歸化係數 = ${elevFactor.toFixed(7)}</text>
      <text x="310" y="222" fill="#475569" font-size="12">投影尺度 k = ${kTM2.toFixed(6)}</text>

      <line x1="512" y1="178" x2="546" y2="178" stroke="#0f172a" stroke-width="2.5" marker-end="url(#arr-dark)"/>

      <rect x="552" y="96" width="215" height="165" rx="10" fill="#fff" stroke="#15803d" stroke-width="2.2"/>
      <text x="570" y="126" fill="#15803d" font-size="14" font-weight="800">3. TM2 平面距 D<tspan dy="2" font-size="9.5">圖</tspan></text>
      <text x="570" y="162" fill="#15803d" font-size="18" font-weight="800">${Dmap.toFixed(4)} m</text>
      <text x="570" y="196" fill="#475569" font-size="12">投影改正：${corrProjMm.toFixed(1)} mm</text>
      <text x="570" y="222" fill="#dc2626" font-size="12.5" font-weight="800">總差值：${totalCorrMm.toFixed(1)} mm</text>

      <rect x="32" y="295" width="735" height="96" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="52" y="326" fill="#ffd166" font-size="13.5" font-weight="800">工程意義：高海拔工區（H<tspan dy="2" font-size="9.5">m</tspan><tspan dy="-2"> = ${Hm} m）每公里實地與地圖相差 ${Math.abs(totalCorrMm).toFixed(1)} mm（${Math.abs(totalCorrMm).toFixed(0)} ppm）</tspan></text>
      <text x="52" y="356" fill="#e2e8f0" font-size="12.5">若直接用 TM2 坐標反算距離放樣橋梁或隧道，必須先除以合併係數還原為實地距，或採工區獨立坐標系。</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：設測區距 TM2 中央經線 121°E 橫距 x = 50 km（k ≈ 0.999931）。</text>
    </svg>`;
    const formulaLatex = `$$D_{\\text{圖}} = D_{\\text{實}}\\left(1 - \\frac{H_m}{R}\\right)k = 1000\\left(1 - \\frac{${Hm}}{6371000}\\right)(${kTM2.toFixed(6)}) = ${Dmap.toFixed(4)}\\text{ m}$$`;
    const readout = `海拔 Hm = ${Hm} m ｜ 高程歸化 = ${corrElevMm.toFixed(1)} mm ｜ TM2 投影改正 = ${corrProjMm.toFixed(1)} mm ｜ 合併總差 = ${totalCorrMm.toFixed(1)} mm`;
    return { svg, formulaLatex, readout };
  }

  function renderGEO_Step4(localT, st) {
    const H = st.gravH; // 0..3500 m
    const fa = 0.3086 * H; // mGal
    const bouguer = -0.1119 * H; // mGal (rho = 2.67 g/cm^3)
    const net = fa + bouguer;
    const peakY = 300 - (H / 3500) * 165;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 重力測量與大地起伏：自由空氣與布蓋板重力改正及移去恢復法">
      ${svgDefs()}
      <rect x="18" y="14" width="400" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#fb923c" stroke-width="1.5"/>
      <text x="48" y="36" fill="#fdba74" font-size="13" font-weight="800">步驟 ④ GEO-04：自由空氣與布蓋重力改正（RCR 移去恢復）</text>
      ${svgBadge(32, 31, 3, true)}

      <!-- Mountain & Geoid -->
      <line x1="40" y1="300" x2="435" y2="300" stroke="#15803d" stroke-width="2.4" stroke-dasharray="7 4"/>
      <text x="48" y="320" fill="#15803d" font-size="12" font-weight="800">大地水準面 H = 0 m</text>
      <path d="M 50 300 L 160 ${peakY.toFixed(1)} L 315 ${peakY.toFixed(1)} L 425 300 Z" fill="rgba(217,119,6,0.2)" stroke="#b45309" stroke-width="2.4"/>
      <circle cx="238" cy="${peakY.toFixed(1)}" r="6" fill="#dc2626"/>
      <line x1="238" y1="${peakY.toFixed(1)}" x2="238" y2="300" stroke="#dc2626" stroke-width="2.2" marker-start="url(#arr-red)" marker-end="url(#arr-red)"/>
      <text x="248" y="${((peakY + 300) / 2).toFixed(1)}" fill="#dc2626" font-size="13" font-weight="800">測站高程 H = ${H} m</text>

      <!-- Right: Breakdown Card -->
      <rect x="460" y="72" width="318" height="286" rx="10" fill="rgba(15,21,32,0.92)" stroke="#fb923c" stroke-width="1.5"/>
      <text x="478" y="102" fill="#ffd166" font-size="13.5" font-weight="800">重力化算改正值（ρ = 2.67 g/cm³）</text>
      <text x="478" y="138" fill="#6ee7b7" font-size="13">① 自由空氣改正 = +${fa.toFixed(1)} mGal</text>
      <text x="478" y="160" fill="#94a3b8" font-size="11.5">   （距地心變遠重力減弱，歸算回水準面加回）</text>
      <text x="478" y="196" fill="#fca5a5" font-size="13">② 布蓋板改正 = ${bouguer.toFixed(1)} mGal</text>
      <text x="478" y="218" fill="#94a3b8" font-size="11.5">   （扣除山體無限平板之額外向下引力）</text>
      <text x="478" y="256" fill="#7dd3fc" font-size="13.5" font-weight="800">合併淨改正 = +${net.toFixed(1)} mGal</text>
      <line x1="478" y1="274" x2="758" y2="274" stroke="#334155"/>
      <text x="478" y="300" fill="#ffd166" font-size="12" font-weight="700">臺灣大地起伏模式（RCR 移去恢復法）：</text>
      <text x="478" y="324" fill="#cbd5e1" font-size="11.5">長波長(EGM) ＋ 中波長(Stokes) ＋ 短波長(DEM)</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：1 mGal = 10⁻⁵ m/s²；地表標準重力約 980,000 mGal。</text>
    </svg>`;
    const formulaLatex = `$$\\Delta g_{\\text{FA}} = +0.3086 H = +${fa.toFixed(1)}\\text{ mGal}, \\quad \\Delta g_{\\text{B}} = -0.1119 H = ${bouguer.toFixed(1)}\\text{ mGal}$$`;
    const readout = `測站高程 H = ${H} m ｜ 自由空氣改正 +${fa.toFixed(1)} mGal ｜ 布蓋板改正 ${bouguer.toFixed(1)} mGal ｜ 合併淨改正 +${net.toFixed(1)} mGal`;
    return { svg, formulaLatex, readout };
  }

  function renderGEO_Step5(localT, st) {
    const mode = st.gnssMode || 'dd'; // 'spp' | 'sd' | 'dd' | 'td'
    const map = {
      spp: { name: '單點定位 (SPP)', acc: '3～10 m', elim: [false, false, false, false], eq: '\\Phi = \\rho + c(dt_r - dt^s) - I + T + \\lambda N' },
      sd: { name: '站間單差 (SD)', acc: '數十 cm～m', elim: [true, false, true, false], eq: '\\Delta\\Phi = \\Delta\\rho + c\\Delta dt_r + \\lambda\\Delta N' },
      dd: { name: '站星雙差 (DD / RTK Fix)', acc: '1～2 cm（主力）', elim: [true, true, true, false], eq: '\\nabla\\Delta\\Phi = \\nabla\\Delta\\rho + \\lambda\\nabla\\Delta N\\;(\\text{整數固定})' },
      td: { name: '歷元三差 (TD)', acc: '分米級（偵週跳）', elim: [true, true, true, true], eq: '\\delta\\nabla\\Delta\\Phi = \\delta\\nabla\\Delta\\rho\\;(\\text{無 }N\\text{ 但雜訊}\\sqrt{2}\\times)' }
    };
    const m = map[mode];
    const items = ['衛星時鐘差 dtˢ', '接收儀時鐘差 dtᵣ', '短基線電離/對流層', '整數週波未定值 N'];

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 衛星定位測量：GNSS 單差、雙差、三差消除誤差機制比較">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ⑤ GEO-05：${m.name}（精度：${m.acc}）</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Left: Satellites & Stations -->
      <circle cx="145" cy="96" r="11" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
      <text x="128" y="78" fill="#0f172a" font-size="12" font-weight="800">衛星 j</text>
      ${mode !== 'spp' && mode !== 'sd' ? `<circle cx="315" cy="96" r="11" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/><text x="298" y="78" fill="#0f172a" font-size="12" font-weight="800">衛星 k</text>` : ''}

      <line x1="145" y1="107" x2="125" y2="310" stroke="#1d4ed8" stroke-width="2.2"/>
      ${mode !== 'spp' ? `<line x1="145" y1="107" x2="335" y2="310" stroke="#1d4ed8" stroke-width="2.2"/>` : ''}
      ${mode === 'dd' || mode === 'td' ? `<line x1="315" y1="107" x2="125" y2="310" stroke="#15803d" stroke-width="2.2"/><line x1="315" y1="107" x2="335" y2="310" stroke="#15803d" stroke-width="2.2"/>` : ''}

      <rect x="98" y="310" width="54" height="28" rx="5" fill="#1d4ed8"/>
      <text x="125" y="358" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">參考站 A</text>
      ${mode !== 'spp' ? `<rect x="308" y="310" width="54" height="28" rx="5" fill="#15803d"/><text x="335" y="358" text-anchor="middle" fill="#0f172a" font-size="12.5" font-weight="800">流動站 B</text>` : ''}

      <!-- Right: Error Elimination Checklist -->
      <rect x="420" y="72" width="355" height="290" rx="10" fill="rgba(15,21,32,0.92)" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="440" y="106" fill="#ffd166" font-size="14" font-weight="800">誤差項消除狀態對照</text>
      ${items.map((lbl, idx) => {
        const ok = m.elim[idx];
        return `<g>
          <rect x="440" y="${126 + idx * 54}" width="315" height="42" rx="7" fill="${ok ? 'rgba(52,211,153,0.16)' : 'rgba(248,113,113,0.14)'}" stroke="${ok ? '#34d399' : '#f87171'}"/>
          <text x="456" y="${152 + idx * 54}" fill="${ok ? '#6ee7b7' : '#fca5a5'}" font-size="13" font-weight="700">${ok ? '✓ 已消除' : '✗ 仍殘留'}：${lbl}</text>
        </g>`;
      }).join('')}
      <text x="18" y="446" fill="#475569" font-size="11.5">註：多路徑效應無法靠差分消除；雙差保留整數模糊度 ∇ΔN，以 LAMBDA 固定解達公分級 RTK。</text>
    </svg>`;
    const formulaLatex = `$$${m.eq}$$`;
    const readout = `定位模式：${m.name} ｜ 典型精度：${m.acc} ｜ 已消除項目：${items.filter((_, i) => m.elim[i]).join('、') || '無（原始觀測）'}`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // PHO 航空測量學 (5 Independent Step Animations)
  // =========================================================================
  function renderPHO_Step1(localT, st) {
    const dh = st.bldgH; // 10..120 m building height
    const H = 500; // m flight height
    const rMm = 80; // mm radial distance from principal point
    const drMm = (rMm * dh) / H;
    const leanPx = (drMm / 19.2) * 58;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 類比攝影測量：中心投影建物高差位移 Δr = r·Δh/H">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ① PHO-01：中心投影與高差位移（Relief Displacement）</text>
      ${svgBadge(32, 31, 0, true)}

      <!-- Perspective Center O -->
      <circle cx="240" cy="72" r="8" fill="#0f172a"/>
      <text x="256" y="76" fill="#0f172a" font-size="13" font-weight="800">透視中心 O（航高 H = 500 m）</text>
      <!-- Vertical optical axis -->
      <line x1="240" y1="72" x2="240" y2="390" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="170" y="408" fill="#475569" font-size="12" font-weight="700">像底點 N (輻射中心)</text>

      <!-- Image Plane -->
      <line x1="120" y1="168" x2="540" y2="168" stroke="#d97706" stroke-width="3.5"/>
      <text x="548" y="172" fill="#b45309" font-size="12.5" font-weight="800">正像片面</text>

      <!-- Ground & Building -->
      <line x1="80" y1="390" x2="720" y2="390" stroke="#2d4739" stroke-width="2.6"/>
      <rect x="520" y="${(390 - dh * 1.45).toFixed(1)}" width="46" height="${(dh * 1.45).toFixed(1)}" fill="rgba(29,78,216,0.22)" stroke="#1d4ed8" stroke-width="2.2"/>
      <text x="574" y="${(390 - dh * 0.72).toFixed(1)}" fill="#1d4ed8" font-size="13" font-weight="800">建物高 Δh = ${dh} m</text>

      <!-- Rays to base & top -->
      <line x1="240" y1="72" x2="520" y2="390" stroke="#15803d" stroke-width="2"/>
      <line x1="240" y1="72" x2="520" y2="${(390 - dh * 1.45).toFixed(1)}" stroke="#dc2626" stroke-width="2.4"/>

      <!-- Image displacement bar Δr -->
      <line x1="324" y1="168" x2="${(324 + leanPx).toFixed(1)}" y2="168" stroke="#dc2626" stroke-width="6"/>
      <text x="${(324 + leanPx / 2).toFixed(1)}" y="154" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="800">Δr = ${drMm.toFixed(2)} mm</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：高差位移必由像底點向外輻射（建物愈高、離中心 r 愈遠傾倒愈嚴重）；固定 r = 80 mm、H = 500 m。</text>
    </svg>`;
    const formulaLatex = `$$\\Delta r = \\frac{r \\cdot \\Delta h}{H} = \\frac{80\\text{ mm} \\times ${dh}\\text{ m}}{500\\text{ m}} = ${drMm.toFixed(2)}\\text{ mm}$$`;
    const readout = `建物高度 Δh = ${dh} m ｜ 像點徑向距 r = 80 mm ｜ 航高 H = 500 m ｜ 像片高差位移 Δr = ${drMm.toFixed(2)} mm（向外傾倒）`;
    return { svg, formulaLatex, readout };
  }

  function renderPHO_Step2(localT, st) {
    const H = st.H; // 200..2000 m
    const fMm = 50, pUm = 5;
    const scaleDenom = Math.round(H / (fMm / 1000));
    const gsdCm = ((pUm * 1e-6 * H) / (fMm * 1e-3)) * 100;
    const camY = 205 - ((H - 200) / 1800) * 95;
    const imgY = camY + 56, groundY = 395, o1x = 245, o2x = 515, Px = 392, Py = 372;
    const t1 = (imgY - camY) / (Py - camY);
    const p1x = o1x + (Px - o1x) * t1, p2x = o2x + (Px - o2x) * t1;
    const halfImg = 66, gF = (groundY - camY) / (imgY - camY);
    const ovL = Math.max(40, o2x - halfImg * gF), ovR = Math.min(760, o1x + halfImg * gF);
    const rayP = Math.max(0.3, Math.min(1, localT * 1.2));

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 解析攝影測量：雙攝站基線 B、焦距 f、像點 p1/p2、60% 重疊區與共線交會">
      ${svgDefs()}
      <rect x="18" y="14" width="380" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ② PHO-02：共線條件、像點 p₁/p₂ 與光束交會</text>
      ${svgBadge(32, 31, 1, true)}

      <path d="M 40 405 Q 230 390 392 372 T 760 400 L 760 460 L 40 460 Z" fill="rgba(45,71,57,0.14)"/>
      <path d="M 40 405 Q 230 390 392 372 T 760 400" fill="none" stroke="#2d4739" stroke-width="2.4"/>

      <!-- Baseline B -->
      <line x1="${o1x}" y1="${camY.toFixed(1)}" x2="${o2x}" y2="${camY.toFixed(1)}" stroke="#1d4ed8" stroke-width="2.2" marker-start="url(#arr-blue)" marker-end="url(#arr-blue)"/>
      <text x="${(o1x + o2x) / 2 - 42}" y="${(camY - 10).toFixed(1)}" fill="#1d4ed8" font-size="13" font-weight="800">攝影基線 B</text>

      <!-- Cameras & Image Planes -->
      ${[[o1x, 'O₁'], [o2x, 'O₂']].map(([ox, lbl]) => `
        <rect x="${ox - 18}" y="${(camY - 10).toFixed(1)}" width="36" height="16" rx="3" fill="#0f172a"/>
        <text x="${ox - 12}" y="${(camY - 16).toFixed(1)}" fill="#0f172a" font-size="13" font-weight="800">${lbl}</text>
        <line x1="${ox - halfImg}" y1="${imgY.toFixed(1)}" x2="${ox + halfImg}" y2="${imgY.toFixed(1)}" stroke="#d97706" stroke-width="3.5"/>
      `).join('')}
      <line x1="${o1x - 52}" y1="${camY.toFixed(1)}" x2="${o1x - 52}" y2="${imgY.toFixed(1)}" stroke="#b45309" stroke-width="2" marker-start="url(#arr-amber)" marker-end="url(#arr-amber)"/>
      <text x="${o1x - 95}" y="${((camY + imgY) / 2 + 4).toFixed(1)}" fill="#b45309" font-size="12.5" font-weight="800">焦距 f</text>

      <!-- 60% Overlap -->
      ${ovR > ovL ? `<rect x="${ovL.toFixed(1)}" y="${groundY - 10}" width="${(ovR - ovL).toFixed(1)}" height="18" fill="rgba(234,179,8,0.45)" stroke="#b45309"/><text x="${((ovL + ovR) / 2).toFixed(1)}" y="${groundY + 24}" text-anchor="middle" fill="#b45309" font-size="12" font-weight="800">立體重疊區（60%）</text>` : ''}

      <!-- Collinear Rays -->
      <line x1="${o1x}" y1="${camY.toFixed(1)}" x2="${(o1x + (Px - o1x) * rayP).toFixed(1)}" y2="${(camY + (Py - camY) * rayP).toFixed(1)}" stroke="#dc2626" stroke-width="2.6"/>
      <line x1="${o2x}" y1="${camY.toFixed(1)}" x2="${(o2x + (Px - o2x) * rayP).toFixed(1)}" y2="${(camY + (Py - camY) * rayP).toFixed(1)}" stroke="#15803d" stroke-width="2.6"/>
      <circle cx="${p1x.toFixed(1)}" cy="${imgY.toFixed(1)}" r="5" fill="#dc2626" stroke="#fff"/>
      <text x="${(p1x + 8).toFixed(1)}" y="${(imgY - 6).toFixed(1)}" fill="#dc2626" font-size="12" font-weight="800">p<tspan dy="2" font-size="9">1</tspan></text>
      <circle cx="${p2x.toFixed(1)}" cy="${imgY.toFixed(1)}" r="5" fill="#15803d" stroke="#fff"/>
      <text x="${(p2x - 24).toFixed(1)}" y="${(imgY - 6).toFixed(1)}" fill="#15803d" font-size="12" font-weight="800">p<tspan dy="2" font-size="9">2</tspan></text>
      <circle cx="${Px}" cy="${Py}" r="6" fill="#dc2626" stroke="#ffd166" stroke-width="2"/>
      <text x="${Px - 36}" y="${Py - 12}" fill="#dc2626" font-size="12.5" font-weight="800">物點 P(X,Y,Z)</text>

      <!-- Live HUD -->
      <rect x="530" y="14" width="250" height="62" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.4"/>
      <text x="544" y="38" fill="#ffd166" font-size="12.5" font-weight="800">比例尺 = 1 : ${scaleDenom.toLocaleString()}</text>
      <text x="544" y="60" fill="#6ee7b7" font-size="12.5" font-weight="800">GSD = ${gsdCm.toFixed(1)} cm（H=${H} m）</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：焦距 f = 50 mm、像元 p = 5 μm；改變相對航高 H 即時更新比例尺與地面取樣距離 GSD。</text>
    </svg>`;
    const formulaLatex = `$$S = \\frac{f}{H} = \\frac{1}{${scaleDenom.toLocaleString()}}, \\qquad \\text{GSD} = \\frac{p \\cdot H}{f} = ${gsdCm.toFixed(1)}\\text{ cm}$$`;
    const readout = `相對航高 H = ${H} m ｜ 像片比例尺 = 1:${scaleDenom.toLocaleString()} ｜ 地面解析度 GSD = ${gsdCm.toFixed(1)} cm`;
    return { svg, formulaLatex, readout };
  }

  function renderPHO_Step3(localT, st) {
    const mode = st.orthoMode || 'true'; // 'trad' | 'true' | 'lidar'
    const titles = {
      trad: '傳統正射影像（僅用 DTM → 建物傾倒與鬼影）',
      true: '真正射影像 True Ortho（DSM＋Z-buffer 遮蔽偵測＋多像片補填）',
      lidar: '空載光達 LiDAR 多回波穿透（首次回波 DSM vs 末次回波 DTM）'
    };
    let body = '';
    if (mode === 'trad') {
      body = `
        <rect x="110" y="130" width="210" height="220" rx="8" fill="#fff" stroke="#dc2626" stroke-width="2"/>
        <text x="130" y="160" fill="#dc2626" font-size="13" font-weight="800">傳統正射瑕疵</text>
        <rect x="160" y="210" width="80" height="80" fill="rgba(29,78,216,0.22)" stroke="#1d4ed8" stroke-width="2"/>
        <polygon points="160,210 240,210 285,245 205,245" fill="rgba(220,38,38,0.32)" stroke="#dc2626" stroke-width="2"/>
        <text x="140" y="316" fill="#dc2626" font-size="12" font-weight="700">屋頂外傾遮蔽道路＋雙重鬼影</text>
        <rect x="370" y="130" width="350" height="220" rx="8" fill="rgba(15,21,32,0.9)" stroke="#f87171"/>
        <text x="392" y="170" fill="#fca5a5" font-size="14" font-weight="800">成因：只用裸地 DTM 糾正</text>
        <text x="392" y="206" fill="#e2e8f0" font-size="12.5">• 高樓屋頂未納入高程模型，仍殘留中心投影高差位移</text>
        <text x="392" y="236" fill="#e2e8f0" font-size="12.5">• 屋頂像素被重複貼到後方被遮蔽路面（Double Mapping）</text>
        <text x="392" y="266" fill="#ffd166" font-size="12.5">• 都會區高樓套疊地籍線會嚴重錯位！</text>`;
    } else if (mode === 'true') {
      body = `
        <rect x="110" y="130" width="210" height="220" rx="8" fill="#fff" stroke="#15803d" stroke-width="2"/>
        <text x="130" y="160" fill="#15803d" font-size="13" font-weight="800">真正射影像成果</text>
        <rect x="175" y="210" width="80" height="80" fill="rgba(21,128,61,0.25)" stroke="#15803d" stroke-width="2.4"/>
        <text x="148" y="316" fill="#15803d" font-size="12" font-weight="700">屋頂精準正射無傾倒、無鬼影</text>
        <rect x="370" y="130" width="350" height="220" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399"/>
        <text x="392" y="170" fill="#6ee7b7" font-size="14" font-weight="800">產製三步驟（反算間接法）</text>
        <text x="392" y="206" fill="#e2e8f0" font-size="12.5">1. 以密集匹配（SGM）產製含建物之高解析 DSM</text>
        <text x="392" y="236" fill="#e2e8f0" font-size="12.5">2. 透過 Z-buffer 演算法偵測並標記遮蔽死角區</text>
        <text x="392" y="266" fill="#ffd166" font-size="12.5">3. 由鄰近高重疊像片鑲嵌補填遮蔽區（消除鬼影）</text>`;
    } else {
      body = `
        <line x1="80" y1="355" x2="720" y2="355" stroke="#78350f" stroke-width="3"/>
        <ellipse cx="260" cy="240" rx="75" ry="52" fill="rgba(21,128,61,0.28)" stroke="#15803d" stroke-width="2"/>
        <ellipse cx="520" cy="230" rx="85" ry="58" fill="rgba(21,128,61,0.28)" stroke="#15803d" stroke-width="2"/>
        <rect x="372" y="82" width="56" height="18" rx="4" fill="#0f172a"/>
        <text x="438" y="96" fill="#0f172a" font-size="12.5" font-weight="800">空載光達 LiDAR 脈衝</text>
        <line x1="400" y1="100" x2="260" y2="210" stroke="#dc2626" stroke-width="2.4"/>
        <line x1="400" y1="100" x2="260" y2="355" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6 4"/>
        <line x1="400" y1="100" x2="520" y2="200" stroke="#dc2626" stroke-width="2.4"/>
        <line x1="400" y1="100" x2="520" y2="355" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="260" cy="210" r="6" fill="#dc2626"/><text x="155" y="202" fill="#dc2626" font-size="12" font-weight="800">首次回波 → DSM</text>
        <circle cx="260" cy="355" r="6" fill="#1d4ed8"/><text x="155" y="380" fill="#1d4ed8" font-size="12" font-weight="800">末次回波（穿透樹冠）→ DTM</text>`;
    }

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 數位攝影測量與光達：傳統正射、真正射影像與光達多回波比較">
      ${svgDefs()}
      <rect x="18" y="14" width="540" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#34d399" stroke-width="1.5"/>
      <text x="48" y="36" fill="#6ee7b7" font-size="13" font-weight="800">步驟 ③ PHO-03：${titles[mode]}</text>
      ${svgBadge(32, 31, 2, true)}
      ${body}
      <text x="18" y="446" fill="#475569" font-size="11.5">註：核線影像將匹配搜尋從 2D 降為 1D；密林區裸地 DTM 仍以空載光達穿透力最優。</text>
    </svg>`;
    const formulaLatex = mode === 'lidar'
      ? `$$\\mathbf{X}_{\\text{ground}} = \\mathbf{X}_{\\text{GNSS}} + \\mathbf{R}_{\\text{IMU}}\\left(\\mathbf{a}_{\\text{lever}} + \\mathbf{R}_{\\text{bore}}\\cdot\\mathbf{r}_{\\text{laser}}\\right)$$`
      : `$$\\rho_{\\text{NCC}} = \\frac{\\sum (g_L - \\bar{g}_L)(g_R - \\bar{g}_R)}{\\sqrt{\\sum (g_L - \\bar{g}_L)^2 \\sum (g_R - \\bar{g}_R)^2}} \\in [-1, 1]$$`;
    const readout = `目前檢視：${titles[mode]}`;
    return { svg, formulaLatex, readout };
  }

  function renderPHO_Step4(localT, st) {
    const red = st.redRefl; // 0.02..0.60
    const nir = st.nirRefl; // 0.02..0.75
    const ndvi = (nir - red) / Math.max(0.001, nir + red);
    const cls = ndvi < 0 ? { txt: '水體 / 濕地（NIR 強吸收）', col: '#0284c7' }
      : ndvi < 0.2 ? { txt: '裸土 / 建物 / 崩塌地', col: '#b45309' }
      : ndvi < 0.5 ? { txt: '稀疏草地 / 農作初期', col: '#65a30d' }
      : { txt: '健康茂密植被（明顯紅邊效應）', col: '#15803d' };

    const yOf = (v) => 365 - (v / 0.8) * 240;
    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 遙感探測物理：地物波譜反射曲線與 NDVI 互動計算">
      ${svgDefs()}
      <rect x="18" y="14" width="430" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="${cls.col}" stroke-width="1.6"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ④ PHO-04：波譜反射曲線與 NDVI = ${ndvi.toFixed(3)}</text>
      ${svgBadge(32, 31, 3, true)}

      <line x1="85" y1="365" x2="735" y2="365" stroke="#334155" stroke-width="2"/>
      <line x1="85" y1="100" x2="85" y2="365" stroke="#334155" stroke-width="2"/>
      <text x="35" y="130" fill="#475569" font-size="11">0.8</text>
      <text x="35" y="245" fill="#475569" font-size="11">0.4</text>
      <text x="35" y="365" fill="#475569" font-size="11">0.0</text>

      <!-- Reference Vegetation Curve -->
      <path d="M 130 345 L 220 320 L 320 348 L 470 160 L 660 220" fill="none" stroke="rgba(21,128,61,0.35)" stroke-width="2.4" stroke-dasharray="6 4"/>
      <text x="485" y="146" fill="#15803d" font-size="11.5" font-weight="700">典型健康植被參考曲線</text>

      <!-- Red & NIR vertical bands -->
      <rect x="295" y="110" width="50" height="255" fill="rgba(220,38,38,0.08)"/>
      <rect x="445" y="110" width="55" height="255" fill="rgba(21,128,61,0.08)"/>
      <text x="320" y="388" text-anchor="middle" fill="#dc2626" font-size="12.5" font-weight="800">紅光 Red (0.65μm)</text>
      <text x="472" y="388" text-anchor="middle" fill="#15803d" font-size="12.5" font-weight="800">近紅外 NIR (0.85μm)</text>

      <!-- Interactive Red -> NIR segment -->
      <line x1="320" y1="${yOf(red).toFixed(1)}" x2="472" y2="${yOf(nir).toFixed(1)}" stroke="${cls.col}" stroke-width="3.6"/>
      <circle cx="320" cy="${yOf(red).toFixed(1)}" r="7" fill="#dc2626" stroke="#fff" stroke-width="1.8"/>
      <text x="242" y="${(yOf(red) - 8).toFixed(1)}" fill="#dc2626" font-size="12.5" font-weight="800">Red=${red.toFixed(2)}</text>
      <circle cx="472" cy="${yOf(nir).toFixed(1)}" r="7" fill="#15803d" stroke="#fff" stroke-width="1.8"/>
      <text x="486" y="${(yOf(nir) - 8).toFixed(1)}" fill="#15803d" font-size="12.5" font-weight="800">NIR=${nir.toFixed(2)}</text>

      <rect x="520" y="72" width="252" height="62" rx="8" fill="rgba(15,21,32,0.9)" stroke="${cls.col}" stroke-width="1.5"/>
      <text x="536" y="96" fill="#ffd166" font-size="13" font-weight="800">判讀：${cls.txt}</text>
      <text x="536" y="118" fill="#cbd5e1" font-size="12">NDVI 範圍 [−1, +1]</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：颱風多雲時須改用主動微波 SAR 穿透雲層；無雲時以 NDVI 監測植生與崩塌地。</text>
    </svg>`;
    const formulaLatex = `$$\\text{NDVI} = \\frac{\\text{NIR} - \\text{Red}}{\\text{NIR} + \\text{Red}} = \\frac{${nir.toFixed(2)} - ${red.toFixed(2)}}{${nir.toFixed(2)} + ${red.toFixed(2)}} = ${ndvi.toFixed(3)}$$`;
    const readout = `Red 反射率 = ${red.toFixed(2)} ｜ NIR 反射率 = ${nir.toFixed(2)} ｜ NDVI = ${ndvi.toFixed(3)} ｜ 判讀地物：${cls.txt}`;
    return { svg, formulaLatex, readout };
  }

  function renderPHO_Step5(localT, st) {
    const x33 = st.bldgOk; // 20..50
    // 3x3 Confusion matrix: rows = classified, cols = ground truth
    const m = [[45, 2, 3], [1, 38, 1], [4, 50 - x33, x33]];
    const rowSum = m.map((r) => r.reduce((a, b) => a + b, 0));
    const colSum = [0, 1, 2].map((c) => m[0][c] + m[1][c] + m[2][c]);
    const N = rowSum.reduce((a, b) => a + b, 0);
    const diag = m[0][0] + m[1][1] + m[2][2];
    const OA = (diag / N) * 100;
    const PA3 = (x33 / colSum[2]) * 100;
    const UA3 = (x33 / rowSum[2]) * 100;
    const pe = (rowSum[0] * colSum[0] + rowSum[1] * colSum[1] + rowSum[2] * colSum[2]) / (N * N);
    const kappa = (diag / N - pe) / (1 - pe);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 影像判釋與分類：混淆矩陣計算整體精度 OA、PA、UA 與 Kappa 係數">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ⑤ PHO-05：混淆矩陣與 Kappa 精度評估</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Left: 3x3 Matrix Table -->
      <rect x="30" y="76" width="380" height="270" rx="8" fill="#fff" stroke="#334155" stroke-width="1.8"/>
      <rect x="30" y="76" width="380" height="48" rx="8" fill="#1e293b"/>
      <text x="52" y="106" fill="#ffd166" font-size="12.5" font-weight="800">分類＼真值</text>
      <text x="165" y="106" fill="#f3efe6" font-size="12.5" font-weight="800">林地</text>
      <text x="235" y="106" fill="#f3efe6" font-size="12.5" font-weight="800">水體</text>
      <text x="305" y="106" fill="#f3efe6" font-size="12.5" font-weight="800">建物</text>
      <text x="362" y="106" fill="#7dd3fc" font-size="12" font-weight="700">列和</text>

      ${['林地', '水體', '建物'].map((lbl, r) => `
        <line x1="30" y1="${124 + r * 58}" x2="410" y2="${124 + r * 58}" stroke="#cbd5e1"/>
        <text x="58" y="${158 + r * 58}" fill="#0f172a" font-size="13" font-weight="800">${lbl}</text>
        ${m[r].map((val, c) => `
          <rect x="${142 + c * 70}" y="${132 + r * 58}" width="54" height="40" rx="5" fill="${r === c ? 'rgba(52,211,153,0.28)' : 'rgba(248,113,113,0.12)'}" stroke="${r === c ? '#15803d' : '#cbd5e1'}"/>
          <text x="${169 + c * 70}" y="${158 + r * 58}" text-anchor="middle" fill="${r === c ? '#14532d' : '#475569'}" font-size="14" font-weight="800">${val}</text>
        `).join('')}
        <text x="374" y="${158 + r * 58}" text-anchor="middle" fill="#1d4ed8" font-size="13" font-weight="800">${rowSum[r]}</text>
      `).join('')}
      <line x1="30" y1="298" x2="410" y2="298" stroke="#334155" stroke-width="1.5"/>
      <text x="52" y="328" fill="#15803d" font-size="12.5" font-weight="800">行和</text>
      ${colSum.map((v, c) => `<text x="${169 + c * 70}" y="328" text-anchor="middle" fill="#15803d" font-size="13" font-weight="800">${v}</text>`).join('')}
      <text x="374" y="328" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="800">N=${N}</text>

      <!-- Right: Live Accuracy Metrics -->
      <rect x="435" y="76" width="340" height="270" rx="10" fill="rgba(15,21,32,0.92)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="455" y="112" fill="#ffd166" font-size="14" font-weight="800">即時分類精度評估指標</text>
      <text x="455" y="152" fill="#6ee7b7" font-size="14" font-weight="800">整體精度 OA = ${OA.toFixed(1)}%</text>
      <text x="455" y="190" fill="#7dd3fc" font-size="14" font-weight="800">Kappa 係數 κ̂ = ${kappa.toFixed(3)}</text>
      <text x="455" y="232" fill="#f3efe6" font-size="13">建物製圖者精度 PA = ${PA3.toFixed(1)}%（漏分 ${(100 - PA3).toFixed(1)}%）</text>
      <text x="455" y="264" fill="#f3efe6" font-size="13">建物使用者精度 UA = ${UA3.toFixed(1)}%（錯分 ${(100 - UA3).toFixed(1)}%）</text>
      <text x="455" y="308" fill="#cbd5e1" font-size="12">口訣：橫列看「使用者 UA」、直行看「製圖者 PA」</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：Kappa 扣除隨機猜對率，能避免類別不平衡時整體精度虛高的陷阱。</text>
    </svg>`;
    const formulaLatex = `$$\\text{OA} = \\frac{${diag}}{${N}} = ${OA.toFixed(1)}\\%, \\quad \\text{PA}_{\\text{建}} = ${PA3.toFixed(1)}\\%, \\quad \\hat{\\kappa} = ${kappa.toFixed(3)}$$`;
    const readout = `建物正確分類 x33 = ${x33} ｜ 整體精度 OA = ${OA.toFixed(1)}% ｜ 建物 PA = ${PA3.toFixed(1)}% ｜ 建物 UA = ${UA3.toFixed(1)}% ｜ Kappa = ${kappa.toFixed(3)}`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // GIS 地理資訊系統 (5 Independent Step Animations)
  // =========================================================================
  function renderGIS_Step1(localT, st) {
    const view = st.gisView || 'vector'; // 'vector' | 'raster'
    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 GIS 概論與組成：物件觀向量模型 vs 場域觀網格模型">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#f472b6" stroke-width="1.5"/>
      <text x="48" y="36" fill="#f9a8d4" font-size="13" font-weight="800">步驟 ① GIS-01：${view === 'vector' ? '物件觀（向量點線面）' : '場域觀（網格連續像元）'}</text>
      ${svgBadge(32, 31, 0, true)}

      <!-- Left: 5 Core Components -->
      <rect x="28" y="76" width="245" height="290" rx="10" fill="rgba(15,21,32,0.9)" stroke="#f472b6"/>
      <text x="48" y="108" fill="#ffd166" font-size="14" font-weight="800">GIS 五大組成要素</text>
      ${['① 資料（佔成本 60–80%）', '② 軟體（空間引擎/分析）', '③ 硬體（伺服器/GNSS）', '④ 人員（測繪與決策者）', '⑤ 方法（規範與工作流）'].map((t, i) => `
        <rect x="44" y="${126 + i * 44}" width="212" height="34" rx="6" fill="${i === 0 ? 'rgba(244,114,182,0.24)' : 'rgba(255,255,255,0.06)'}" stroke="${i === 0 ? '#f472b6' : '#334155'}"/>
        <text x="56" y="${148 + i * 44}" fill="#f3efe6" font-size="12.5" font-weight="${i === 0 ? '800' : '600'}">${t}</text>
      `).join('')}

      <!-- Right: Vector vs Raster Representation of Same Terrain -->
      <rect x="305" y="76" width="465" height="290" rx="10" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>
      ${view === 'vector' ? `
        <text x="325" y="106" fill="#1d4ed8" font-size="14" font-weight="800">物件觀（Vector）：離散邊界精確坐標</text>
        <polygon points="360,150 510,138 530,245 375,260" fill="rgba(244,114,182,0.22)" stroke="#be185d" stroke-width="2.4"/>
        <text x="412" y="205" fill="#be185d" font-size="13" font-weight="800">宗地多邊形 (Polygon)</text>
        <polyline points="340,315 470,290 610,310 730,245" fill="none" stroke="#1d4ed8" stroke-width="3.2"/>
        <text x="555" y="330" fill="#1d4ed8" font-size="12.5" font-weight="800">道路線段 (Line)</text>
        <circle cx="655" cy="170" r="8" fill="#dc2626"/><text x="615" y="202" fill="#dc2626" font-size="12.5" font-weight="800">控制點 (Point)</text>
      ` : `
        <text x="325" y="106" fill="#15803d" font-size="14" font-weight="800">場域觀（Raster）：規則像元矩陣（如 DEM/雨量）</text>
        ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (_, c) => {
          const val = 20 + r * 6 + Math.round(Math.sin(c * 0.7) * 8);
          const col = val > 42 ? '#fb923c' : val > 32 ? '#fde047' : '#86efac';
          return `<rect x="${335 + c * 50}" y="${125 + r * 44}" width="50" height="44" fill="${col}" fill-opacity="0.65" stroke="#15803d" stroke-width="1"/>
                  <text x="${360 + c * 50}" y="${152 + r * 44}" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="700">${val}m</text>`;
        }).join('')).join('')}
      `}
      <text x="18" y="446" fill="#475569" font-size="11.5">註：實務 GIS 系統常同時整合向量地籍管線與網格高程影像，依資料品質 ISO 19157 五大維度控管。</text>
    </svg>`;
    const formulaLatex = view === 'vector'
      ? `$$\\text{Vector} = \\{ \\text{Point}(E,N),\\; \\text{Line}[(E_i,N_i)],\\; \\text{Polygon}(\\text{閉合拓撲}) \\}$$`
      : `$$\\text{Raster}(r,c) = z_{r,c}, \\qquad \\text{像元總數} = N_{\\text{row}} \\times N_{\\text{col}}$$`;
    const readout = view === 'vector'
      ? '物件觀（向量模型）：適合地籍宗地、道路路網、地下管線等邊界明確之離散實體，坐標精度高且易建立拓撲。'
      : '場域觀（網格模型）：適合高程 DEM、溫度、降雨量等連續變化現象，地圖代數疊圖運算速度極快。';
    return { svg, formulaLatex, readout };
  }

  function renderGIS_Step2(localT, st) {
    const depth = st.qDepth; // 1..4 Quadtree depth
    const rawCells = Math.pow(4, depth);
    // Approximate compressed quadtree leaves along a diagonal boundary ≈ 3*2^depth - 2
    const qtNodes = depth === 1 ? 4 : Math.min(rawCells, 4 + 3 * (Math.pow(2, depth) - 2));
    const savePct = ((1 - qtNodes / rawCells) * 100);

    // Draw recursive quadtree subdivisions inside (430, 95, 250, 250)
    function drawQT(x, y, s, lvl) {
      if (lvl === 0) return '';
      const h = s / 2;
      let out = `<line x1="${x + h}" y1="${y}" x2="${x + h}" y2="${y + s}" stroke="#1d4ed8" stroke-width="${Math.max(0.8, 2.2 - (depth - lvl) * 0.4)}"/>
                 <line x1="${x}" y1="${y + h}" x2="${x + s}" y2="${y + h}" stroke="#1d4ed8" stroke-width="${Math.max(0.8, 2.2 - (depth - lvl) * 0.4)}"/>`;
      // Homogeneous top-left (green) & bottom-right (blue), subdivide top-right & bottom-left boundary
      out += `<rect x="${x}" y="${y}" width="${h}" height="${h}" fill="rgba(52,211,153,0.22)"/>`;
      out += `<rect x="${x + h}" y="${y + h}" width="${h}" height="${h}" fill="rgba(56,189,248,0.18)"/>`;
      if (lvl > 1) {
        out += drawQT(x + h, y, h, lvl - 1);
        out += drawQT(x, y + h, h, lvl - 1);
      }
      return out;
    }

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 空間資料架構：向量拓撲歐拉公式與網格四分樹階層壓縮">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ② GIS-02：向量拓撲（V−E+F=2）與四分樹壓縮</text>
      ${svgBadge(32, 31, 1, true)}

      <!-- Left: Planar Vector Topology -->
      <rect x="28" y="76" width="340" height="295" rx="8" fill="#fff" stroke="#be185d" stroke-width="1.8"/>
      <text x="46" y="104" fill="#be185d" font-size="13.5" font-weight="800">向量拓撲（相連/相鄰/包含）</text>
      <polygon points="85,155 215,135 205,285 95,295" fill="rgba(244,114,182,0.18)" stroke="#be185d" stroke-width="2.4"/>
      <polygon points="215,135 328,168 315,292 205,285" fill="rgba(125,211,252,0.18)" stroke="#1d4ed8" stroke-width="2.4"/>
      <line x1="215" y1="135" x2="205" y2="285" stroke="#d97706" stroke-width="3.6"/>
      <text x="132" y="220" fill="#be185d" font-size="13" font-weight="800">面 F₁</text>
      <text x="252" y="220" fill="#1d4ed8" font-size="13" font-weight="800">面 F₂</text>
      <text x="165" y="330" fill="#b45309" font-size="12" font-weight="800">共邊僅存一次（左 F₁ / 右 F₂）</text>
      <text x="46" y="356" fill="#334155" font-size="12" font-weight="700">歐拉檢核：V(6) − E(7) + F(3含外) = 2</text>

      <!-- Right: Quadtree -->
      <rect x="405" y="76" width="365" height="295" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="424" y="102" fill="#1d4ed8" font-size="13.5" font-weight="800">網格四分樹壓縮（深度 L = ${depth}）</text>
      <rect x="462" y="114" width="232" height="232" fill="none" stroke="#0f172a" stroke-width="2"/>
      ${drawQT(462, 114, 232, depth)}
      <text x="578" y="364" text-anchor="middle" fill="#0f172a" font-size="12" font-weight="800">原始 ${rawCells} 格 → 四分樹 ${qtNodes} 節點（省 ${savePct.toFixed(0)}%）</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：四分樹於均質區合併為大區塊、僅在邊界遞迴細分；高解析度圖層壓縮效益最顯著。</text>
    </svg>`;
    const formulaLatex = `$$V - E + F = 2, \\qquad \\text{四分樹壓縮率} = 1 - \\frac{${qtNodes}}{4^{${depth}}} = ${savePct.toFixed(1)}\\%$$`;
    const readout = `四分樹深度 L = ${depth} ｜ 原始網格 4^${depth} = ${rawCells} 格 ｜ 四分樹葉節點 = ${qtNodes} 個 ｜ 節省空間 ${savePct.toFixed(1)}%`;
    return { svg, formulaLatex, readout };
  }

  function renderGIS_Step3(localT, st) {
    const on = st.layers;
    const activeCount = Object.values(on).filter(Boolean).length;
    const iso = (u, v, y0) => [180 + u * 270 + v * 125, y0 - u * 28 + v * 52];
    const polyPts = (coords, y0) => coords.map(([u, v]) => iso(u, v, y0).map((n) => n.toFixed(1)).join(',')).join(' ');
    const layerDefs = [
      { key: 'road', name: '① 道路網層', y0: 76, fill: 'rgba(239,68,68,0.08)', stroke: '#dc2626' },
      { key: 'water', name: '② 水系＋50m 環域', y0: 150, fill: 'rgba(29,78,216,0.08)', stroke: '#1d4ed8' },
      { key: 'bldg', name: '③ 建物宗地層', y0: 224, fill: 'rgba(217,119,6,0.09)', stroke: '#b45309' },
      { key: 'dem', name: '④ DEM 高程網格', y0: 298, fill: 'rgba(21,128,61,0.09)', stroke: '#15803d' }
    ];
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
        const p1 = iso(0.08, 0.48, y0), p2 = iso(0.92, 0.48, y0), p3 = iso(0.36, 0.08, y0), p4 = iso(0.36, 0.92, y0), p5 = iso(0.72, 0.08, y0), p6 = iso(0.72, 0.92, y0);
        return `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#dc2626" stroke-width="2.4"/><line x1="${p3[0]}" y1="${p3[1]}" x2="${p4[0]}" y2="${p4[1]}" stroke="#dc2626" stroke-width="2"/><line x1="${p5[0]}" y1="${p5[1]}" x2="${p6[0]}" y2="${p6[1]}" stroke="#dc2626" stroke-width="2"/>`;
      }
      if (key === 'water') {
        const buf = [[0.40, 0.05], [0.66, 0.05], [0.62, 0.95], [0.36, 0.95]];
        const r1 = iso(0.53, 0.05, y0), r2 = iso(0.49, 0.95, y0);
        return `<polygon points="${polyPts(buf, y0)}" fill="rgba(56,189,248,0.28)" stroke="#0284c7" stroke-dasharray="4 3"/><line x1="${r1[0]}" y1="${r1[1]}" x2="${r2[0]}" y2="${r2[1]}" stroke="#1d4ed8" stroke-width="4.2"/>`;
      }
      if (key === 'bldg') {
        return bldgs.map((b) => `<polygon points="${polyPts(b.pts, y0)}" fill="${b.risk && on.water ? 'rgba(220,38,38,0.55)' : 'rgba(245,158,11,0.45)'}" stroke="${b.risk && on.water ? '#991b1b' : '#b45309'}" stroke-width="1.5"/>`).join('');
      }
      if (key === 'dem') {
        let cells = '';
        const cols = ['#86efac', '#4ade80', '#22c55e', '#16a34a', '#a3e635'];
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
          const u0 = 0.08 + c * 0.21, v0 = 0.1 + r * 0.27;
          cells += `<polygon points="${polyPts([[u0, v0], [u0 + 0.2, v0], [u0 + 0.2, v0 + 0.25], [u0, v0 + 0.25]], y0)}" fill="${cols[(r + c) % cols.length]}" fill-opacity="0.48" stroke="#15803d" stroke-width="0.9"/>`;
        }
        return cells;
      }
      return '';
    };
    const yOut = 382, riskCount = (on.bldg && on.water) ? 3 : 0, roadCross = (on.road && on.water) ? 1 : 0;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 空間分析核心：四層圖層道路、水系環域、建物、DEM 疊合分析">
      ${svgDefs()}
      ${layerDefs.map((ly) => `<g opacity="${on[ly.key] ? 1 : 0.14}">
        <polygon points="${polyPts([[0, 0], [1, 0], [1, 1], [0, 1]], ly.y0)}" fill="${ly.fill}" stroke="${ly.stroke}" stroke-width="${on[ly.key] ? 2 : 1.2}"/>
        ${on[ly.key] ? drawFeatures(ly.key, ly.y0) : ''}
        <text x="20" y="${ly.y0 + 20}" fill="${on[ly.key] ? ly.stroke : '#94a3b8'}" font-size="12.5" font-weight="800">${ly.name}</text>
      </g>`).join('')}
      ${[[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => {
        const t = iso(u, v, 76), b = iso(u, v, yOut);
        return `<line x1="${t[0].toFixed(1)}" y1="${t[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4 4"/>`;
      }).join('')}
      <polygon points="${polyPts([[0, 0], [1, 0], [1, 1], [0, 1]], yOut)}" fill="rgba(15,21,32,0.08)" stroke="#0f172a" stroke-width="2.6"/>
      ${on.dem ? drawFeatures('dem', yOut) : ''}${on.water ? drawFeatures('water', yOut) : ''}${on.road ? drawFeatures('road', yOut) : ''}${on.bldg ? drawFeatures('bldg', yOut) : ''}
      <text x="20" y="${yOut + 18}" fill="#0f172a" font-size="13" font-weight="800">疊合決策結果層</text>
      <text x="615" y="${yOut + 12}" fill="#dc2626" font-size="13" font-weight="800">風險建物：${riskCount} 棟</text>
      ${svgBadge(615, 42, 2, true)}
      <text x="635" y="47" fill="#0f172a" font-size="12.5" font-weight="800">Buffer + Intersect</text>
    </svg>`;
    const expr = [on.road ? '\\text{Road}' : null, on.water ? '\\text{Buffer}(\\text{River},50\\text{m})' : null, on.bldg ? '\\text{Building}' : null, on.dem ? '\\text{DEM}' : null].filter(Boolean).join(' \\cap ') || '\\varnothing';
    const formulaLatex = `$$\\text{Overlay} = ${expr} \\implies \\text{風險建物}=${riskCount}\\text{ 棟},\\; \\text{跨河路口}=${roadCross}\\text{ 處}$$`;
    const readout = `已啟用 ${activeCount}/4 圖層 ｜ 50m 河川環域交集風險建物：${riskCount} 棟 ｜ 跨河路口：${roadCross} 處`;
    return { svg, formulaLatex, readout };
  }

  function renderGIS_Step4(localT, st) {
    const lod = st.lod || 'LOD2';
    const info = {
      LOD1: { name: 'CityGML LOD 1（平頂方塊）', tris: '12 三角面', use: '全市日照、淹水、風場模擬' },
      LOD2: { name: 'CityGML LOD 2（屋頂形狀＋紋理）', tris: '64 三角面', use: '太陽能屋頂潛力、景觀視域' },
      LOD3: { name: 'CityGML LOD 3（門窗陽台外牆）', tris: '1,200 三角面', use: '街道微氣候、噪音與緊急救災' },
      BIM: { name: 'BIM / IFC（室內構件＋管線）', tris: '85,000+ 三角面', use: '施工維運、室內導航（須地理對位）' }
    }[lod];

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 實務與新興應用：CityGML LOD1-LOD3 與 BIM 數位孿生整合">
      ${svgDefs()}
      <rect x="18" y="14" width="440" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#f472b6" stroke-width="1.5"/>
      <text x="48" y="36" fill="#f9a8d4" font-size="13" font-weight="800">步驟 ④ GIS-04：3D GIS 與 BIM 整合 — ${info.name}</text>
      ${svgBadge(32, 31, 3, true)}

      <!-- Isometric 3D Building Preview -->
      <polygon points="150,310 310,340 420,280 260,255" fill="rgba(52,211,153,0.22)" stroke="#15803d" stroke-width="1.6"/>
      <!-- Main walls -->
      <polygon points="195,295 305,315 305,185 195,168" fill="${lod === 'BIM' ? 'rgba(125,211,252,0.28)' : '#e2e8f0'}" stroke="#1e293b" stroke-width="2"/>
      <polygon points="305,315 380,272 380,152 305,185" fill="${lod === 'BIM' ? 'rgba(56,189,248,0.2)' : '#cbd5e1'}" stroke="#1e293b" stroke-width="2"/>
      ${lod === 'LOD1' ? `
        <polygon points="195,168 305,185 380,152 270,138" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
      ` : `
        <!-- Pitched Roof for LOD2 / LOD3 / BIM -->
        <polygon points="195,168 305,185 342,118 232,106" fill="#fb923c" fill-opacity="0.72" stroke="#9a3412" stroke-width="2"/>
        <polygon points="305,185 380,152 342,118" fill="#ea580c" fill-opacity="0.72" stroke="#9a3412" stroke-width="2"/>
      `}
      ${lod === 'LOD3' || lod === 'BIM' ? `
        <!-- Windows & Door -->
        <rect x="215" y="195" width="24" height="28" fill="#38bdf8" stroke="#0f172a"/><rect x="260" y="203" width="24" height="28" fill="#38bdf8" stroke="#0f172a"/>
        <rect x="215" y="242" width="24" height="28" fill="#38bdf8" stroke="#0f172a"/><rect x="260" y="256" width="24" height="48" fill="#78350f" stroke="#0f172a"/>
      ` : ''}
      ${lod === 'BIM' ? `
        <!-- Interior Pipes & Structural Beams -->
        <line x1="205" y1="226" x2="365" y2="196" stroke="#dc2626" stroke-width="3"/>
        <line x1="205" y1="268" x2="365" y2="236" stroke="#1d4ed8" stroke-width="3"/>
        <text x="192" y="365" fill="#dc2626" font-size="12" font-weight="800">含室內 MEP 管線與樓板構件 (IFC)</text>
      ` : ''}

      <!-- Right Spec Card -->
      <rect x="455" y="88" width="320" height="260" rx="10" fill="rgba(15,21,32,0.92)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="475" y="122" fill="#ffd166" font-size="14" font-weight="800">${info.name}</text>
      <text x="475" y="158" fill="#7dd3fc" font-size="13">幾何複雜度：${info.tris}</text>
      <text x="475" y="192" fill="#6ee7b7" font-size="13">典型應用：${info.use}</text>
      <line x1="475" y1="216" x2="755" y2="216" stroke="#334155"/>
      <text x="475" y="246" fill="#f3efe6" font-size="12.5" font-weight="700">3D GIS 整合三大關鍵：</text>
      <text x="475" y="274" fill="#cbd5e1" font-size="12">1. 坐標對位（局部坐標 → TWD97 + TWVD2001）</text>
      <text x="475" y="298" fill="#cbd5e1" font-size="12">2. 場景原點平移（防 WebGL 單精度浮點抖動）</text>
      <text x="475" y="322" fill="#cbd5e1" font-size="12">3. 轉為 3D Tiles 串流載入與語意對應</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：切換 LOD1～BIM 可觀察細節層次與資料量之權衡（數位孿生城市核心架構）。</text>
    </svg>`;
    const formulaLatex = `$$\\mathbf{P}_{\\text{WebGL}} = \\mathbf{P}_{\\text{TWD97}} - \\mathbf{P}_{\\text{Origin}}\\quad (\\text{Scene Origin Shift 防浮點抖動})$$`;
    const readout = `細節層次：${info.name} ｜ 複雜度：${info.tris} ｜ 應用：${info.use}`;
    return { svg, formulaLatex, readout };
  }

  function renderGIS_Step5(localT, st) {
    const qr = st.qRadius; // 100..800 m query radius
    const qPx = (qr / 800) * 145;
    const qx = 240, qy = 225;
    const mbrs = [
      { id: 'R1', x: 75, y: 105, w: 125, h: 105, cnt: 240 },
      { id: 'R2', x: 210, y: 98, w: 135, h: 112, cnt: 310 },
      { id: 'R3', x: 82, y: 228, w: 130, h: 118, cnt: 190 },
      { id: 'R4', x: 224, y: 232, w: 130, h: 114, cnt: 260 }
    ];
    const hits = mbrs.filter((m) => !(qx + qPx < m.x || qx - qPx > m.x + m.w || qy + qPx < m.y || qy - qPx > m.y + m.h));
    const totalObjs = 1000;
    const candObjs = hits.reduce((a, b) => a + b.cnt, 0);
    const prunedPct = ((1 - candObjs / totalObjs) * 100);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 空間資料庫與服務：R-tree 最小外接矩形過濾精算查詢">
      ${svgDefs()}
      <rect x="18" y="14" width="430" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ⑤ GIS-05：R-tree 空間索引（過濾 Filter ＋ 精算 Refine）</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Left: MBR Spatial Index -->
      <rect x="46" y="76" width="340" height="295" rx="8" fill="#fff" stroke="#334155" stroke-width="1.6"/>
      ${mbrs.map((m) => {
        const hit = hits.includes(m);
        return `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" fill="${hit ? 'rgba(234,179,8,0.28)' : 'rgba(148,163,184,0.12)'}" stroke="${hit ? '#b45309' : '#94a3b8'}" stroke-width="${hit ? 2.4 : 1.3}" stroke-dasharray="${hit ? '' : '4 4'}"/>
                <text x="${m.x + 8}" y="${m.y + 20}" fill="${hit ? '#b45309' : '#64748b'}" font-size="12" font-weight="800">${m.id} (${m.cnt}筆)</text>`;
      }).join('')}
      <!-- Query Window -->
      <rect x="${(qx - qPx).toFixed(1)}" y="${(qy - qPx).toFixed(1)}" width="${(qPx * 2).toFixed(1)}" height="${(qPx * 2).toFixed(1)}" fill="rgba(220,38,38,0.12)" stroke="#dc2626" stroke-width="2.6"/>
      <circle cx="${qx}" cy="${qy}" r="4.5" fill="#dc2626"/>
      <text x="${qx}" y="${(qy - qPx - 6).toFixed(1)}" text-anchor="middle" fill="#dc2626" font-size="12" font-weight="800">查詢範圍 r=${qr}m</text>

      <!-- Right: Filter & Refine + OGC Services -->
      <rect x="415" y="76" width="358" height="295" rx="10" fill="rgba(15,21,32,0.92)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="435" y="108" fill="#ffd166" font-size="14" font-weight="800">R-tree 兩階段查詢效能（共 1,000 筆）</text>
      <text x="435" y="142" fill="#6ee7b7" font-size="13">1. Filter 過濾：命中 ${hits.length}/4 個 MBR（${candObjs} 筆候選）</text>
      <text x="435" y="168" fill="#7dd3fc" font-size="13">   直接淘汰率 = ${prunedPct.toFixed(0)}%（大幅省去幾何精算）</text>
      <text x="435" y="200" fill="#f3efe6" font-size="13">2. Refine 精算：僅對 ${candObjs} 筆執行 ST_Intersects</text>
      <line x1="435" y1="222" x2="755" y2="222" stroke="#334155"/>
      <text x="435" y="250" fill="#ffd166" font-size="13" font-weight="800">OGC 空間開放網路服務速查：</text>
      <text x="435" y="276" fill="#cbd5e1" font-size="12">• WMS：動態影像 ｜ WMTS：高速預切圖磚</text>
      <text x="435" y="300" fill="#cbd5e1" font-size="12">• WFS / OGC API：原始向量幾何與屬性</text>
      <text x="435" y="324" fill="#cbd5e1" font-size="12">• WCS：原始網格數值（如 DEM 高程）</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：PostGIS 使用 GiST R-tree 空間索引將查詢複雜度從 O(N) 降至 O(log N)。</text>
    </svg>`;
    const formulaLatex = `$$\\text{R-tree 淘汰率} = 1 - \\frac{${candObjs}}{1000} = ${prunedPct.toFixed(0)}\\%, \\quad \\text{複雜度 } O(N) \\to O(\\log N)$$`;
    const readout = `查詢半徑 r = ${qr} m ｜ 命中 ${hits.length}/4 個 MBR ｜ 候選物件 ${candObjs}/1000 筆 ｜ 過濾階段淘汰率 ${prunedPct.toFixed(0)}%`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // CAR 製圖學 (6 Independent Step Animations)
  // =========================================================================
  function renderCAR_Step1(localT, st) {
    const M = st.scaleM; // 1000..100000
    const groundAccM = 0.0002 * M; // 0.2 mm on map -> meters on ground
    const areaHa = ((0.01 * M) * (0.01 * M)) / 10000; // 1 cm^2 on map -> hectares

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟1 製圖本質與傳播：地圖溝通模式與比例尺精度尺規">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#fb923c" stroke-width="1.5"/>
      <text x="48" y="36" fill="#fdba74" font-size="13" font-weight="800">步驟 ① CAR-01：製圖溝通模式與比例尺 1 : ${M.toLocaleString()}</text>
      ${svgBadge(32, 31, 0, true)}

      <!-- Communication Pipeline -->
      ${[
        { x: 35, t: '真實世界', s: '複雜地理環境', c: '#fb923c' },
        { x: 225, t: '製圖編碼', s: '投影/縮放/概約', c: '#ffd166' },
        { x: 415, t: '地圖媒介', s: `1 : ${M.toLocaleString()}`, c: '#7dd3fc' },
        { x: 605, t: '讀者解碼', s: '建立空間心智圖', c: '#34d399' }
      ].map((b, i) => `
        <rect x="${b.x}" y="82" width="155" height="82" rx="10" fill="rgba(15,21,32,0.9)" stroke="${b.c}" stroke-width="2"/>
        <text x="${b.x + 77}" y="114" text-anchor="middle" fill="${b.c}" font-size="14" font-weight="800">${b.t}</text>
        <text x="${b.x + 77}" y="142" text-anchor="middle" fill="#e2e8f0" font-size="12">${b.s}</text>
        ${i < 3 ? `<line x1="${b.x + 158}" y1="123" x2="${b.x + 186}" y2="123" stroke="#0f172a" stroke-width="2.4" marker-end="url(#arr-dark)"/>` : ''}
      `).join('')}

      <!-- Scale Precision Comparison -->
      <rect x="35" y="205" width="725" height="190" rx="10" fill="#fff" stroke="#334155" stroke-width="1.8"/>
      <text x="58" y="238" fill="#0f172a" font-size="14.5" font-weight="800">圖上量測極限 0.2 mm 對應實地精度（比例尺 1 : ${M.toLocaleString()}）</text>
      <rect x="58" y="264" width="${Math.min(640, Math.max(24, (M / 100000) * 640)).toFixed(1)}" height="32" rx="6" fill="#fb923c" fill-opacity="0.75" stroke="#9a3412" stroke-width="1.6"/>
      <text x="68" y="286" fill="#0f172a" font-size="13" font-weight="800">實地位置誤差極限 ≈ ${groundAccM.toFixed(1)} m</text>
      <text x="58" y="334" fill="#1d4ed8" font-size="13.5" font-weight="800">圖上 1 cm² 對應實地面積 = ${areaHa.toFixed(2)} 公頃（1 公頃 = 10,000 m²）</text>
      <text x="58" y="366" fill="#475569" font-size="12.5">結論：電腦把小比例尺地圖「放大顯示」不會提升原始精度，只會把既有誤差等比放大！</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：人眼與繪圖針筆極限約 0.2 mm；比例尺分母 M 愈小代表比例尺愈大、精度愈高。</text>
    </svg>`;
    const formulaLatex = `$$\\Delta D_{\\text{地}} = 0.2\\text{ mm} \\times ${M.toLocaleString()} = ${groundAccM.toFixed(1)}\\text{ m}, \\qquad A_{\\text{地}}(1\\text{ cm}^2) = ${areaHa.toFixed(2)}\\text{ ha}$$`;
    const readout = `比例尺 1:${M.toLocaleString()} ｜ 圖上 0.2 mm 對應實地 = ${groundAccM.toFixed(1)} m ｜ 圖上 1 cm² 對應實地 = ${areaHa.toFixed(2)} 公頃`;
    return { svg, formulaLatex, readout };
  }

  function renderCAR_Step2(localT, st) {
    const lon = st.lon, lat = 23.5, k0 = 0.9999, R = 6371.0;
    const dLon = lon - 121.0;
    const xKm = dLon * 111.32 * Math.cos((lat * Math.PI) / 180);
    const k = k0 * (1 + (xKm * xKm) / (2 * R * R));
    const ppm = (k - 1) * 1e6;
    const gammaDeg = dLon * Math.sin((lat * Math.PI) / 180);
    const baseR = 24;
    const tissotR = (kv) => Math.max(10, baseR * (1 + (kv - 1) * 1500));
    const lonToX = (l) => 375 + (l - 119) * 95;
    const probeX = lonToX(lon), rProbe = tissotR(k);
    const kAt = (l) => { const dx = (l - 121) * 111.32 * Math.cos((lat * Math.PI) / 180); return k0 * (1 + (dx * dx) / (2 * R * R)); };

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟2 地圖投影與變形：TM2 橫麥卡托投影與中央經線 k0=0.9999 微縮 Tissot 圓">
      ${svgDefs()}
      <rect x="18" y="14" width="420" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#fb923c" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ② CAR-02：TM2 投影與 Tissot 變形圓（誇大 1500×）</text>
      ${svgBadge(32, 31, 1, true)}

      <!-- Left: Ellipsoid Graticule -->
      <circle cx="165" cy="225" r="110" fill="rgba(29,78,216,0.08)" stroke="#1d4ed8" stroke-width="2.4"/>
      ${[-58, -24, 0, 24, 58].map((rx) => `<ellipse cx="165" cy="225" rx="${Math.abs(rx) || 1}" ry="110" fill="none" stroke="rgba(29,78,216,0.45)" stroke-width="${rx === 0 ? 2 : 1.2}"/>`).join('')}
      ${[-52, 0, 52].map((dy) => `<line x1="${(165 - Math.sqrt(110 * 110 - dy * dy)).toFixed(1)}" y1="${225 + dy}" x2="${(165 + Math.sqrt(110 * 110 - dy * dy)).toFixed(1)}" y2="${225 + dy}" stroke="rgba(29,78,216,0.45)"/>`).join('')}
      <text x="148" y="106" fill="#1d4ed8" font-size="11.5" font-weight="800">121°E</text>
      <text x="278" y="229" fill="#1d4ed8" font-size="11" font-weight="700">23.5°N</text>
      <text x="115" y="360" fill="#0f172a" font-size="13" font-weight="800">參考橢球面 (GRS80)</text>
      <text x="322" y="232" fill="#d97706" font-size="28" font-weight="800">→</text>

      <!-- Right: TM2 Projection -->
      <rect x="375" y="95" width="380" height="260" fill="rgba(255,255,255,0.68)" stroke="#0f172a" stroke-width="2.2"/>
      ${[119, 120, 121, 122, 123].map((l) => {
        const x = lonToX(l), isCM = l === 121;
        return `<line x1="${x}" y1="95" x2="${x}" y2="355" stroke="${isCM ? '#dc2626' : 'rgba(29,78,216,0.35)'}" stroke-width="${isCM ? 2.6 : 1.2}"/>
                <text x="${x}" y="86" text-anchor="middle" fill="${isCM ? '#dc2626' : '#334155'}" font-size="12" font-weight="${isCM ? '800' : '600'}">${l}°E</text>`;
      }).join('')}
      ${[[25, 135], [23.5, 225], [22, 315]].map(([la, y]) => `<line x1="375" y1="${y}" x2="755" y2="${y}" stroke="rgba(29,78,216,0.35)"/><text x="761" y="${y + 4}" fill="#334155" font-size="11">${la}°N</text>`).join('')}
      <line x1="${lonToX(120.12).toFixed(1)}" y1="95" x2="${lonToX(120.12).toFixed(1)}" y2="355" stroke="#15803d" stroke-width="1.5" stroke-dasharray="5 4"/>
      <line x1="${lonToX(121.88).toFixed(1)}" y1="95" x2="${lonToX(121.88).toFixed(1)}" y2="355" stroke="#15803d" stroke-width="1.5" stroke-dasharray="5 4"/>
      <text x="${lonToX(121.88).toFixed(1)}" y="374" text-anchor="middle" fill="#15803d" font-size="11" font-weight="700">k=1.0000 割線</text>
      <text x="${lonToX(121).toFixed(1)}" y="388" text-anchor="middle" fill="#dc2626" font-size="11.5" font-weight="800">中央經線 k<tspan dy="2" font-size="9">0</tspan><tspan dy="-2">=0.9999</tspan></text>

      <!-- Reference Tissot Circles -->
      <circle cx="${lonToX(121)}" cy="225" r="${baseR}" fill="none" stroke="#64748b" stroke-dasharray="3 3"/>
      <circle cx="${lonToX(121)}" cy="225" r="${tissotR(k0).toFixed(1)}" fill="rgba(220,38,38,0.18)" stroke="#dc2626" stroke-width="2"/>
      <text x="${lonToX(121)}" y="264" text-anchor="middle" fill="#dc2626" font-size="11" font-weight="800">0.9999 (微縮)</text>
      ${[119.5, 122.5].map((l) => {
        const kv = kAt(l), rv = tissotR(kv), x = lonToX(l);
        return `<circle cx="${x}" cy="225" r="${baseR}" fill="none" stroke="#94a3b8" stroke-dasharray="3 3"/>
                <circle cx="${x}" cy="225" r="${rv.toFixed(1)}" fill="rgba(29,78,216,0.14)" stroke="#1d4ed8" stroke-width="1.8"/>`;
      }).join('')}
      <!-- Interactive Probe -->
      <circle cx="${probeX.toFixed(1)}" cy="225" r="${baseR}" fill="none" stroke="#0f172a" stroke-dasharray="3 3"/>
      <circle cx="${probeX.toFixed(1)}" cy="225" r="${rProbe.toFixed(1)}" fill="rgba(234,179,8,0.38)" stroke="#b45309" stroke-width="2.8"/>
      <text x="${probeX.toFixed(1)}" y="${(215 - rProbe).toFixed(1)}" text-anchor="middle" fill="#b45309" font-size="12" font-weight="800">${lon.toFixed(1)}°E: k=${k.toFixed(5)}</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：虛線為無變形基準 k=1.0000；實線 Tissot 圓差異放大 1500 倍誇大示意。</text>
    </svg>`;
    const formulaLatex = `$$k \\approx k_0\\!\\left(1 + \\frac{x^2}{2R^2}\\right) = ${k.toFixed(6)}\\;(${ppm >= 0 ? '+' : ''}${ppm.toFixed(1)}\\text{ ppm}), \\quad \\gamma = ${gammaDeg >= 0 ? '+' : ''}${gammaDeg.toFixed(2)}^\\circ$$`;
    const readout = `經度 λ = ${lon.toFixed(1)}°E ｜ 橫距 x = ${xKm >= 0 ? '+' : ''}${xKm.toFixed(1)} km ｜ 尺度因子 k = ${k.toFixed(6)}（${ppm >= 0 ? '+' : ''}${ppm.toFixed(1)} ppm）｜ 收斂角 γ = ${gammaDeg >= 0 ? '+' : ''}${gammaDeg.toFixed(2)}°`;
    return { svg, formulaLatex, readout };
  }

  function renderCAR_Step3(localT, st) {
    const mB = st.targetM; // 10000..100000 (source mA = 5000, nA = 100 features)
    const mA = 5000, nA = 100;
    const nB = Math.round(nA * Math.sqrt(mA / mB));
    const fuseMode = mB >= 25000;
    const omitMode = mB >= 50000;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟3 編製設計與概約化：大比例尺縮編小比例尺概約化與 Töpfer 開方法則">
      ${svgDefs()}
      <rect x="18" y="14" width="445" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#fb923c" stroke-width="1.5"/>
      <text x="48" y="36" fill="#fdba74" font-size="13" font-weight="800">步驟 ③ CAR-03：地圖概約化算子與 Töpfer 開方法則</text>
      ${svgBadge(32, 31, 2, true)}

      <!-- Left: Original 1:5,000 Map -->
      <rect x="30" y="76" width="335" height="295" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="2"/>
      <text x="48" y="104" fill="#1d4ed8" font-size="13.5" font-weight="800">原圖 1 : 5,000（n<tspan dy="2" font-size="9">A</tspan><tspan dy="-2"> = 100 地物）</tspan></text>
      <path d="M 55 240 Q 95 210 135 245 T 215 235 T 295 250 T 345 225" fill="none" stroke="#0284c7" stroke-width="3.2"/>
      <path d="M 55 258 Q 95 230 135 262 T 215 254 T 295 268 T 345 244" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <!-- Detailed individual buildings -->
      ${[[75, 140], [115, 138], [155, 142], [205, 145], [248, 140], [295, 144], [95, 305], [148, 308], [210, 305], [272, 308]].map(([x, y]) =>
        `<rect x="${x}" y="${y}" width="26" height="24" fill="#fb923c" fill-opacity="0.6" stroke="#9a3412" stroke-width="1.4"/>`
      ).join('')}

      <text x="380" y="232" fill="#d97706" font-size="26" font-weight="800">→</text>

      <!-- Right: Generalized Target Map -->
      <rect x="425" y="76" width="345" height="295" rx="8" fill="#fff" stroke="#15803d" stroke-width="2"/>
      <text x="444" y="104" fill="#15803d" font-size="13.5" font-weight="800">縮編 1 : ${mB.toLocaleString()}（保留 n<tspan dy="2" font-size="9">B</tspan><tspan dy="-2"> ≈ ${nB} 地物）</tspan></text>
      <!-- Simplified river + Displaced road -->
      <path d="M 450 236 Q 595 226 745 234" fill="none" stroke="#0284c7" stroke-width="3.6"/>
      <path d="M 450 264 Q 595 256 745 262" fill="none" stroke="#dc2626" stroke-width="2.6"/>
      <text x="545" y="284" fill="#dc2626" font-size="11.5" font-weight="700">簡化(Simplify)＋錯位(Displace)</text>

      <!-- Fused / Omitted buildings -->
      ${fuseMode ? `
        <rect x="475" y="138" width="115" height="32" rx="4" fill="#fb923c" fill-opacity="0.72" stroke="#9a3412" stroke-width="2"/>
        <text x="532" y="159" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800">融合街廓 (Fuse)</text>
        ${!omitMode ? '<rect x="615" y="140" width="95" height="30" rx="4" fill="#fb923c" fill-opacity="0.72" stroke="#9a3412" stroke-width="2"/>' : '<text x="620" y="160" fill="#64748b" font-size="11.5" font-weight="700">次要小建物已省略 (Omit)</text>'}
      ` : `
        ${[[475, 140], [525, 140], [575, 142], [635, 144], [690, 142]].map(([x, y]) =>
          `<rect x="${x}" y="${y}" width="32" height="26" fill="#fb923c" fill-opacity="0.65" stroke="#9a3412" stroke-width="1.5"/>`
        ).join('')}
      `}
      <text x="448" y="346" fill="#334155" font-size="12" font-weight="700">配色原則：質性用色相／量性用明度（RGB 螢幕・CMYK 印刷）</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：縮編時優先保留水系自然位置不動，微幅錯位道路並融合細碎建物以防圖面擁擠。</text>
    </svg>`;
    const formulaLatex = `$$n_B = n_A \\sqrt{\\frac{M_A}{M_B}} = 100 \\sqrt{\\frac{5000}{${mB}}} \\approx ${nB}\\text{ 個地物}$$`;
    const readout = `目標比例尺 1:${mB.toLocaleString()} ｜ Töpfer 建議保留地物 ≈ ${nB} / 100 個 ｜ 啟用算子：簡化、錯位${fuseMode ? '、融合' : ''}${omitMode ? '、省略' : ''}`;
    return { svg, formulaLatex, readout };
  }

  function renderCAR_Step4(localT, st) {
    const hB = st.targetH; // 100..350 m
    const hA = 200, hMid = 215, D = 500;
    // Midpoint of sightline at x = D/2 is (hA + hB) / 2
    const sightMidH = (hA + hB) / 2;
    const visible = sightMidH > hMid;
    const slopePct = ((hB - hA) / D) * 100;
    const slopeDeg = (Math.atan((hB - hA) / D) * 180) / Math.PI;
    const yOf = (h) => 380 - ((h - 80) / 300) * 260;

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟4 地圖判讀與利用：地形剖面兩點通視判斷與坡度計算">
      ${svgDefs()}
      <rect x="18" y="14" width="440" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="${visible ? '#34d399' : '#f87171'}" stroke-width="1.6"/>
      <text x="48" y="36" fill="${visible ? '#6ee7b7' : '#fca5a5'}" font-size="13" font-weight="800">步驟 ④ CAR-04：通視判讀 — ${visible ? '✓ 兩點可通視' : '✗ 中間山脊遮蔽不通視'}</text>
      ${svgBadge(32, 31, 3, true)}

      <!-- Terrain Profile -->
      <path d="M 85 380 L 120 ${yOf(hA).toFixed(1)} L 260 ${yOf(165).toFixed(1)} L 410 ${yOf(hMid).toFixed(1)} L 555 ${yOf(175).toFixed(1)} L 700 ${yOf(hB).toFixed(1)} L 725 380 Z" fill="rgba(52,211,153,0.18)" stroke="#15803d" stroke-width="2.6"/>

      <!-- Sightline A -> B -->
      <line x1="120" y1="${yOf(hA).toFixed(1)}" x2="700" y2="${yOf(hB).toFixed(1)}" stroke="${visible ? '#15803d' : '#dc2626'}" stroke-width="2.8" stroke-dasharray="7 4"/>
      <circle cx="120" cy="${yOf(hA).toFixed(1)}" r="6.5" fill="#ffd166" stroke="#0f172a" stroke-width="1.8"/>
      <text x="86" y="${(yOf(hA) - 12).toFixed(1)}" fill="#0f172a" font-size="12.5" font-weight="800">觀測 A (${hA}m)</text>
      <circle cx="700" cy="${yOf(hB).toFixed(1)}" r="6.5" fill="${visible ? '#15803d' : '#dc2626'}" stroke="#fff" stroke-width="1.8"/>
      <text x="646" y="${(yOf(hB) - 12).toFixed(1)}" fill="#0f172a" font-size="12.5" font-weight="800">目標 B (${hB}m)</text>

      <!-- Mid ridge marker -->
      <circle cx="410" cy="${yOf(hMid).toFixed(1)}" r="5.5" fill="#b45309"/>
      <text x="360" y="${(yOf(hMid) + 22).toFixed(1)}" fill="#b45309" font-size="12" font-weight="800">山脊 215m (視線高 ${sightMidH.toFixed(0)}m)</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：水平距離 D = 500 m；當視線中點高程大於山脊 215 m 時即通視；坡度 100% 等於 45°。</text>
    </svg>`;
    const formulaLatex = `$$\\text{坡度} = \\frac{${hB} - ${hA}}{500}\\times 100\\% = ${slopePct >= 0 ? '+' : ''}${slopePct.toFixed(1)}\\%\\;(${slopeDeg >= 0 ? '+' : ''}${slopeDeg.toFixed(1)}^\\circ)$$`;
    const readout = `目標高程 HB = ${hB} m ｜ 中點視線高 = ${sightMidH.toFixed(1)} m（山脊 215 m）｜ 通視：${visible ? '可通視' : '被遮蔽'} ｜ 坡度 = ${slopePct.toFixed(1)}% (${slopeDeg.toFixed(1)}°)`;
    return { svg, formulaLatex, readout };
  }

  function renderCAR_Step5(localT, st) {
    const q = st.quad || 'I'; // I, II, III, IV
    const quads = {
      IV: { x: 65, y: 92, lbl: 'IV 西北', lon: '121°00′–121°07.5′E', lat: '25°07.5′–25°15′N', code: '9521-IV' },
      I: { x: 205, y: 92, lbl: 'I 東北', lon: '121°07.5′–121°15′E', lat: '25°07.5′–25°15′N', code: '9521-I' },
      III: { x: 65, y: 232, lbl: 'III 西南', lon: '121°00′–121°07.5′E', lat: '25°00′–25°07.5′N', code: '9521-III' },
      II: { x: 205, y: 232, lbl: 'II 東南', lon: '121°07.5′–121°15′E', lat: '25°00′–25°07.5′N', code: '9521-II' }
    };
    const sel = quads[q];

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟5 製印圖號與管理：臺灣經建版圖幅編號階層與 CMYK 網屏角度">
      ${svgDefs()}
      <rect x="18" y="14" width="440" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="48" y="36" fill="#ffd166" font-size="13" font-weight="800">步驟 ⑤ CAR-05：經建版圖號分幅（${sel.code}）與四色印刷</text>
      ${svgBadge(32, 31, 4, true)}

      <!-- Left: 1/50,000 Sheet (9521) split into 4 x 1/25,000 + 25 x 1/5,000 inside active quad -->
      <text x="65" y="82" fill="#0f172a" font-size="12.5" font-weight="800">1/50,000 圖幅 9521（15′ × 15′）</text>
      ${Object.entries(quads).map(([k, qd]) => {
        const active = k === q;
        return `<rect x="${qd.x}" y="${qd.y}" width="140" height="140" fill="${active ? 'rgba(234,179,8,0.28)' : 'rgba(255,255,255,0.75)'}" stroke="${active ? '#b45309' : '#475569'}" stroke-width="${active ? 2.8 : 1.5}"/>
                <text x="${qd.x + 70}" y="${qd.y + 74}" text-anchor="middle" fill="#0f172a" font-size="14" font-weight="800">${qd.lbl}</text>`;
      }).join('')}
      <!-- 5x5 sub-grid (1/5,000) overlaid on selected quadrant -->
      ${Array.from({ length: 5 }, (_, i) => `
        <line x1="${sel.x + i * 28}" y1="${sel.y}" x2="${sel.x + i * 28}" y2="${sel.y + 140}" stroke="rgba(180,83,9,0.45)" stroke-width="1"/>
        <line x1="${sel.x}" y1="${sel.y + i * 28}" x2="${sel.x + 140}" y2="${sel.y + i * 28}" stroke="rgba(180,83,9,0.45)" stroke-width="1"/>
      `).join('')}

      <!-- Right: Sheet Info & CMYK Screen Angles -->
      <rect x="385" y="92" width="388" height="280" rx="10" fill="rgba(15,21,32,0.92)" stroke="#ffd166" stroke-width="1.5"/>
      <text x="405" y="124" fill="#ffd166" font-size="14" font-weight="800">已選 1/25,000 圖號：${sel.code}（${sel.lbl}）</text>
      <text x="405" y="156" fill="#7dd3fc" font-size="12.5">經度範圍：${sel.lon}（7.5′）</text>
      <text x="405" y="182" fill="#7dd3fc" font-size="12.5">緯度範圍：${sel.lat}（7.5′）</text>
      <text x="405" y="210" fill="#6ee7b7" font-size="12.5">內含 25 幅 1/5,000 基本圖（${sel.code}-01 ～ 25）</text>
      <line x1="405" y1="232" x2="755" y2="232" stroke="#334155"/>
      <text x="405" y="260" fill="#ffd166" font-size="13" font-weight="800">CMYK 平版四色印刷網屏角度（防錯網 Moiré）</text>
      <text x="405" y="288" fill="#38bdf8" font-size="12.5">C 青 15° ｜ <tspan fill="#f472b6">M 洋紅 75°</tspan> ｜ <tspan fill="#fde047">Y 黃 0°</tspan> ｜ <tspan fill="#e2e8f0">K 黑 45°</tspan></text>
      <text x="405" y="320" fill="#cbd5e1" font-size="12">細黑線與小字必用純黑 K100，避免四色套印重影。</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：1 幅 1/50,000 = 4 幅 1/25,000 = 100 幅 1/5,000 基本圖；國土測繪法規範機敏區域遮蔽審查。</text>
    </svg>`;
    const formulaLatex = `$$1\\text{ 幅 }1/50000 = 4\\text{ 幅 }1/25000 = 100\\text{ 幅 }1/5000\\;(1.5'\\times 1.5')$$`;
    const readout = `圖號 ${sel.code}（${sel.lbl}）｜ 經度 ${sel.lon} ｜ 緯度 ${sel.lat} ｜ 細分 25 幅 1/5,000（01–25）`;
    return { svg, formulaLatex, readout };
  }

  function renderCAR_Step6(localT, st) {
    const eps = st.dpEps; // 2..32 px tolerance
    const z = st.zoomZ; // 0..16
    const tiles = Math.pow(4, z);

    // Real Douglas-Peucker simplification on a 9-vertex polyline
    const raw = [[60, 290], [105, 250], [140, 262], [185, 185], [225, 210], [260, 198], [305, 265], [340, 248], [375, 210]];
    function perpDist(p, a, b) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      return Math.abs(dy * p[0] - dx * p[1] + b[0] * a[1] - b[1] * a[0]) / len;
    }
    function dp(pts, e) {
      if (pts.length <= 2) return pts;
      let maxD = 0, idx = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const d = perpDist(pts[i], pts[0], pts[pts.length - 1]);
        if (d > maxD) { maxD = d; idx = i; }
      }
      if (maxD > e) {
        const left = dp(pts.slice(0, idx + 1), e);
        const right = dp(pts.slice(idx), e);
        return left.slice(0, -1).concat(right);
      }
      return [pts[0], pts[pts.length - 1]];
    }
    const simp = dp(raw, eps);

    const svg = `<svg viewBox="0 0 800 460" class="anim-stage-svg" role="img" aria-label="步驟6 數值與網路製圖：Douglas-Peucker 線條簡化與網路圖磚金字塔">
      ${svgDefs()}
      <rect x="18" y="14" width="440" height="34" rx="8" fill="rgba(15,21,32,0.9)" stroke="#7dd3fc" stroke-width="1.5"/>
      <text x="48" y="36" fill="#7dd3fc" font-size="13" font-weight="800">步驟 ⑥ CAR-06：Douglas-Peucker 簡化 ＋ 向量圖磚金字塔</text>
      ${svgBadge(32, 31, 5, true)}

      <!-- Left: Real Douglas-Peucker Simplification -->
      <rect x="28" y="76" width="375" height="295" rx="8" fill="#fff" stroke="#1d4ed8" stroke-width="1.8"/>
      <text x="46" y="104" fill="#1d4ed8" font-size="13.5" font-weight="800">Douglas-Peucker（門檻 ε = ${eps} m）</text>
      <polyline points="${raw.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
      ${raw.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#94a3b8"/>`).join('')}
      <polyline points="${simp.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#dc2626" stroke-width="3.2"/>
      ${simp.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>`).join('')}
      <text x="46" y="348" fill="#dc2626" font-size="12.5" font-weight="800">原始 9 折點 → 保留 ${simp.length} 折點（精簡 ${Math.round((1 - simp.length / raw.length) * 100)}%）</text>

      <!-- Right: Tile Pyramid -->
      <rect x="425" y="76" width="348" height="295" rx="10" fill="rgba(15,21,32,0.92)" stroke="#34d399" stroke-width="1.5"/>
      <text x="445" y="108" fill="#6ee7b7" font-size="14" font-weight="800">網路地圖圖磚金字塔（Zoom = ${z}）</text>
      <rect x="572" y="128" width="54" height="26" fill="rgba(52,211,153,0.28)" stroke="#34d399"/><text x="599" y="146" text-anchor="middle" fill="#f3efe6" font-size="11.5">Z=0 (1)</text>
      <rect x="542" y="164" width="114" height="28" fill="rgba(125,211,252,0.24)" stroke="#7dd3fc"/><text x="599" y="183" text-anchor="middle" fill="#f3efe6" font-size="11.5">Z=1 (4)</text>
      <rect x="502" y="202" width="194" height="30" fill="rgba(255,209,102,0.24)" stroke="#ffd166"/><text x="599" y="222" text-anchor="middle" fill="#ffd166" font-size="12" font-weight="800">Z=${z} (${tiles.toLocaleString()} 張)</text>
      <text x="445" y="274" fill="#e2e8f0" font-size="12.5">• 向量圖磚 (MVT)：體積小、支援動態配色</text>
      <text x="445" y="302" fill="#e2e8f0" font-size="12.5">• 旋轉地圖時前端即時重排水平路名註記</text>
      <text x="445" y="330" fill="#7dd3fc" font-size="12.5">• 高解析 Retina 螢幕任意縮放無鋸齒</text>
      <text x="18" y="446" fill="#475569" font-size="11.5">註：門檻 ε 越大簡化越劇烈，實務須對共享拓撲弧段統一簡化以防相鄰多邊形產生縫隙。</text>
    </svg>`;
    const formulaLatex = `$$\\varepsilon = ${eps}\\text{ m} \\Rightarrow ${simp.length}\\text{ 節點}, \\qquad N_{\\text{tiles}}(z=${z}) = 4^{${z}} = ${tiles.toLocaleString()}$$`;
    const readout = `DP 簡化門檻 ε = ${eps} m（保留 ${simp.length}/9 折點）｜ 縮放層級 Z = ${z} ｜ 全球圖磚總數 = 4^${z} = ${tiles.toLocaleString()} 張`;
    return { svg, formulaLatex, readout };
  }

  // =========================================================================
  // Export Unified Registry for ADJ, GEO, PHO, GIS, CAR
  // =========================================================================
  function defaultState(code) {
    if (code === 'ADJ') return { bias: 12, nObs: 9, sx: 18, sy: 12, rho: 0.60, e3: 18, blunder: 24, netMode: 'inner', disp: 10 };
    if (code === 'GEO') return { lat: 23.5, nVal: 20, hVal: 120, Hm: 1000, gravH: 2000, gnssMode: 'dd' };
    if (code === 'PHO') return { bldgH: 60, H: 1000, orthoMode: 'true', redRefl: 0.08, nirRefl: 0.48, bldgOk: 42 };
    if (code === 'GIS') return { gisView: 'vector', qDepth: 3, layers: { road: true, water: true, bldg: true, dem: true }, lod: 'LOD2', qRadius: 350 };
    if (code === 'CAR') return { scaleM: 25000, lon: 121.0, targetM: 25000, targetH: 210, quad: 'I', dpEps: 12, zoomZ: 10 };
    return {};
  }

  function render(code, idx, localT, st) {
    if (code === 'ADJ') return [renderADJ_Step1, renderADJ_Step2, renderADJ_Step3, renderADJ_Step4, renderADJ_Step5, renderADJ_Step6][Math.min(5, idx)](localT, st);
    if (code === 'GEO') return [renderGEO_Step1, renderGEO_Step2, renderGEO_Step3, renderGEO_Step4, renderGEO_Step5][Math.min(4, idx)](localT, st);
    if (code === 'PHO') return [renderPHO_Step1, renderPHO_Step2, renderPHO_Step3, renderPHO_Step4, renderPHO_Step5][Math.min(4, idx)](localT, st);
    if (code === 'GIS') return [renderGIS_Step1, renderGIS_Step2, renderGIS_Step3, renderGIS_Step4, renderGIS_Step5][Math.min(4, idx)](localT, st);
    if (code === 'CAR') return [renderCAR_Step1, renderCAR_Step2, renderCAR_Step3, renderCAR_Step4, renderCAR_Step5, renderCAR_Step6][Math.min(5, idx)](localT, st);
    return { svg: '', formulaLatex: '', readout: '' };
  }

  function sliderHtml(param, label, min, max, step, val, outText) {
    return `<label class="slider-wrap"><span>${label}</span><input type="range" data-param="${param}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-out="${param}">${outText}</output></label>`;
  }

  function toggleGroupHtml(attr, items, activeVal) {
    return `<div class="anim-ctrl-row">${items.map(([k, lbl]) =>
      `<button type="button" class="btn btn-sm layer-toggle-btn ${activeVal === k ? 'btn-primary' : ''}" data-choice-key="${attr}" data-choice-val="${k}" aria-pressed="${activeVal === k}">${activeVal === k ? '✓ ' : '○ '}${lbl}</button>`
    ).join('')}</div>`;
  }

  function controlsHtml(code, st, idx) {
    if (code === 'ADJ') {
      if (idx === 0) return `<div class="anim-ctrl-row">${sliderHtml('bias', '系統偏差 b (mm)', 0, 30, 2, st.bias, `${st.bias} mm`)}${sliderHtml('nObs', '重複觀測次數 n', 1, 25, 1, st.nObs, `${st.nObs} 次`)}</div>`;
      if (idx === 1) return `<div class="anim-ctrl-row">${sliderHtml('sx', 'σ<sub>x</sub> (mm)', 5, 30, 1, st.sx, `${st.sx} mm`)}${sliderHtml('sy', 'σ<sub>y</sub> (mm)', 5, 30, 1, st.sy, `${st.sy} mm`)}${sliderHtml('rho', '相關係數 ρ<sub>xy</sub>', -0.85, 0.85, 0.05, st.rho, st.rho.toFixed(2))}</div>`;
      if (idx === 2) return `<div class="anim-ctrl-row">${sliderHtml('e3', '觀測 l<sub>3</sub> 閉合誤差 (mm)', -30, 30, 3, st.e3, `${st.e3 >= 0 ? '+' : ''}${st.e3} mm`)}</div>`;
      if (idx === 3) return `<div class="anim-ctrl-row">${sliderHtml('blunder', '注入 l<sub>2</sub> 粗差 ∇l<sub>2</sub> (mm)', 0, 45, 3, st.blunder, `${st.blunder} mm`)}</div>`;
      if (idx === 4) return toggleGroupHtml('netMode', [['min', '最小約制 (固定P1)'], ['inner', '內約制自由網 (擬逆)'], ['over', '過度約制 (含位移)']], st.netMode);
      return `<div class="anim-ctrl-row">${sliderHtml('disp', '兩期實測位移量 |d| (mm)', 0, 20, 1, st.disp, `${st.disp} mm`)}</div>`;
    }
    if (code === 'GEO') {
      if (idx === 0) return `<div class="anim-ctrl-row">${sliderHtml('lat', '大地緯度 φ（臺灣 23.5°）', 0, 90, 0.5, st.lat, `${st.lat.toFixed(1)}°`)}</div>`;
      if (idx === 1) return `<div class="anim-ctrl-row">${sliderHtml('nVal', '大地起伏 N (m)', -25, 40, 1, st.nVal, `${st.nVal >= 0 ? '+' : ''}${st.nVal} m`)}${sliderHtml('hVal', 'GNSS 橢球高 h (m)', 80, 180, 2, st.hVal, `${st.hVal} m`)}</div>`;
      if (idx === 2) return `<div class="anim-ctrl-row">${sliderHtml('Hm', '工區平均海拔高程 H<sub>m</sub> (m)', 0, 3000, 100, st.Hm, `${st.Hm} m`)}</div>`;
      if (idx === 3) return `<div class="anim-ctrl-row">${sliderHtml('gravH', '重力測站高程 H (m)', 0, 3500, 100, st.gravH, `${st.gravH} m`)}</div>`;
      return toggleGroupHtml('gnssMode', [['spp', '單點 SPP'], ['sd', '站間單差'], ['dd', '站星雙差 (RTK)'], ['td', '歷元三差']], st.gnssMode);
    }
    if (code === 'PHO') {
      if (idx === 0) return `<div class="anim-ctrl-row">${sliderHtml('bldgH', '建物高度 Δh (m)（H=500m）', 10, 120, 5, st.bldgH, `${st.bldgH} m`)}</div>`;
      if (idx === 1) return `<div class="anim-ctrl-row">${sliderHtml('H', '相對航高 H（f=50mm, p=5μm）', 200, 2000, 50, st.H, `${st.H} m`)}</div>`;
      if (idx === 2) return toggleGroupHtml('orthoMode', [['trad', '傳統正射 (DTM)'], ['true', '真正射 (True Ortho)'], ['lidar', '空載光達多回波']], st.orthoMode);
      if (idx === 3) return `<div class="anim-ctrl-row">${sliderHtml('redRefl', '紅光反射率 Red', 0.02, 0.60, 0.02, st.redRefl, st.redRefl.toFixed(2))}${sliderHtml('nirRefl', '近紅外反射率 NIR', 0.02, 0.75, 0.02, st.nirRefl, st.nirRefl.toFixed(2))}</div>`;
      return `<div class="anim-ctrl-row">${sliderHtml('bldgOk', '建物正確分類數 x<sub>33</sub>（滿分 50）', 20, 50, 2, st.bldgOk, `${st.bldgOk} 點`)}</div>`;
    }
    if (code === 'GIS') {
      if (idx === 0) return toggleGroupHtml('gisView', [['vector', '物件觀（向量點線面）'], ['raster', '場域觀（網格 DEM）']], st.gisView);
      if (idx === 1) return `<div class="anim-ctrl-row">${sliderHtml('qDepth', '四分樹細分深度 L', 1, 4, 1, st.qDepth, `L = ${st.qDepth}`)}</div>`;
      if (idx === 2) {
        const items = [['road', '① 道路網'], ['water', '② 水系＋50m環域'], ['bldg', '③ 建物宗地'], ['dem', '④ DEM高程']];
        return `<div class="anim-ctrl-row" role="group" aria-label="圖層疊合開關">${items.map(([k, lbl]) =>
          `<button type="button" class="btn btn-sm layer-toggle-btn ${st.layers[k] ? 'btn-primary' : ''}" data-layer="${k}" aria-pressed="${st.layers[k]}">${st.layers[k] ? '✓ ' : '○ '}${lbl}</button>`
        ).join('')}</div>`;
      }
      if (idx === 3) return toggleGroupHtml('lod', [['LOD1', 'LOD 1'], ['LOD2', 'LOD 2'], ['LOD3', 'LOD 3'], ['BIM', 'BIM / IFC']], st.lod);
      return `<div class="anim-ctrl-row">${sliderHtml('qRadius', 'R-tree 查詢視窗半徑 r (m)', 100, 800, 50, st.qRadius, `${st.qRadius} m`)}</div>`;
    }
    if (code === 'CAR') {
      if (idx === 0) return `<div class="anim-ctrl-row">${sliderHtml('scaleM', '地圖比例尺分母 M（1 : M）', 1000, 100000, 1000, st.scaleM, `1 : ${st.scaleM.toLocaleString()}`)}</div>`;
      if (idx === 1) return `<div class="anim-ctrl-row">${sliderHtml('lon', '測點經度 λ（中央經線 121°E）', 119.5, 122.5, 0.1, st.lon, `${st.lon.toFixed(1)}°E`)}</div>`;
      if (idx === 2) return `<div class="anim-ctrl-row">${sliderHtml('targetM', '縮編目標比例尺 M<sub>B</sub>（原圖 1:5000）', 10000, 100000, 5000, st.targetM, `1 : ${st.targetM.toLocaleString()}`)}</div>`;
      if (idx === 3) return `<div class="anim-ctrl-row">${sliderHtml('targetH', '目標點 B 高程 H<sub>B</sub> (m)', 100, 350, 10, st.targetH, `${st.targetH} m`)}</div>`;
      if (idx === 4) return toggleGroupHtml('quad', [['I', 'I 東北'], ['II', 'II 東南'], ['III', 'III 西南'], ['IV', 'IV 西北']], st.quad);
      return `<div class="anim-ctrl-row">${sliderHtml('dpEps', 'DP 簡化門檻 ε (m)', 2, 32, 2, st.dpEps, `${st.dpEps} m`)}${sliderHtml('zoomZ', '圖磚縮放層級 Z', 0, 16, 1, st.zoomZ, `Z = ${st.zoomZ}`)}</div>`;
    }
    return '';
  }

  function formatOut(param, val) {
    if (['bias', 'sx', 'sy', 'blunder', 'disp'].includes(param)) return `${val} mm`;
    if (param === 'e3') return `${val >= 0 ? '+' : ''}${val} mm`;
    if (param === 'nObs') return `${val} 次`;
    if (param === 'rho' || param === 'redRefl' || param === 'nirRefl') return val.toFixed(2);
    if (param === 'lat') return `${val.toFixed(1)}°`;
    if (param === 'lon') return `${val.toFixed(1)}°E`;
    if (param === 'nVal') return `${val >= 0 ? '+' : ''}${val} m`;
    if (['hVal', 'Hm', 'gravH', 'bldgH', 'H', 'qRadius', 'targetH', 'dpEps'].includes(param)) return `${val} m`;
    if (param === 'bldgOk') return `${val} 點`;
    if (param === 'qDepth') return `L = ${val}`;
    if (param === 'scaleM' || param === 'targetM') return `1 : ${val.toLocaleString()}`;
    if (param === 'zoomZ') return `Z = ${val}`;
    return String(val);
  }

  global.SurveyorSubjectScenes = { defaultState, render, controlsHtml, formatOut };
})(window);
