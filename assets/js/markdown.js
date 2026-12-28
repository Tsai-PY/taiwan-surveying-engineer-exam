// Lightweight, offline Markdown renderer preserving LaTeX ($...$ / $$...$$) for KaTeX
(function (global) {
  function escHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function renderInline(text) {
    // Protect inline math $...$ from markdown emphasis parsing
    const mathTokens = [];
    let s = text.replace(/\$\$([\s\S]+?)\$\$|\$([^\n$]+?)\$/g, (m) => {
      const idx = mathTokens.length;
      mathTokens.push(m);
      return `@@MATH${idx}@@`;
    });

    // Protect inline code
    const codeTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escHtml(c)}</code>`);
      return `@@CODE${idx}@@`;
    });

    s = escHtml(s);
    // Bold & italic
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Links (open external in new tab)
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1 ↗</a>');

    s = s.replace(/@@CODE(\d+)@@/g, (_, i) => codeTokens[Number(i)]);
    s = s.replace(/@@MATH(\d+)@@/g, (_, i) => mathTokens[Number(i)]);
    return s;
  }

  function renderMarkdown(md) {
    if (!md) return '';
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      if (/^```/.test(line)) {
        const lang = line.slice(3).trim();
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) {
          buf.push(lines[i]);
          i++;
        }
        i++;
        out.push(`<pre tabindex="0" role="region" aria-label="程式碼或算式區塊"><code class="lang-${escHtml(lang)}">${escHtml(buf.join('\n'))}</code></pre>`);
        continue;
      }

      // Display math block $$ ... $$
      if (/^\$\$/.test(line.trim())) {
        if (line.trim().endsWith('$$') && line.trim().length > 4) {
          out.push(`<div class="math-block">${line.trim()}</div>`);
          i++;
          continue;
        }
        const buf = [line];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          buf.push(lines[i]);
          i++;
        }
        if (i < lines.length) { buf.push(lines[i]); i++; }
        out.push(`<div class="math-block">${buf.join('\n')}</div>`);
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(line.trim())) {
        out.push('<hr style="border:0;border-top:1px solid var(--border);margin:18px 0;">');
        i++;
        continue;
      }

      // Headings
      const hm = line.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = Math.min(4, Math.max(2, hm[1].length));
        out.push(`<h${lvl}>${renderInline(hm[2].trim())}</h${lvl}>`);
        i++;
        continue;
      }

      // GFM Table
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
        const splitRow = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
          rows.push(splitRow(lines[i]));
          i++;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        out.push(`<div class="table-scroll"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const buf = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          buf.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        out.push(`<blockquote>${buf.map((b) => `<p>${renderInline(b)}</p>`).join('')}</blockquote>`);
        continue;
      }

      // Unordered list
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*[-*+]\s+/, ''));
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${renderInline(it)}</li>`).join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${renderInline(it)}</li>`).join('')}</ol>`);
        continue;
      }

      // Blank line
      if (line.trim() === '') {
        i++;
        continue;
      }

      // Paragraph
      const pbuf = [line];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !/^(#{1,4}\s|```|\$\$|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|---+$)/.test(lines[i]) &&
        !(lines[i].includes('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1]))
      ) {
        pbuf.push(lines[i]);
        i++;
      }
      out.push(`<p>${renderInline(pbuf.join('<br>'))}</p>`);
    }

    return out.join('\n');
  }

  function renderMath(el) {
    if (typeof global.renderMathInElement === 'function' && el) {
      try {
        global.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false },
            { left: '\\(', right: '\\)', display: false },
            { left: '\\[', right: '\\]', display: true }
          ],
          throwOnError: false
        });
      } catch (e) {
        console.warn('KaTeX render warning:', e);
      }
    }
  }

  global.SurveyorMarkdown = { render: renderMarkdown, renderMath, escHtml };
})(window);
