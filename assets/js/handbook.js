/* ==========================================================================
   HERMENEUTICA: Client-Side Interactive Controller (assets/js/handbook.js)
   - Instant Bilingual Engine (EN ⇄ zh-TW) with localStorage persistence
   - Triple-Layer SBL Footnote Glass Popover & Searchable Bento Apparatus
   - Sticky Left Sidebar Scroll-Spy across Sections 01–06
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'hermeneutica_lang';
  let lastClickedPill = null;

  function getActiveLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return (saved === 'zh' || saved === 'en') ? saved : 'en';
  }

  function applyLanguage(lang) {
    document.body.setAttribute('data-active-lang', lang);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-Hant' : 'en');
    localStorage.setItem(STORAGE_KEY, lang);
    document.dispatchEvent(new CustomEvent('hermeneutica:langchange', { detail: { lang: lang } }));

    const toggleLabel = document.getElementById('lang-toggle-label');
    if (toggleLabel) {
      toggleLabel.textContent = lang === 'en' ? '繁體中文 · ZH' : 'English · EN';
    }

    const searchInput = document.getElementById('fn-search-input');
    if (searchInput) {
      searchInput.placeholder = lang === 'en'
        ? 'Filter 50+ SBL footnotes by scholar, work, or topic...'
        : '搜尋此章 50+ 則學術腳註（學者、書名或關鍵字）...';
    }
  }

  function initLanguageToggle() {
    applyLanguage(getActiveLang());
    const btn = document.getElementById('lang-toggle-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        const next = getActiveLang() === 'en' ? 'zh' : 'en';
        applyLanguage(next);
      });
    }
  }

  function initFootnotePopovers() {
    let popover = document.getElementById('fn-glass-popover');
    if (!popover) {
      popover = document.createElement('div');
      popover.id = 'fn-glass-popover';
      popover.innerHTML =
        '<div class="popover-header"><span id="popover-fn-num">FOOTNOTE</span><span>SBL / TURABIAN</span></div>' +
        '<div id="popover-fn-body"></div>';
      document.body.appendChild(popover);
    }

    const numEl = document.getElementById('popover-fn-num');
    const bodyEl = document.getElementById('popover-fn-body');
    let hideTimeout = null;

    function showPopoverForPill(pill) {
      clearTimeout(hideTimeout);
      const fnNum = pill.getAttribute('data-fn');
      if (!fnNum) return;
      const fnItem = document.getElementById('fn-' + fnNum);
      if (!fnItem) return;

      const lang = getActiveLang();
      const langSpan = fnItem.querySelector('[data-lang="' + lang + '"]') || fnItem.querySelector('.fn-text');
      if (!langSpan) return;

      const padded = String(fnNum).padStart(2, '0');
      numEl.textContent = (lang === 'en' ? 'NOTE ' : '學術腳註 ') + padded;
      bodyEl.innerHTML = langSpan.innerHTML;

      popover.classList.add('visible');

      const rect = pill.getBoundingClientRect();
      const popWidth = Math.min(410, window.innerWidth - 24);
      let left = rect.left + (rect.width / 2) - (popWidth / 2);
      left = Math.max(12, Math.min(left, window.innerWidth - popWidth - 12));

      let top = rect.bottom + 10;
      if (top + 160 > window.innerHeight) {
        top = Math.max(12, rect.top - 150);
      }

      popover.style.left = left + 'px';
      popover.style.top = top + 'px';
    }

    function scheduleHide() {
      hideTimeout = setTimeout(function () {
        popover.classList.remove('visible');
      }, 180);
    }

    document.querySelectorAll('.fn-pill').forEach(function (pill) {
      pill.addEventListener('mouseenter', function () {
        showPopoverForPill(pill);
      });
      pill.addEventListener('mouseleave', scheduleHide);
      pill.addEventListener('focus', function () {
        showPopoverForPill(pill);
      });
      pill.addEventListener('blur', scheduleHide);
      pill.addEventListener('click', function () {
        lastClickedPill = pill;
      });
    });

    popover.addEventListener('mouseenter', function () {
      clearTimeout(hideTimeout);
    });
    popover.addEventListener('mouseleave', scheduleHide);

    document.querySelectorAll('.fn-back-link').forEach(function (backLink) {
      backLink.addEventListener('click', function (e) {
        const fnNum = backLink.getAttribute('data-fn-back');
        if (lastClickedPill && lastClickedPill.getAttribute('data-fn') === fnNum) {
          e.preventDefault();
          lastClickedPill.scrollIntoView({ behavior: 'smooth', block: 'center' });
          lastClickedPill.focus();
          return;
        }
        const activeContainer = document.querySelector('[data-lang="' + getActiveLang() + '"] .fn-pill[data-fn="' + fnNum + '"]')
          || document.querySelector('.fn-pill[data-fn="' + fnNum + '"]');
        if (activeContainer) {
          e.preventDefault();
          activeContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  function initFootnoteSearch() {
    const input = document.getElementById('fn-search-input');
    const countBadge = document.getElementById('fn-visible-count');
    if (!input) return;

    const items = Array.from(document.querySelectorAll('.footnote-card-item'));
    const total = items.length;

    input.addEventListener('input', function () {
      const q = input.value.trim().toLowerCase();
      let shown = 0;
      items.forEach(function (li) {
        const text = li.textContent.toLowerCase();
        const match = !q || text.indexOf(q) !== -1;
        li.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      if (countBadge) {
        countBadge.textContent = shown + ' / ' + total;
      }
    });
  }

  function initScrollSpy() {
    const sections = Array.from(document.querySelectorAll('.bento-section-card[id]'));
    const navLinks = Array.from(document.querySelectorAll('.sidebar-nav-link[data-sec-target]'));
    if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(function (link) {
            if (link.getAttribute('data-sec-target') === id) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initLanguageToggle();
    initFootnotePopovers();
    initFootnoteSearch();

  /* ========================================================================
     v2.0 EXTENSIONS: Glossary Glass Popovers, Chapter-Tree Drawer, Dictionary
     ======================================================================== */
  function getBasePrefix() {
    const p = window.location.pathname || '';
    return /\/part[1-5]\//.test(p) ? '../' : '';
  }

  function initGlossaryPopovers() {
    const terms = document.querySelectorAll('.gloss-term[data-term]');
    if (!terms.length || !window.HERMENEUTICA_GLOSSARY) return;

    const map = {};
    window.HERMENEUTICA_GLOSSARY.forEach(function (g) { map[g.id] = g; });

    let pop = document.getElementById('gloss-glass-popover');
    if (!pop) {
      pop = document.createElement('div');
      pop.id = 'gloss-glass-popover';
      pop.innerHTML =
        '<div class="gloss-pop-head"><span id="gp-cat">GLOSSARY</span><span>HERMENEUTICA</span></div>' +
        '<div class="gloss-pop-title" id="gp-title"></div>' +
        '<div class="gloss-pop-body" id="gp-body"></div>' +
        '<a class="gloss-pop-link" id="gp-link" href="#">Open in Dictionary →</a>';
      document.body.appendChild(pop);
    }

    let hideTimer = null;

    function show(el) {
      clearTimeout(hideTimer);
      const id = el.getAttribute('data-term');
      const entry = map[id];
      if (!entry) return;
      const isZh = getActiveLang() === 'zh';
      document.getElementById('gp-cat').textContent = entry.category.replace('_', ' ').toUpperCase();
      document.getElementById('gp-title').textContent = isZh ? entry.zhTitle : entry.enTitle;
      document.getElementById('gp-body').textContent = isZh ? entry.zhShort : entry.enShort;
      const link = document.getElementById('gp-link');
      link.href = getBasePrefix() + 'dictionary.html#term-' + entry.id;
      link.textContent = isZh ? '在詞典中閱讀完整條目 →' : 'Read full entry in Dictionary →';

      const rect = el.getBoundingClientRect();
      const popW = Math.min(360, window.innerWidth * 0.9);
      let left = rect.left + (rect.width / 2) - (popW / 2);
      left = Math.max(12, Math.min(left, window.innerWidth - popW - 12));
      let top = rect.bottom + 10;
      if (top + 190 > window.innerHeight) {
        top = Math.max(12, rect.top - 185);
      }
      pop.style.left = left + 'px';
      pop.style.top = top + 'px';
      pop.classList.add('visible');
    }

    function scheduleHide() {
      hideTimer = setTimeout(function () { pop.classList.remove('visible'); }, 220);
    }

    pop.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
    pop.addEventListener('mouseleave', scheduleHide);

    terms.forEach(function (el) {
      el.setAttribute('tabindex', '0');
      el.addEventListener('mouseenter', function () { show(el); });
      el.addEventListener('mouseleave', scheduleHide);
      el.addEventListener('click', function (e) { e.preventDefault(); show(el); });
    });
  }

  function initChapterDrawer() {
    const rightActions = document.querySelector('.nav-right-actions');
    if (!rightActions) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'drawer-pill-btn';
    btn.id = 'chapter-drawer-open';
    btn.innerHTML = '<span data-lang="en">☰ Index</span><span data-lang="zh">☰ 全書目錄</span>';
    rightActions.insertBefore(btn, rightActions.firstChild);

    const prefix = getBasePrefix();
    const tree = [
      {
        partEn: 'OVERVIEW & REFERENCE', partZh: '總論與工具書',
        items: [
          ['01', 'index.html', 'Foundations of Biblical Hermeneutics', '聖經詮釋學導論與總體架構'],
          ['34', 'dictionary.html', 'Dictionary of Biblical & Digital Hermeneutics', '聖經與數位詮釋學詞典']
        ]
      },
      {
        partEn: 'PART I · HISTORICAL DEVELOPMENT (7 EPOCHS)', partZh: '第一部 · 聖經詮釋史學（七大時期）',
        items: [
          ['02', 'part1/index.html', 'Part I Intro: Historiography', '第一部導論：詮釋史學總覽'],
          ['03', 'part1/epoch-1-inner-biblical-second-temple.html', 'Epoch 1 · Second Temple & LXX/Targum', '時期一 · 聖經內部與第二聖殿'],
          ['04', 'part1/epoch-2-patristic-alexandria-antioch.html', 'Epoch 2 · Patristic: Alexandria & Antioch', '時期二 · 教父時期'],
          ['05', 'part1/epoch-3-medieval-quadriga-rabbinic.html', 'Epoch 3 · Medieval Quadriga & PaRDeS', '時期三 · 中世紀四重與拉比'],
          ['06', 'part1/epoch-4-reformation-grammatico-historical.html', 'Epoch 4 · Reformation & Confessional Era', '時期四 · 宗教改革時期'],
          ['07', 'part1/epoch-5-enlightenment-philosophical.html', 'Epoch 5 · Enlightenment & Philosophical', '時期五 · 啟蒙與哲學詮釋學'],
          ['08', 'part1/epoch-6-linguistic-discourse-canonical.html', 'Epoch 6 · Linguistic, Discourse & Canonical', '時期六 · 現代語言與正典轉向'],
          ['09', 'part1/epoch-7-contemporary-integrated-exegesis.html', 'Epoch 7 · Contemporary Integrated Exegesis', '時期七 · 當代整合釋經']
        ]
      },
      {
        partEn: 'PART II · SIX-PILLAR EXEGETICAL METHOD', partZh: '第二部 · 六大釋經方法論支柱',
        items: [
          ['10', 'part2/index.html', 'Part II Intro: Hierarchy of Evidence', '第二部導論：證據階層與架構'],
          ['11', 'part2/pillar-1-macro-literary-discourse.html', 'Pillar 1 · Macro-Literary Architecture', '支柱一 · 宏觀文學結構'],
          ['12', 'part2/pillar-2-syntax-verbal-aspect.html', 'Pillar 2 · Syntax & Verbal Aspect', '支柱二 · 原文句法與動詞體貌'],
          ['13', 'part2/pillar-3-intertextuality-vorlage.html', 'Pillar 3 · Intertextuality & Vorlage', '支柱三 · 經文互涉與底本'],
          ['14', 'part2/pillar-4-historical-comparative-horizons.html', 'Pillar 4 · Historical & Comparative Horizons', '支柱四 · 歷史與比較視域'],
          ['15', 'part2/pillar-5-exegetical-fallacies-verification.html', 'Pillar 5 · Carson Fallacies & Audit', '支柱五 · 釋經謬誤與驗證'],
          ['16', 'part2/pillar-6-pericopal-theology-synthesis.html', 'Pillar 6 · Pericopal Theology & Synthesis', '支柱六 · 段落神學與命題']
        ]
      },
      {
        partEn: 'PART III · CANONICAL GENRE PROTOCOLS', partZh: '第三部 · 正典文體詮釋準則',
        items: [
          ['17', 'part3/index.html', 'Part III Intro: Genre Competence', '第三部導論：文體詮釋總覽'],
          ['18', 'part3/torah-law-and-narrative.html', 'Genre 1 · Torah Law & Narrative', '文體一 · 聖約律法與敘事'],
          ['19', 'part3/poetry-wisdom-and-prophecy.html', 'Genre 2 · Poetry, Wisdom & Prophecy', '文體二 · 詩歌、智慧與先知'],
          ['20', 'part3/epistles-rhetoric-and-apocalyptic.html', 'Genre 3 · Epistles, Rhetoric & Apocalyptic', '文體三 · 書信修辭與啟示']
        ]
      },
      {
        partEn: 'PART IV · DIGITAL HUMANITIES', partZh: '第四部 · 數位人文導論',
        items: [
          ['21', 'part4/index.html', 'Part IV Intro: Digital & AI Hermeneutics', '第四部導論：數位與 AI 聖經人文'],
          ['22', 'part4/ch1-ai-foundations-vectors.html', 'IV.1 · AI Foundations, LLMs & Vectors', 'IV.1 · AI 基礎、大型語言模型與向量'],
          ['23', 'part4/ch2-agents-tools-react.html', 'IV.2 · Agents, Tools & the ReAct Loop', 'IV.2 · 代理、工具呼叫與 ReAct 循環'],
          ['24', 'part4/ch3-agent-skills-methodology.html', 'IV.3 · Encoding Method as Agent Skills', 'IV.3 · 將釋經方法論編碼為代理技能'],
          ['25', 'part4/ch4-digital-corpora-knowledge-graphs.html', 'IV.4 · Digital Corpora & Knowledge Graphs', 'IV.4 · 數位原典標註與知識圖譜'],
          ['26', 'part4/ch5-computational-text-analysis.html', 'IV.5 · Computational Text Analysis', 'IV.5 · 計算文本分析（KWIC/搭配/對勘）'],
          ['27', 'part4/ch6-multi-agent-peer-review.html', 'IV.6 · Multi-Agent Research & Peer Review', 'IV.6 · 多代理協作研究與同儕審查']
        ]
      },
      {
        partEn: 'PART V · DIGITAL HERMENEUTICS', partZh: '第五部 · 數位詮釋學',
        items: [
          ['28', 'part5/index.html', 'Part V Intro: Digital Hermeneutics', '第五部導論：數位詮釋學總覽'],
          ['29', 'part5/ch1-epistemic-crisis-adoption.html', 'V.1 · Epistemic Crisis & 5 Adoption Stages', 'V.1 · 認識論危機與 AI 採用五階'],
          ['30', 'part5/ch2-two-hands-llm-wiki.html', 'V.2 · Two Hands & 6-Tier LLM Wiki (L0–L5)', 'V.2 · 雙手一心與六層 LLM 維基'],
          ['31', 'part5/ch3-disciplinary-council-carson-gate.html', 'V.3 · 12+1 Council & Carson Integrity Gate', 'V.3 · 12+1 學科議會與卡森閘門'],
          ['32', 'part5/ch4-evidentiary-engine-swarm.html', 'V.4 · Evidentiary Engine & Swarm Matrix', 'V.4 · 原典證據引擎與十角蜂群'],
          ['33', 'part5/ch5-floor-scoring-downstream-scaling.html', 'V.5 · Floor Scoring, Downstream & Scaling', 'V.5 · 硬底線評分、下游應用與全正典']
        ]
      }
    ];

    const overlay = document.createElement('div');
    overlay.id = 'chapter-drawer-overlay';
    const drawer = document.createElement('aside');
    drawer.id = 'chapter-drawer';
    drawer.setAttribute('aria-label', 'Full Compendium Chapter Tree');

    let bodyHtml = '';
    tree.forEach(function (grp) {
      bodyHtml += '<div class="drawer-part-label"><span data-lang="en">' + grp.partEn + '</span><span data-lang="zh">' + grp.partZh + '</span></div>';
      grp.items.forEach(function (it) {
        bodyHtml += '<a class="drawer-link" href="' + prefix + it[1] + '"><span class="drawer-num">' + it[0] + '</span><span><span data-lang="en">' + it[2] + '</span><span data-lang="zh">' + it[3] + '</span></span></a>';
      });
    });

    drawer.innerHTML =
      '<div class="drawer-header"><div class="drawer-title"><span data-lang="en">Hermeneutica · 34-Chapter Index</span><span data-lang="zh">Hermeneutica · 全典 34 章目錄</span></div><button type="button" class="drawer-close-btn" id="chapter-drawer-close" aria-label="Close">×</button></div>' +
      '<div class="drawer-scroll">' + bodyHtml + '</div>';

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    function openDrawer() { overlay.classList.add('open'); drawer.classList.add('open'); }
    function closeDrawer() { overlay.classList.remove('open'); drawer.classList.remove('open'); }

    btn.addEventListener('click', openDrawer);
    overlay.addEventListener('click', closeDrawer);
    document.getElementById('chapter-drawer-close').addEventListener('click', closeDrawer);
  }

  function initDictionaryPage() {
    const grid = document.getElementById('dict-grid-root');
    if (!grid || !window.HERMENEUTICA_GLOSSARY) return;

    const searchEl = document.getElementById('dict-search-input');
    const countEl = document.getElementById('dict-count-badge');
    const catBtns = document.querySelectorAll('[data-dict-cat]');
    let activeCat = 'all';

    function render() {
      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const isZh = getActiveLang() === 'zh';
      const filtered = window.HERMENEUTICA_GLOSSARY.filter(function (g) {
        const catOk = activeCat === 'all' || g.category === activeCat;
        const text = (g.enTitle + ' ' + g.zhTitle + ' ' + g.enShort + ' ' + g.zhShort + ' ' + g.enFull + ' ' + g.zhFull).toLowerCase();
        return catOk && (!q || text.indexOf(q) !== -1);
      });

      if (countEl) {
        countEl.textContent = filtered.length + ' / ' + window.HERMENEUTICA_GLOSSARY.length;
      }

      grid.innerHTML = filtered.map(function (g) {
        return '<article class="dict-card" id="term-' + g.id + '">' +
          '<div class="dict-card-top"><span class="lab-pill-badge badge-emerald">' + g.category.replace('_', ' ').toUpperCase() + '</span><span class="lab-pill-badge">' + g.exampleRef + '</span></div>' +
          '<h3 class="dict-card-title">' + (isZh ? g.zhTitle + ' · ' + g.enTitle : g.enTitle + ' · ' + g.zhTitle) + '</h3>' +
          '<p class="dict-card-short">' + (isZh ? g.zhShort : g.enShort) + '</p>' +
          '<p class="dict-card-full">' + (isZh ? g.zhFull : g.enFull) + '</p>' +
          '<div class="dict-card-foot"><span>ID: ' + g.id + '</span><a href="' + g.relatedHref + '">' + (isZh ? '前往相關專章 →' : 'Read Chapter →') + '</a></div>' +
          '</article>';
      }).join('');
    }

    if (searchEl) searchEl.addEventListener('input', render);
    catBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = b.getAttribute('data-dict-cat');
        catBtns.forEach(function (x) { x.classList.toggle('active', x === b); });
        render();
      });
    });

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

    initScrollSpy();
    initGlossaryPopovers();
    initChapterDrawer();
    initDictionaryPage();
  });
})();
