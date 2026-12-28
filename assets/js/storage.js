// Progress storage using localStorage key "surveyor-progress-v1"
(function (global) {
  const KEY = 'surveyor-progress-v1';

  function defaultState() {
    return {
      version: 1,
      updatedAt: new Date().toISOString(),
      readChapters: [],        // ['PLN-01', ...]
      practicedQuestions: [],  // ['PLN-115-01', ...]
      reviewQuestions: [],     // ['PLN-112-03', ...]
      doneThinking: [],        // ['PLN-01-T1', ...]
      basicsScores: {},        // { 'B01': { score: 3, total: 3 } }
      planHoursPerWeek: 8,
      planCompletedWeeks: []   // [1, 2, ...]
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, { version: 1 });
    } catch {
      return defaultState();
    }
  }

  function save(state) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
    return state;
  }

  function toggleInArray(field, id) {
    const st = load();
    const set = new Set(st[field] || []);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    st[field] = Array.from(set);
    return save(st);
  }

  function exportJson() {
    const data = JSON.stringify(load(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'surveyor-progress.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function importJson(text) {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.readChapters)) {
      throw new Error('JSON 格式不符，請確認為 surveyor-progress.json 匯出檔。');
    }
    const merged = Object.assign(defaultState(), parsed, { version: 1 });
    return save(merged);
  }

  function resetAll() {
    const st = defaultState();
    return save(st);
  }

  global.SurveyorStorage = {
    KEY,
    load,
    save,
    toggleChapter: (code) => toggleInArray('readChapters', code),
    togglePracticed: (id) => toggleInArray('practicedQuestions', id),
    toggleReview: (id) => toggleInArray('reviewQuestions', id),
    toggleThinking: (id) => toggleInArray('doneThinking', id),
    togglePlanWeek: (wk) => toggleInArray('planCompletedWeeks', wk),
    setPlanHours: (hrs) => {
      const st = load();
      st.planHoursPerWeek = Number(hrs) || 8;
      return save(st);
    },
    setBasicsScore: (unitId, score, total) => {
      const st = load();
      st.basicsScores[unitId] = { score, total, date: new Date().toISOString().slice(0, 10) };
      return save(st);
    },
    exportJson,
    importJson,
    resetAll
  };
})(window);
