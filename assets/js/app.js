// 測量技師考試模擬與自學系統 — Main Application (Pure Static SPA + PWA)
(function () {
  const DISCLAIMER_TEXT =
    '本站教材與詳解由 AI 撰寫，經雙模型交叉驗證；標示『爭議草稿』者為兩模型見解不一致。全部內容未經人工逐題核對，僅供自學參考，正式作答請以教科書、法規與考選部公告為準。';

  const DB = {
    subjects: [],
    chapters: [],
    animations: [],
    basics: [],
    questions: [],
    papers: [],
    subjectQuestionsCache: {}
  };

  let activeCleanup = null;

  // Persistent 2-hour mock exam timer state (7200 seconds)
  const Timer = {
    total: 7200,
    left: 7200,
    running: false,
    interval: null,
    format(sec) {
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    },
    start() {
      if (this.running) return;
      this.running = true;
      this.interval = setInterval(() => {
        if (this.left > 0) {
          this.left -= 1;
          this.syncDom();
        } else {
          this.pause();
          const dlg = document.getElementById('timer-dialog');
          if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
        }
      }, 1000);
      this.syncDom();
    },
    pause() {
      this.running = false;
      if (this.interval) clearInterval(this.interval);
      this.interval = null;
      this.syncDom();
    },
    reset() {
      this.pause();
      this.left = this.total;
      this.syncDom();
    },
    syncDom() {
      document.querySelectorAll('[data-timer-clock]').forEach((el) => {
        el.textContent = this.format(this.left);
      });
      document.querySelectorAll('[data-timer-toggle]').forEach((btn) => {
        btn.textContent = this.running ? '暫停計時' : (this.left < this.total ? '繼續計時' : '開始 2 小時模擬計時');
      });
    }
  };

  const esc = (s) => window.SurveyorMarkdown.escHtml(String(s || ''));
  const md = (s) => window.SurveyorMarkdown.render(s);
  const math = (el) => window.SurveyorMarkdown.renderMath(el);

  function disclaimerHtml() {
    return `<aside class="disclaimer-box" aria-label="可信度聲明"><strong>可信度聲明：</strong>${DISCLAIMER_TEXT}</aside>`;
  }

  function timerBarHtml() {
    return `
      <div class="timer-bar" role="region" aria-label="單科模擬考計時器">
        <div>
          <div style="font-size:14px;color:var(--text-muted);font-weight:700;">單科 2 小時模擬計時（考選部標準每科 120 分鐘）</div>
          <div class="timer-clock" data-timer-clock>${Timer.format(Timer.left)}</div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary btn-sm" data-timer-toggle>${Timer.running ? '暫停計時' : '開始 2 小時模擬計時'}</button>
          <button type="button" class="btn btn-sm" data-timer-reset>重設 02:00:00</button>
        </div>
      </div>`;
  }

  function bindTimerButtons(root) {
    root.querySelectorAll('[data-timer-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => (Timer.running ? Timer.pause() : Timer.start()));
    });
    root.querySelectorAll('[data-timer-reset]').forEach((btn) => {
      btn.addEventListener('click', () => Timer.reset());
    });
    Timer.syncDom();
  }

  async function loadJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`無法載入 ${path} (${res.status})`);
    return res.json();
  }

  async function getSubjectQuestions(code) {
    if (!DB.subjectQuestionsCache[code]) {
      DB.subjectQuestionsCache[code] = await loadJson(`./data/questions/${code}.json`);
    }
    return DB.subjectQuestionsCache[code];
  }

  function getSubject(code) {
    return DB.subjects.find((s) => s.code === code);
  }

  function getChapter(code) {
    return DB.chapters.find((c) => c.code === code);
  }

  function renderSidebarSubjects() {
    const ul = document.getElementById('sidebar-subject-nav');
    if (!ul) return;
    const prog = window.SurveyorStorage.load();
    ul.innerHTML = DB.subjects.map((s) => {
      const qCount = DB.questions.filter((q) => q.subject === s.code).length;
      const doneCh = s.chapters.filter((c) => prog.readChapters.includes(c)).length;
      return `<li><a class="nav-link" data-nav="subject-${s.code}" href="#/subject/${s.code}">
        <span class="dot" style="background:${s.color}"></span>
        <span>${esc(s.name)}</span>
        <span class="badge-mini">${doneCh}/${s.chapters.length}</span>
      </a></li>`;
    }).join('');
  }

  function setActiveNav(key) {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.classList.toggle('active', el.dataset.nav === key);
    });
  }

  // =========================================================================
  // VIEW 1: Homepage (#/)
  // =========================================================================
  function renderHome(root) {
    setActiveNav('home');
    const prog = window.SurveyorStorage.load();
    const totalCh = DB.chapters.length;
    const totalQ = DB.questions.length;

    root.innerHTML = `
      <section class="hero">
        <div>
          <span class="badge badge-gold mobile-hide" style="margin-bottom:10px;">免費・純靜態 PWA・六科全申論</span>
          <h1>測量技師<br>模擬考與自學系統</h1>
          <p class="hero-lead">六科 33 章原創互動動畫教材＋100–115 年 <strong>${totalQ} 題</strong>申論詳解與 2 小時模擬計時，每次 10～40 分鐘。</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="#/subject/PLN">先從平面測量學開始</a>
            <a class="btn btn-outline-accent" href="#/questions">進入考古題模擬考</a>
            <a class="btn mobile-hide" href="#six-subjects">跳過動畫看六科</a>
          </div>
        </div>
        <div class="canvas-frame">
          <canvas id="hero-canvas" class="anim-canvas" tabindex="0" role="img"
            aria-label="全站儀、稜鏡、地形剖面與 GNSS 衛星互動示意圖。可拖動稜鏡或拉動滑桿即時計算斜距、水平距、高差與地球曲率折光改正。"></canvas>
          <div class="canvas-controls">
            <button type="button" class="btn btn-sm" id="hero-toggle" aria-pressed="true">暫停動畫</button>
            <div class="slider-wrap">
              <label for="hero-dist">稜鏡水平距</label>
              <input id="hero-dist" type="range" min="50" max="600" step="5" value="260">
              <output id="hero-dist-out" for="hero-dist">260 m</output>
            </div>
          </div>
          <p id="hero-readout" class="canvas-readout" aria-live="polite"></p>
        </div>
      </section>

      <div class="flow-steps" aria-label="建議學習動線四步驟">
        <div class="flow-step"><div class="step-num">STEP 01</div><h3>看一張圖動畫</h3><p>每科 75–90 秒原創互動圖解，先懂全貌再進公式。</p></div>
        <div class="flow-step"><div class="step-num">STEP 02</div><h3>讀命題大綱教材</h3><p>六科共 ${totalCh} 章，每章 15–35 分鐘可完成並標記已讀。</p></div>
        <div class="flow-step"><div class="step-num">STEP 03</div><h3>練歷屆考古題</h3><p>遮蔽詳解自答＋2 小時倒數計時，對照架構與易錯點。</p></div>
        <div class="flow-step"><div class="step-num">STEP 04</div><h3>思考題與進度</h3><p>99 題分段提示思考題＋本機進度追蹤與 JSON 備份。</p></div>
      </div>

      <section id="six-subjects" class="section-block">
        <h2>六科，各從一張圖開始</h2>
        <p class="section-sub">六大專業科目皆依考選部命題大綱切分（正式命題範圍以考選部公告為準）。點選任一科可觀看總覽動畫、閱讀章節教材並直接篩選該科歷屆試題。</p>
        <ul class="six-grid">
          ${DB.subjects.map((s) => {
            const qCnt = DB.questions.filter((q) => q.subject === s.code).length;
            const doneCh = s.chapters.filter((c) => prog.readChapters.includes(c)).length;
            const pct = Math.round((doneCh / s.chapters.length) * 100);
            const statusBadge = s.status === 'ready'
              ? `<span class="badge badge-ok">已上線</span>`
              : `<span class="badge badge-pending">建置中</span>`;
            return `
              <li class="subj-card">
                <a class="subj-thumb" href="#/subject/${s.code}" aria-label="進入${esc(s.name)}總覽動畫與教材">
                  ${window.SurveyorAnimations.subjectThumbSvg(s.code, s.color)}
                </a>
                <div class="subj-card-head">
                  <div>
                    <span class="badge badge-code">${s.code}</span>
                    <h3 style="margin-top:4px;"><a href="#/subject/${s.code}">${esc(s.name)}</a></h3>
                  </div>
                  ${statusBadge}
                </div>
                <p class="tagline">${esc(s.tagline)}</p>
                <div style="font-size:14px;color:var(--text-soft);display:flex;justify-content:space-between;">
                  <span>教材進度 ${doneCh}/${s.chapters.length} 章</span><span>${pct}%</span>
                </div>
                <div class="progress-bar"><span style="width:${pct}%;background:${s.color}"></span></div>
                <div class="subj-links">
                  <a href="#/subject/${s.code}">▶ 總覽動畫</a>
                  <a href="#/chapter/${s.chapters[0]}">教材 ${s.chapters.length} 章</a>
                  <a href="#/questions?subject=${s.code}">詳解 ${qCnt} 題</a>
                </div>
              </li>`;
          }).join('')}
        </ul>
      </section>

      <section class="section-block two-col">
        <div class="card">
          <h2>統計、矩陣與坐標忘光了？</h2>
          <p class="section-sub" style="margin-bottom:14px;">先花 10 分鐘做基礎補強與小測驗，答錯會直接推薦對應章節，避免一開始就卡在推導。</p>
          <ul style="padding-left:1.2em;margin:0 0 16px;">
            ${DB.basics.map((b) => `<li style="margin:6px 0;"><a href="#/basics?unit=${b.id}">${esc(b.title)}</a> <span style="color:var(--text-soft);font-size:14px;">— ${esc(b.target_label)}</span></li>`).join('')}
          </ul>
          <a class="btn btn-sm" href="#/basics">進入基礎補強與小測驗</a>
        </div>
        <div class="card">
          <h2>決定要考了？先看考試事實與規劃</h2>
          <p class="section-sub" style="margin-bottom:14px;">全申論題、每科 2 小時；及格採<strong>總平均滿 60 分</strong>，或<strong>未滿 60 分但排名在應考人數前 16% 且總平均達 50 分</strong>，且<strong>任一科零分不予及格</strong>。</p>
          <ul style="padding-left:1.2em;margin:0 0 16px;">
            <li style="margin:6px 0;"><a href="#/plan">考試事實與動態每週讀書規劃（4–16 小時即時重算）</a></li>
            <li style="margin:6px 0;"><a href="#/plan#matrix">90–115 年考選部歷屆試題完整索引矩陣（156 份）</a></li>
            <li style="margin:6px 0;"><a href="#/progress">我的進度總覽（已讀 ${prog.readChapters.length}/${totalCh} 章、已練 ${prog.practicedQuestions.length}/${totalQ} 題）</a></li>
          </ul>
          <a class="btn btn-sm" href="#/plan">排定我的每週讀書計畫</a>
        </div>
      </section>

      ${disclaimerHtml()}
    `;

    activeCleanup = window.SurveyorAnimations.mountHeroCanvas(
      document.getElementById('hero-canvas'),
      document.getElementById('hero-dist'),
      document.getElementById('hero-dist-out'),
      document.getElementById('hero-readout'),
      document.getElementById('hero-toggle')
    );
  }

  // =========================================================================
  // VIEW 2: Subject Overview (#/subject/:code)
  // =========================================================================
  function renderSubject(root, code) {
    const subj = getSubject(code);
    if (!subj) { root.innerHTML = `<p>找不到科目代碼 ${esc(code)}。<a href="#/">回首頁</a></p>`; return; }
    setActiveNav(`subject-${code}`);
    const prog = window.SurveyorStorage.load();
    const anim = DB.animations.find((a) => a.id === subj.overview_animation);
    const chs = subj.chapters.map((c) => getChapter(c)).filter(Boolean);
    const subjQs = DB.questions.filter((q) => q.subject === code);
    const years = Array.from(new Set(subjQs.map((q) => q.year))).sort((a, b) => b - a);

    root.innerHTML = `
      <div class="btn-row" style="margin-bottom:10px;">
        <a class="btn btn-sm" href="#/">← 回首頁</a>
        <span class="badge badge-code mobile-hide">${subj.code}</span>
        <span class="badge badge-ok mobile-hide">已上線・${chs.length} 章・${subjQs.length} 題詳解</span>
      </div>
      <h1>${esc(subj.name)} <span class="mobile-hide" style="font-size:0.55em;color:var(--text-muted);font-weight:500;">${esc(subj.en)}</span></h1>
      <p class="section-sub">${esc(subj.summary)}</p>

      ${anim ? `
        <section class="canvas-frame" id="subj-anim-box" aria-label="${esc(anim.title)}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h2 style="font-size:19px;">▶ ${esc(anim.title)}</h2>
            <span class="anim-time" style="font-size:14px;color:var(--accent);font-variant-numeric:tabular-nums;">0s / ${anim.duration}s</span>
          </div>
          <div class="anim-stage-wrap"></div>
          <div class="anim-interact-panel" aria-label="互動參數控制區"></div>
          <div class="anim-formula-box" aria-live="polite"></div>
          <p class="anim-readout canvas-readout" aria-live="polite"></p>
          <div class="canvas-controls">
            <button type="button" class="btn btn-primary btn-sm anim-play" aria-pressed="false">▶ 播放</button>
            <div class="slider-wrap">
              <label for="anim-scrub-${code}">段落時間軸</label>
              <input id="anim-scrub-${code}" class="anim-scrub" type="range" min="0" max="${anim.duration}" step="0.5" value="0">
            </div>
            <a class="btn btn-sm" id="jump-active-ch" href="#/chapter/${chs[0].code}">前往此章教材 →</a>
          </div>
          <div class="seg-list">
            ${anim.segments.map((seg, i) => `
              <button type="button" class="seg-btn" data-seg-idx="${i}">
                <span class="seg-time">步驟 ${['①','②','③','④','⑤','⑥'][i] || (i+1)}・${seg.start}s–${seg.end}s・${seg.chapter}</span>
                <span class="seg-title">${esc(seg.title)}</span>
                <span class="seg-desc">${esc(seg.summary)}</span>
              </button>`).join('')}
          </div>
          <details class="disclosure" style="margin-top:12px;">
            <summary>無障礙文字版段落摘要（減少動態設定檢視）</summary>
            <div class="disc-body">
              <p style="color:var(--text-muted);margin-bottom:8px;">${esc(anim.poster)}</p>
              <ol>${anim.segments.map((s) => `<li><strong>${esc(s.title)}</strong>（${s.chapter}）：${esc(s.summary)}</li>`).join('')}</ol>
            </div>
          </details>
        </section>
      ` : ''}

      <section class="section-block">
        <h2>命題大綱章節地圖（點選進入教材）</h2>
        <p class="section-sub">以下章節切分直接對應考選部命題大綱整理摘要（正式命題範圍以考選部公告為準）。</p>
        <div class="q-list">
          ${chs.map((ch) => {
            const isRead = prog.readChapters.includes(ch.code);
            const chQCount = subjQs.filter((q) => q.chapter === ch.code).length;
            return `
              <article class="q-item">
                <div class="q-meta">
                  <span class="badge badge-code">${ch.code}</span>
                  <span class="badge badge-pending">命題大綱：${esc(ch.outline_ref)}</span>
                  <span class="badge ${isRead ? 'badge-ok' : 'badge-pending'}">${isRead ? '✓ 已讀' : '未讀'}</span>
                  <span style="font-size:14px;color:var(--text-soft);margin-left:auto;">約 ${ch.read_minutes} 分鐘・思考題 ${ch.thinking_questions.length} 題・考古題 ${chQCount} 題</span>
                </div>
                <h3><a href="#/chapter/${ch.code}" style="color:var(--text);text-decoration:none;">${esc(ch.title)}</a></h3>
                <div class="btn-row">
                  <a class="btn btn-primary btn-sm" href="#/chapter/${ch.code}">閱讀本章教材與思考題</a>
                  <a class="btn btn-sm" href="#/questions?subject=${code}&chapter=${ch.code}">練習本章考古題 (${chQCount})</a>
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>

      <section class="section-block">
        <h2>本科歷屆考古題年份入口（100–115 年）</h2>
        <div class="btn-row" style="margin-top:12px;">
          ${years.map((y) => {
            const cnt = subjQs.filter((q) => q.year === y).length;
            return `<a class="btn btn-sm" href="#/questions?subject=${code}&year=${y}">${y} 年（${cnt} 題）</a>`;
          }).join('')}
          <a class="btn btn-outline-accent btn-sm" href="#/questions?subject=${code}">查看本科全部 ${subjQs.length} 題 →</a>
        </div>
      </section>

      ${disclaimerHtml()}
    `;

    if (anim) {
      const box = document.getElementById('subj-anim-box');
      const jumpLink = document.getElementById('jump-active-ch');
      activeCleanup = window.SurveyorAnimations.mountSubjectAnimation(box, anim, (seg) => {
        if (jumpLink && seg) {
          jumpLink.href = `#/chapter/${seg.chapter}`;
          jumpLink.textContent = `前往 ${seg.chapter} 教材 →`;
        }
      });
    }
  }

  // =========================================================================
  // VIEW 3: Chapter Textbook + Thinking Questions + Related Past Exams
  // =========================================================================
  function renderChapter(root, code) {
    const ch = getChapter(code);
    if (!ch) { root.innerHTML = `<p>找不到章節 ${esc(code)}。<a href="#/">回首頁</a></p>`; return; }
    const subj = getSubject(ch.subject);
    setActiveNav(`subject-${ch.subject}`);
    const prog = window.SurveyorStorage.load();
    const isRead = prog.readChapters.includes(ch.code);

    const siblingCodes = subj.chapters;
    const curIdx = siblingCodes.indexOf(ch.code);
    const prevCode = curIdx > 0 ? siblingCodes[curIdx - 1] : null;
    const nextCode = curIdx < siblingCodes.length - 1 ? siblingCodes[curIdx + 1] : null;
    const chQs = DB.questions.filter((q) => q.chapter === ch.code);

    root.innerHTML = `
      <div class="btn-row" style="margin-bottom:10px;">
        <a class="btn btn-sm" href="#/subject/${subj.code}">← ${esc(subj.name)}總覽</a>
        <span class="badge badge-code">${ch.code}</span>
        <span class="badge badge-pending">命題大綱：${esc(ch.outline_ref)}</span>
        <span class="badge badge-gold">建議閱讀 ${ch.read_minutes} 分鐘</span>
      </div>

      <div class="chapter-layout">
        <article>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <h1>${esc(ch.title)}</h1>
            <button type="button" class="btn ${isRead ? 'btn-primary' : ''}" id="btn-toggle-read">
              ${isRead ? '✓ 已標記為已讀' : '標記本章已讀'}
            </button>
          </div>

          <figure class="diagram-figure">
            ${ch.diagram_svg}
            <figcaption>${esc(ch.diagram_caption)}</figcaption>
          </figure>

          <div class="prose" id="chapter-prose">
            ${md(ch.markdown)}
          </div>

          ${ch.related_chapters && ch.related_chapters.length ? `
            <section class="section-block">
              <h2>跨科相關章節互連</h2>
              <div class="btn-row" style="margin-top:10px;">
                ${ch.related_chapters.map((rc) => {
                  const rch = getChapter(rc);
                  return rch ? `<a class="btn btn-sm" href="#/chapter/${rc}">${rc} ${esc(rch.title)}</a>` : '';
                }).join('')}
              </div>
            </section>
          ` : ''}

          <section class="section-block" id="thinking-section">
            <h2>本章思考題（先自己想架構，再分段展開提示）</h2>
            <p class="section-sub">思考題不提供背誦範文，請先在腦中列出答題骨幹，再依序展開提示與要點清單自我核對。</p>
            ${ch.thinking_questions.map((tq, idx) => {
              const done = prog.doneThinking.includes(tq.id);
              return `
                <div class="card" style="margin-bottom:14px;">
                  <div class="q-meta" style="margin-bottom:8px;">
                    <span class="badge badge-code">${tq.id}</span>
                    <button type="button" class="btn btn-sm ${done ? 'btn-primary' : ''}" data-tq-toggle="${tq.id}" style="margin-left:auto;">
                      ${done ? '✓ 已完成思考' : '標記完成'}
                    </button>
                  </div>
                  <p style="font-weight:650;font-size:16.5px;">Q${idx + 1}. ${esc(tq.prompt)}</p>
                  <details class="disclosure">
                    <summary>步驟 1：看思考提示</summary>
                    <div class="disc-body"><p>${esc(tq.hint)}</p></div>
                  </details>
                  <details class="disclosure">
                    <summary>步驟 2：展開申論要點清單</summary>
                    <div class="disc-body">
                      <ul>${tq.keypoints.map((k) => `<li>${esc(k)}</li>`).join('')}</ul>
                    </div>
                  </details>
                </div>`;
            }).join('')}
          </section>

          <section class="section-block">
            <h2>本章對應歷屆考古題（自動撈取 ${chQs.length} 題）</h2>
            <div class="q-list" style="margin-top:12px;">
              ${chQs.slice(0, 12).map((q) => `
                <div class="q-item">
                  <div class="q-meta">
                    <span class="badge badge-code">${q.id}</span>
                    <span class="badge badge-pending">${q.year} 年第 ${q.no} 題（${q.points} 分）</span>
                    ${q.solution_status === 'disputed' ? '<span class="badge badge-disputed">⚠️ 爭議草稿</span>' : '<span class="badge badge-ok">已驗證</span>'}
                  </div>
                  <div><a href="#/question/${q.id}" style="font-weight:650;text-decoration:none;color:var(--text);">${esc(q.title)}</a></div>
                </div>
              `).join('')}
            </div>
            ${chQs.length > 12 ? `<div style="margin-top:12px;"><a class="btn btn-sm" href="#/questions?subject=${subj.code}&chapter=${ch.code}">查看本章全部 ${chQs.length} 題 →</a></div>` : ''}
          </section>

          <div class="btn-row" style="justify-content:space-between;margin-top:24px;padding-top:16px;border-top:1px solid var(--border);">
            ${prevCode ? `<a class="btn" href="#/chapter/${prevCode}">← 上一章：${prevCode}</a>` : '<span></span>'}
            ${nextCode ? `<a class="btn btn-primary" href="#/chapter/${nextCode}">下一章：${nextCode} →</a>` : `<a class="btn btn-primary" href="#/questions?subject=${subj.code}">去寫本科考古題 →</a>`}
          </div>
        </article>

        <aside class="chapter-toc" aria-label="本科章節目錄">
          <h3>${esc(subj.name)} 目錄</h3>
          <ul>
            ${siblingCodes.map((sc) => {
              const item = getChapter(sc);
              const done = prog.readChapters.includes(sc);
              return `<li><a class="${sc === ch.code ? 'active' : ''}" href="#/chapter/${sc}">
                <span>${done ? '✓' : '○'}</span><span>${sc} ${esc(item.title)}</span>
              </a></li>`;
            }).join('')}
          </ul>
        </aside>
      </div>
    `;

    math(document.getElementById('chapter-prose'));

    document.getElementById('btn-toggle-read').addEventListener('click', () => {
      window.SurveyorStorage.toggleChapter(ch.code);
      renderSidebarSubjects();
      renderChapter(root, code);
    });

    root.querySelectorAll('[data-tq-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SurveyorStorage.toggleThinking(btn.dataset.tqToggle);
        renderChapter(root, code);
      });
    });
  }

  // =========================================================================
  // VIEW 4: Questions Bank & Filter (#/questions)
  // =========================================================================
  function renderQuestions(root, params) {
    setActiveNav('questions');
    const prog = window.SurveyorStorage.load();
    const fSubj = params.get('subject') || 'ALL';
    const fYear = params.get('year') || 'ALL';
    const fChap = params.get('chapter') || 'ALL';
    const fStatus = params.get('status') || 'ALL';
    const fQuery = params.get('q') || '';

    const years = Array.from(new Set(DB.questions.map((q) => q.year))).sort((a, b) => b - a);
    const availChaps = fSubj === 'ALL' ? DB.chapters : DB.chapters.filter((c) => c.subject === fSubj);

    const filtered = DB.questions.filter((q) => {
      if (fSubj !== 'ALL' && q.subject !== fSubj) return false;
      if (fYear !== 'ALL' && String(q.year) !== fYear) return false;
      if (fChap !== 'ALL' && q.chapter !== fChap) return false;
      if (fStatus === 'disputed' && q.solution_status !== 'disputed') return false;
      if (fStatus === 'verified' && q.solution_status !== 'verified') return false;
      if (fStatus === 'practiced' && !prog.practicedQuestions.includes(q.id)) return false;
      if (fStatus === 'review' && !prog.reviewQuestions.includes(q.id)) return false;
      if (fStatus === 'todo' && prog.practicedQuestions.includes(q.id)) return false;
      if (fQuery) {
        const kw = fQuery.toLowerCase();
        const hay = `${q.id} ${q.title} ${q.question_text}`.toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });

    root.innerHTML = `
      <h1>歷屆考古題與 2 小時模擬考</h1>
      <p class="section-sub">完整收錄 100–115 年六科共 <strong>${DB.questions.length} 題</strong>申論詳解（題目來源：考選部歷屆試題 OGDL 開放資料）。可啟動 2 小時模擬計時，並於單題頁先遮蔽詳解自答。</p>

      ${timerBarHtml()}

      <search>
        <form class="filter-bar" id="q-filter-form">
          <label>科目
            <select name="subject" id="f-subject">
              <option value="ALL">全部六科 (${DB.questions.length})</option>
              ${DB.subjects.map((s) => `<option value="${s.code}" ${fSubj === s.code ? 'selected' : ''}>${esc(s.name)} (${s.code})</option>`).join('')}
            </select>
          </label>
          <label>年份（民國）
            <select name="year" id="f-year">
              <option value="ALL">100–115 年全部</option>
              ${years.map((y) => `<option value="${y}" ${fYear === String(y) ? 'selected' : ''}>${y} 年</option>`).join('')}
            </select>
          </label>
          <label>對應章節
            <select name="chapter" id="f-chapter">
              <option value="ALL">全部章節</option>
              ${availChaps.map((c) => `<option value="${c.code}" ${fChap === c.code ? 'selected' : ''}>${c.code} ${esc(c.title)}</option>`).join('')}
            </select>
          </label>
          <label>練習與驗證狀態
            <select name="status" id="f-status">
              <option value="ALL" ${fStatus === 'ALL' ? 'selected' : ''}>全部狀態</option>
              <option value="todo" ${fStatus === 'todo' ? 'selected' : ''}>尚未練習</option>
              <option value="practiced" ${fStatus === 'practiced' ? 'selected' : ''}>已練題目</option>
              <option value="review" ${fStatus === 'review' ? 'selected' : ''}>待複習題目</option>
              <option value="disputed" ${fStatus === 'disputed' ? 'selected' : ''}>⚠️ 爭議草稿</option>
              <option value="verified" ${fStatus === 'verified' ? 'selected' : ''}>雙模型一致</option>
            </select>
          </label>
          <label>關鍵字搜尋
            <input type="search" name="q" id="f-q" value="${esc(fQuery)}" placeholder="如：水準、誤差橢圓、TM2…">
          </label>
        </form>
      </search>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
        <div style="font-size:14.5px;color:var(--text-muted);">符合條件：<strong>${filtered.length}</strong> 題（顯示前 ${Math.min(60, filtered.length)} 題）</div>
        <div class="btn-row">
          ${filtered.length > 0 ? `<a class="btn btn-primary btn-sm" href="#/question/${filtered[0].id}">從第 1 題開始演練 →</a>` : ''}
        </div>
      </div>

      <div class="q-list">
        ${filtered.slice(0, 60).map((q) => {
          const isPracticed = prog.practicedQuestions.includes(q.id);
          const isReview = prog.reviewQuestions.includes(q.id);
          const subj = getSubject(q.subject);
          return `
            <article class="q-item">
              <div class="q-meta">
                <span class="badge badge-code">${q.id}</span>
                <span class="badge badge-pending">${esc(subj ? subj.name : q.subject)}・${q.year} 年第 ${q.no} 題（${q.points} 分）</span>
                <span class="badge badge-code">${q.chapter}</span>
                ${q.solution_status === 'disputed' ? '<span class="badge badge-disputed">⚠️ 爭議草稿</span>' : '<span class="badge badge-ok">已驗證</span>'}
                ${isPracticed ? '<span class="badge badge-ok">✓ 已練</span>' : ''}
                ${isReview ? '<span class="badge badge-disputed">★ 待複習</span>' : ''}
              </div>
              <h3><a href="#/question/${q.id}" style="color:var(--text);text-decoration:none;">${esc(q.title)}</a></h3>
              <p style="font-size:14px;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(q.question_text)}</p>
              <div class="btn-row">
                <a class="btn btn-sm btn-primary" href="#/question/${q.id}">作答與看詳解</a>
                <a class="btn btn-sm" href="#/chapter/${q.chapter}">複習 ${q.chapter} 教材</a>
              </div>
            </article>`;
        }).join('') || '<div class="card"><p>查無符合條件的題目，請放寬篩選條件。</p></div>'}
      </div>

      ${disclaimerHtml()}
    `;

    bindTimerButtons(root);

    const form = document.getElementById('q-filter-form');
    const applyFilter = () => {
      const fd = new FormData(form);
      const next = new URLSearchParams();
      for (const [k, v] of fd.entries()) {
        if (v && v !== 'ALL') next.set(k, v);
      }
      location.hash = `#/questions${next.toString() ? '?' + next.toString() : ''}`;
    };
    form.querySelectorAll('select').forEach((sel) => sel.addEventListener('change', applyFilter));
    form.addEventListener('submit', (e) => { e.preventDefault(); applyFilter(); });
  }

  // =========================================================================
  // VIEW 5: Single Question & Solution (#/question/:id)
  // =========================================================================
  async function renderQuestion(root, id) {
    setActiveNav('questions');
    const meta = DB.questions.find((q) => q.id === id);
    if (!meta) { root.innerHTML = `<p>找不到題目 ${esc(id)}。<a href="#/questions">回考古題列表</a></p>`; return; }

    root.innerHTML = `<p style="padding:24px 0;color:var(--text-muted);">載入 ${esc(id)} 詳解內容中…</p>`;
    const subjList = await getSubjectQuestions(meta.subject);
    const q = subjList.find((x) => x.id === id) || meta;
    const subj = getSubject(q.subject);
    const ch = getChapter(q.chapter);
    const prog = window.SurveyorStorage.load();
    const isPracticed = prog.practicedQuestions.includes(q.id);
    const isReview = prog.reviewQuestions.includes(q.id);

    // Same year & subject sibling navigation
    const sameExam = subjList.filter((x) => x.year === q.year).sort((a, b) => a.no - b.no);
    const idx = sameExam.findIndex((x) => x.id === q.id);
    const prevQ = idx > 0 ? sameExam[idx - 1] : null;
    const nextQ = idx < sameExam.length - 1 ? sameExam[idx + 1] : null;

    // Matching official MOEX PDF paper link
    const paper = DB.papers.find((p) => p.year === q.year && p.subject === q.subject);

    root.innerHTML = `
      <div class="btn-row" style="margin-bottom:10px;">
        <a class="btn btn-sm" href="#/questions?subject=${q.subject}&year=${q.year}">← 回 ${q.year} 年${esc(subj.name)}</a>
        <span class="badge badge-code">${q.id}</span>
        <span class="badge badge-pending">${q.year} 年第 ${q.no} 題（${q.points} 分）</span>
        ${q.solution_status === 'disputed'
          ? '<span class="badge badge-disputed">⚠️ 爭議草稿（題意或解法存在雙解／待確認）</span>'
          : '<span class="badge badge-ok">雙模型驗證一致</span>'}
        <span style="font-size:14px;color:var(--text-soft);margin-left:auto;">驗證日期：${esc(q.verified_date)}</span>
      </div>

      <h1>${esc(q.title)}</h1>

      ${timerBarHtml()}

      <section class="card" style="margin:16px 0;" aria-label="題目原文">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h2 style="font-size:18px;color:var(--accent);">題目原文</h2>
          ${paper ? `<a href="${esc(paper.url)}" target="_blank" rel="noopener noreferrer" style="font-size:14px;">對照考選部官方原始試卷 PDF ↗</a>` : ''}
        </div>
        <div class="prose" id="q-text-box">${md(q.question_text)}</div>
        <p style="margin-top:12px;font-size:14px;color:var(--text-soft);border-top:1px solid var(--border);padding-top:8px;">
          題目來源：考選部歷屆試題，依政府資料開放授權條款（OGDL）使用（${q.year} 年${esc(subj.name)}第 ${q.no} 題）。
        </p>
      </section>

      <section class="card" style="margin:16px 0;" aria-label="先遮蔽詳解自行擬答">
        <h2 style="font-size:18px;margin-bottom:8px;">先自答（列答題架構與公式草稿）</h2>
        <p style="font-size:14px;color:var(--text-muted);margin-bottom:10px;">申論題最怕只看詳解覺得「我都懂」。建議先花 5–20 分鐘在下方列出答題大綱，再展開詳解核對。</p>
        <textarea class="answer-pad" id="self-answer-pad" placeholder="在此草擬你的答題架構、關鍵公式與配分重點（僅留於本頁暫存，不上傳伺服器）…"></textarea>
        <div class="btn-row" style="margin-top:12px;">
          <button type="button" class="btn ${isPracticed ? 'btn-primary' : ''}" id="btn-mark-practiced">
            ${isPracticed ? '✓ 已標記為「已練」' : '標記為已練'}
          </button>
          <button type="button" class="btn ${isReview ? 'btn-outline-accent' : ''}" id="btn-mark-review">
            ${isReview ? '★ 已加入「待複習」' : '加入待複習清單'}
          </button>
          ${ch ? `<a class="btn btn-sm" href="#/chapter/${ch.code}">相關章節：${ch.code} ${esc(ch.title)}</a>` : ''}
        </div>
      </section>

      <details class="disclosure" id="solution-spoiler">
        <summary>點擊展開完整詳解（核心觀念・解題架構・完整答案・常見錯誤）</summary>
        <div class="disc-body">
          ${q.solution_status === 'disputed' ? `
            <div class="disclaimer-box" style="margin-top:0;">
              <strong>爭議草稿提醒：</strong>本題標示有 <code>⚠️</code> 爭議或題意歧義／數據瑕疵註記，文中並列不同見解或假設說明，正式作答請務必先寫明你的假設並以最新教科書與法規為準。
            </div>
          ` : ''}
          <div class="prose" id="q-sol-box">${md(q.solution_md || '')}</div>
        </div>
      </details>

      <div class="btn-row" style="justify-content:space-between;margin:20px 0;">
        ${prevQ ? `<a class="btn" href="#/question/${prevQ.id}">← 上一題（第 ${prevQ.no} 題）</a>` : '<span></span>'}
        ${nextQ ? `<a class="btn btn-primary" href="#/question/${nextQ.id}">下一題（第 ${nextQ.no} 題）→</a>` : `<a class="btn btn-primary" href="#/questions?subject=${q.subject}">回本科題庫 →</a>`}
      </div>

      ${disclaimerHtml()}
    `;

    math(document.getElementById('q-text-box'));
    math(document.getElementById('q-sol-box'));
    bindTimerButtons(root);

    document.getElementById('btn-mark-practiced').addEventListener('click', () => {
      window.SurveyorStorage.togglePracticed(q.id);
      renderQuestion(root, id);
    });
    document.getElementById('btn-mark-review').addEventListener('click', () => {
      window.SurveyorStorage.toggleReview(q.id);
      renderQuestion(root, id);
    });
  }

  // =========================================================================
  // VIEW 6: Foundation Basics & Interactive Quiz (#/basics)
  // =========================================================================
  function renderBasics(root, params) {
    setActiveNav('basics');
    const prog = window.SurveyorStorage.load();
    const activeUnitId = params.get('unit') || DB.basics[0].id;
    const unit = DB.basics.find((b) => b.id === activeUnitId) || DB.basics[0];
    const savedScore = prog.basicsScores[unit.id];

    root.innerHTML = `
      <h1>基礎補強與自我檢測</h1>
      <p class="section-sub">讀六科前先把最常卡關的統計、坐標幾何、矩陣、投影與遙測基礎補齊。每單元附 3 題即時小測驗，答錯會直接推薦對應教材章節。</p>

      <div class="btn-row" style="margin-bottom:18px;">
        ${DB.basics.map((b) => {
          const sc = prog.basicsScores[b.id];
          return `<a class="btn btn-sm ${b.id === unit.id ? 'btn-primary' : ''}" href="#/basics?unit=${b.id}">
            ${esc(b.title)}${sc ? ` (${sc.score}/${sc.total})` : ''}
          </a>`;
        }).join('')}
      </div>

      <article class="card">
        <div class="q-meta" style="margin-bottom:8px;">
          <span class="badge badge-gold">${esc(unit.target_label)}</span>
          ${savedScore ? `<span class="badge badge-ok">上次測驗：${savedScore.score}/${savedScore.total}（${savedScore.date}）</span>` : ''}
        </div>
        <h2>${esc(unit.title)}</h2>
        <p style="color:var(--text-muted);margin:6px 0 14px;">${esc(unit.summary)}</p>
        <div class="prose" id="basics-prose">${md(unit.content_md)}</div>
      </article>

      <section class="section-block" id="basics-quiz-box">
        <h2>單元小測驗（共 ${unit.quiz.length} 題，即時對答案）</h2>
        ${unit.quiz.map((item, qi) => `
          <div class="card" style="margin-top:14px;" data-quiz-q="${qi}">
            <p style="font-weight:680;margin-bottom:10px;">Q${qi + 1}. ${item.q}</p>
            <div>
              ${item.options.map((opt, oi) => `
                <button type="button" class="quiz-opt" data-qi="${qi}" data-oi="${oi}">
                  <strong>${String.fromCharCode(65 + oi)}.</strong> <span>${esc(opt)}</span>
                </button>`).join('')}
            </div>
            <div class="quiz-feedback" id="qfb-${qi}" style="margin-top:10px;font-size:14.5px;display:none;"></div>
          </div>
        `).join('')}
        <div id="quiz-summary" style="margin-top:16px;"></div>
      </section>
    `;

    math(document.getElementById('basics-prose'));
    math(document.getElementById('basics-quiz-box'));

    const answered = {};
    root.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qi);
        const oi = Number(btn.dataset.oi);
        const item = unit.quiz[qi];
        const card = root.querySelector(`[data-quiz-q="${qi}"]`);
        card.querySelectorAll('.quiz-opt').forEach((b, idx) => {
          b.classList.remove('correct', 'wrong');
          if (idx === item.answer) b.classList.add('correct');
          else if (idx === oi) b.classList.add('wrong');
        });
        const isCorrect = oi === item.answer;
        answered[qi] = isCorrect;
        const fb = document.getElementById(`qfb-${qi}`);
        const recCh = getChapter(item.recommend_chapter);
        fb.style.display = 'block';
        fb.innerHTML = `
          <div style="color:${isCorrect ? 'var(--ok)' : 'var(--warn)'};font-weight:700;margin-bottom:4px;">
            ${isCorrect ? '✓ 答對了！' : '✗ 答錯了，建議複習對應章節：'}
          </div>
          <div>${item.explain}</div>
          ${!isCorrect && recCh ? `<div style="margin-top:6px;"><a class="btn btn-sm" href="#/chapter/${recCh.code}">前往補強：${recCh.code} ${esc(recCh.title)}</a></div>` : ''}
        `;
        math(fb);

        if (Object.keys(answered).length === unit.quiz.length) {
          const score = Object.values(answered).filter(Boolean).length;
          window.SurveyorStorage.setBasicsScore(unit.id, score, unit.quiz.length);
          document.getElementById('quiz-summary').innerHTML = `
            <div class="card" style="border-color:var(--ok);">
              <strong>測驗完成！得分：${score} / ${unit.quiz.length}</strong>（已自動儲存至本機進度）。
            </div>`;
        }
      });
    });
  }

  // =========================================================================
  // VIEW 7: Exam Facts, Dynamic Study Planner & 90-115 Matrix (#/plan)
  // =========================================================================
  function renderPlan(root) {
    setActiveNav('plan');
    const prog = window.SurveyorStorage.load();
    const hrs = prog.planHoursPerWeek || 8;

    // Build dynamic weekly schedule based on total workload (~240 study hours: 33 chapters*2.5h + 454 Qs*0.3h + 24h mock)
    const tasks = [];
    DB.subjects.forEach((s) => {
      tasks.push({ label: `【${s.name}】總覽動畫＋${s.chapters.length} 章教材精讀與思考題`, hours: s.chapters.length * 3, link: `#/subject/${s.code}` });
      tasks.push({ label: `【${s.name}】歷屆考古題精選演練（110–115 年優先）`, hours: 14, link: `#/questions?subject=${s.code}` });
    });
    tasks.push({ label: '基礎補強測驗與弱科待複習題總掃描', hours: 12, link: '#/basics' });
    tasks.push({ label: '全六科 2 小時限時模擬考（近 3 年完整實戰）', hours: 24, link: '#/questions' });

    const totalHours = tasks.reduce((a, b) => a + b.hours, 0);
    const totalWeeks = Math.ceil(totalHours / hrs);

    // Distribute tasks into week buckets
    const weeks = [];
    let curWeek = { num: 1, items: [], used: 0 };
    tasks.forEach((t) => {
      let rem = t.hours;
      while (rem > 0) {
        const cap = hrs - curWeek.used;
        const take = Math.min(rem, cap);
        curWeek.items.push({ label: t.label, hours: take, link: t.link });
        curWeek.used += take;
        rem -= take;
        if (curWeek.used >= hrs) {
          weeks.push(curWeek);
          curWeek = { num: weeks.length + 1, items: [], used: 0 };
        }
      }
    });
    if (curWeek.items.length) weeks.push(curWeek);

    // 90-115 MOEX matrix
    const allYears = Array.from(new Set(DB.papers.map((p) => p.year))).sort((a, b) => b - a);

    root.innerHTML = `
      <h1>考試事實、動態讀書規劃與歷屆試題索引</h1>

      <section class="card" style="margin:16px 0;" aria-label="測量技師考試事實">
        <h2 style="margin-bottom:10px;">測量技師考試事實（考選部標準）</h2>
        <div class="table-scroll">
          <table>
            <tbody>
              <tr><th style="width:160px;">應試科目（六科）</th><td>地理資訊系統、測量平差法、平面測量學、製圖學、大地測量學、航空測量學</td></tr>
              <tr><th>考試題型</th><td><strong>全申論題，無選擇題</strong></td></tr>
              <tr><th>每科考試時間</th><td><strong>2 小時</strong>（120 分鐘）</td></tr>
              <tr><th>及格標準（三條件）</th><td>
                1. 總平均滿 <strong>60 分</strong>；或<br>
                2. 總平均未滿 60 分，但排名在應考人數<strong>前 16% 且總平均達 50 分</strong>；<br>
                3. <strong>任一科零分不予及格</strong>（即使總平均達標亦不及格）。
              </td></tr>
              <tr><th>歷屆試題與解答</th><td>考選部開放資料（OGDL）提供歷屆試題 PDF，<strong>官方不公布申論題答案</strong>；本站收錄 90–115 年 156 份官方試卷連結與 100–115 年 454 題 AI 雙模型驗證詳解（未經人工核對）。</td></tr>
            </tbody>
          </table>
        </div>
        <p style="font-size:14px;color:var(--text-soft);margin-top:8px;">正式應考資格、免試規定與最新命題大綱請以考選部當年度公告為準。</p>
      </section>

      <section class="section-block">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <h2>動態每週讀書規劃產生器</h2>
            <p class="section-sub" style="margin-bottom:0;">總估算學習量 <strong>${totalHours} 小時</strong>，選擇你每週能投入的時數即時重算週次表。</p>
          </div>
          <div class="btn-row">
            ${[4, 6, 8, 12, 16].map((h) => `
              <button type="button" class="btn btn-sm ${hrs === h ? 'btn-primary' : ''}" data-plan-hrs="${h}">${h} 小時/週</button>
            `).join('')}
            <button type="button" class="btn btn-sm" id="btn-print-plan">列印規劃表</button>
          </div>
        </div>

        <div class="card" style="margin:14px 0;display:flex;flex-wrap:wrap;gap:20px;align-items:center;">
          <div><div style="font-size:14px;color:var(--text-soft);">每週投入</div><strong style="font-size:24px;color:var(--accent);">${hrs} 小時</strong></div>
          <div><div style="font-size:14px;color:var(--text-soft);">預計完成總週數</div><strong style="font-size:24px;color:var(--info);">約 ${totalWeeks} 週（${(totalWeeks / 4.3).toFixed(1)} 個月）</strong></div>
          <div><div style="font-size:14px;color:var(--text-soft);">已完成週次</div><strong style="font-size:24px;color:var(--ok);">${prog.planCompletedWeeks.length} / ${weeks.length} 週</strong></div>
        </div>

        <div class="table-scroll">
          <table>
            <thead><tr><th style="width:90px;">週次</th><th>本週主要任務</th><th style="width:95px;">時數</th><th style="width:95px;">完成標記</th></tr></thead>
            <tbody>
              ${weeks.map((w) => {
                const done = prog.planCompletedWeeks.includes(w.num);
                return `
                  <tr>
                    <td><strong>第 ${w.num} 週</strong></td>
                    <td>${w.items.map((it) => `<div><a href="${it.link}">${esc(it.label)}</a> <span style="color:var(--text-soft);font-size:14px;">(${it.hours}h)</span></div>`).join('')}</td>
                    <td style="font-variant-numeric:tabular-nums;">${w.used} 小時</td>
                    <td><button type="button" class="btn btn-sm ${done ? 'btn-primary' : ''}" data-week-toggle="${w.num}">${done ? '✓ 完成' : '未完成'}</button></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="section-block" id="matrix">
        <h2>90–115 年歷屆試題索引矩陣（26 年 × 六科＝156 份）</h2>
        <p class="section-sub">綠色格為本站已收錄詳解年份（100–115 年，共 454 題，點選直接進題庫）；藍色格為 90–99 年考選部官方試卷 PDF 連結（詳解尚未收錄，誠實標示不假裝齊全）。</p>
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>年份</th>
                ${DB.subjects.map((s) => `<th>${esc(s.name)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${allYears.map((y) => `
                <tr>
                  <td><strong>${y} 年</strong></td>
                  ${DB.subjects.map((s) => {
                    const qCnt = DB.questions.filter((q) => q.year === y && q.subject === s.code).length;
                    const paper = DB.papers.find((p) => p.year === y && p.subject === s.code);
                    if (qCnt > 0) {
                      return `<td><a class="matrix-cell matrix-solved" href="#/questions?subject=${s.code}&year=${y}">${qCnt} 題</a></td>`;
                    }
                    if (paper) {
                      return `<td><a class="matrix-cell matrix-pdf" href="${esc(paper.url)}" target="_blank" rel="noopener noreferrer">PDF ↗</a></td>`;
                    }
                    return `<td style="color:var(--text-soft);">—</td>`;
                  }).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;

    root.querySelectorAll('[data-plan-hrs]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SurveyorStorage.setPlanHours(btn.dataset.planHrs);
        renderPlan(root);
      });
    });
    root.querySelectorAll('[data-week-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SurveyorStorage.togglePlanWeek(Number(btn.dataset.weekToggle));
        renderPlan(root);
      });
    });
    document.getElementById('btn-print-plan').addEventListener('click', () => window.print());
  }

  // =========================================================================
  // VIEW 8: Progress Dashboard (#/progress)
  // =========================================================================
  function renderProgress(root) {
    setActiveNav('progress');
    const prog = window.SurveyorStorage.load();
    const reviewItems = prog.reviewQuestions.map((id) => DB.questions.find((q) => q.id === id)).filter(Boolean);

    // Identify weakest subject by combined chapter + question progress
    const subjStats = DB.subjects.map((s) => {
      const chDone = s.chapters.filter((c) => prog.readChapters.includes(c)).length;
      const subjQs = DB.questions.filter((q) => q.subject === s.code);
      const qDone = subjQs.filter((q) => prog.practicedQuestions.includes(q.id)).length;
      const score = (chDone / s.chapters.length) * 0.5 + (qDone / Math.max(1, subjQs.length)) * 0.5;
      return { s, chDone, chTotal: s.chapters.length, qDone, qTotal: subjQs.length, score };
    });
    const weakest = subjStats.slice().sort((a, b) => a.score - b.score)[0];

    root.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
        <h1>我的學習進度總覽</h1>
        <button type="button" class="btn btn-primary" id="btn-open-backup">匯出 / 匯入進度 JSON</button>
      </div>
      <p class="section-sub">進度儲存於本機瀏覽器 <code>localStorage</code>（鍵名 <code>surveyor-progress-v1</code>），清除瀏覽器資料將會遺失，建議定期匯出 <code>surveyor-progress.json</code> 備份。</p>

      <div class="flow-steps">
        <div class="flow-step"><div class="step-num">教材章節</div><h3>${prog.readChapters.length} / ${DB.chapters.length} 章</h3><p>完成率 ${Math.round((prog.readChapters.length / DB.chapters.length) * 100)}%</p></div>
        <div class="flow-step"><div class="step-num">歷屆考古題</div><h3>${prog.practicedQuestions.length} / ${DB.questions.length} 題</h3><p>待複習 ${prog.reviewQuestions.length} 題</p></div>
        <div class="flow-step"><div class="step-num">思考題</div><h3>${prog.doneThinking.length} / 99 題</h3><p>申論架構組織訓練</p></div>
        <div class="flow-step"><div class="step-num">建議優先補強</div><h3>${esc(weakest.s.name)}</h3><p><a href="#/subject/${weakest.s.code}">前往該科 →</a></p></div>
      </div>

      <section class="section-block">
        <h2>各科進度明細</h2>
        <div class="six-grid" style="margin-top:14px;">
          ${subjStats.map(({ s, chDone, chTotal, qDone, qTotal }) => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${esc(s.name)}</strong><span class="badge badge-code">${s.code}</span>
              </div>
              <p style="font-size:14px;color:var(--text-muted);margin:8px 0 4px;">教材已讀：${chDone} / ${chTotal} 章</p>
              <div class="progress-bar"><span style="width:${Math.round((chDone / chTotal) * 100)}%;background:${s.color}"></span></div>
              <p style="font-size:14px;color:var(--text-muted);margin:10px 0 4px;">考古題已練：${qDone} / ${qTotal} 題</p>
              <div class="progress-bar"><span style="width:${Math.round((qDone / Math.max(1, qTotal)) * 100)}%;background:var(--ok)"></span></div>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="section-block">
        <h2>待複習題目清單（${reviewItems.length} 題）</h2>
        <div class="q-list" style="margin-top:12px;">
          ${reviewItems.map((q) => `
            <div class="q-item">
              <div class="q-meta">
                <span class="badge badge-code">${q.id}</span>
                <span class="badge badge-disputed">★ 待複習</span>
                <span class="badge badge-code">${q.chapter}</span>
              </div>
              <a href="#/question/${q.id}" style="color:var(--text);font-weight:650;text-decoration:none;">${esc(q.title)}</a>
            </div>
          `).join('') || '<div class="card"><p style="color:var(--text-muted);">目前沒有待複習題目。練習考古題時可點擊「加入待複習清單」。</p></div>'}
        </div>
      </section>
    `;

    document.getElementById('btn-open-backup').addEventListener('click', openBackupDialog);
  }

  // =========================================================================
  // Backup Dialog & Router
  // =========================================================================
  function openBackupDialog() {
    const dlg = document.getElementById('backup-dialog');
    const st = document.getElementById('backup-status');
    if (st) st.textContent = '';
    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  }

  async function route() {
    if (activeCleanup) {
      try { activeCleanup(); } catch {}
      activeCleanup = null;
    }
    const root = document.getElementById('app');
    const rawHash = (location.hash || '#/').slice(1);
    const [pathPart, queryPart] = rawHash.split('?');
    const path = pathPart || '/';
    const params = new URLSearchParams(queryPart || '');

    if (path === '/' || path === '') {
      renderHome(root);
    } else if (path.startsWith('/subject/')) {
      renderSubject(root, decodeURIComponent(path.slice('/subject/'.length)));
    } else if (path.startsWith('/chapter/')) {
      renderChapter(root, decodeURIComponent(path.slice('/chapter/'.length)));
    } else if (path === '/questions') {
      renderQuestions(root, params);
    } else if (path.startsWith('/question/')) {
      await renderQuestion(root, decodeURIComponent(path.slice('/question/'.length)));
    } else if (path === '/basics') {
      renderBasics(root, params);
    } else if (path === '/plan') {
      renderPlan(root);
    } else if (path === '/progress') {
      renderProgress(root);
    } else {
      renderHome(root);
    }

    renderSidebarSubjects();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function setupGlobalEvents() {
    window.addEventListener('hashchange', route);

    // Offline status banner
    const banner = document.getElementById('offline-banner');
    const updateOnline = () => banner && banner.classList.toggle('show', !navigator.onLine);
    window.addEventListener('online', updateOnline);
    window.addEventListener('offline', updateOnline);
    updateOnline();

    // Backup dialog controls
    document.getElementById('sidebar-backup-btn')?.addEventListener('click', openBackupDialog);
    document.getElementById('mobile-progress-btn')?.addEventListener('click', openBackupDialog);

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      window.SurveyorStorage.exportJson();
      const st = document.getElementById('backup-status');
      if (st) { st.style.color = 'var(--ok)'; st.textContent = '已下載 surveyor-progress.json！'; }
    });

    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const st = document.getElementById('backup-status');
        try {
          window.SurveyorStorage.importJson(String(reader.result));
          if (st) { st.style.color = 'var(--ok)'; st.textContent = '進度匯入成功！畫面已同步更新。'; }
          route();
        } catch (err) {
          if (st) { st.style.color = 'var(--danger)'; st.textContent = err.message; }
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      if (confirm('確定要清空本機所有已讀章節、已練題目與規劃勾選嗎？建議先匯出 JSON 備份。')) {
        window.SurveyorStorage.resetAll();
        const st = document.getElementById('backup-status');
        if (st) { st.style.color = 'var(--warn)'; st.textContent = '已重設本機進度。'; }
        route();
      }
    });

    // Light dismiss backdrop click + 48x48 X button for native <dialog>
    document.querySelectorAll('dialog.modal-dialog').forEach((dlg) => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
      dlg.querySelectorAll('[data-close-dialog]').forEach((btn) => {
        btn.addEventListener('click', () => dlg.close());
      });
    });

    // Register Service Worker for offline PWA
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW register:', err));
    }
  }

  async function init() {
    try {
      const [subjects, chapters, animations, basics, questions, papers] = await Promise.all([
        loadJson('./data/subjects.json'),
        loadJson('./data/chapters.json'),
        loadJson('./data/animations.json'),
        loadJson('./data/basics.json'),
        loadJson('./data/questions.json'),
        loadJson('./data/papers.json')
      ]);
      DB.subjects = subjects;
      DB.chapters = chapters;
      DB.animations = animations;
      DB.basics = basics;
      DB.questions = questions;
      DB.papers = papers;

      setupGlobalEvents();
      await route();
    } catch (err) {
      const root = document.getElementById('app');
      if (root) {
        root.innerHTML = `<div class="card"><h2>資料載入失敗</h2><p>${esc(err.message)}</p><p style="color:var(--text-muted);margin-top:8px;">若於本機直接雙擊開啟 HTML，瀏覽器會阻擋 <code>fetch()</code> 讀取 JSON；請改用本機靜態伺服器（如 <code>python -m http.server 8080</code>）或部署至 GitHub Pages 預覽。</p></div>`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
