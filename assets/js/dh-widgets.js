/* ==========================================================================
   HERMENEUTICA: Interactive Digital Humanities & DHF Walkthrough Labs
   (assets/js/dh-widgets.js)
   1. Vector vs. Keyword & KWIC Explorer (Part IV Ch 1 & Ch 5)
   2. Step-Through ReAct Agent Inspector (Part IV Ch 2)
   3. Composable Skill-Loading Visualizer (Part IV Ch 3)
   4. 5-Stage AI Adoption Explorer & Deterministic Floor-Score Simulator (Part V)
   ========================================================================== */

(function () {
  'use strict';

  function lang() {
    return document.body.getAttribute('data-active-lang') === 'zh' ? 'zh' : 'en';
  }

  function t(en, zh) {
    return lang() === 'zh' ? zh : en;
  }

  /* ========================================================================
     WIDGET 1: Keyword vs. Semantic Vector Search & KWIC Mini-Demo
     ======================================================================== */
  function initVectorKwicLab() {
    const root = document.getElementById('lab-vector-kwic');
    if (!root) return;

    const queries = {
      shepherd: {
        enLabel: 'Query: "sheep without a shepherd" (Matt 9:36)',
        zhLabel: '查詢：「羊沒有牧人」（太 9:36）',
        keywordQuery: 'πρόβατα + ποιμένα (Exact Greek Lemma)',
        keywordHits: [
          { ref: 'Matt 9:36', text: 'ὡσεὶ <span class="kwic-match">πρόβατα</span> μὴ ἔχοντα <span class="kwic-match">ποιμένα</span>', score: '100% Exact', noteEn: 'Direct lexical match in Matthew.', noteZh: '馬太福音直接詞形吻合。' },
          { ref: 'Mark 6:34', text: 'ὡς <span class="kwic-match">πρόβατα</span> μὴ ἔχοντα <span class="kwic-match">ποιμένα</span>', score: '100% Exact', noteEn: 'Synoptic parallel in Mark.', noteZh: '馬可福音符類平行句。' },
          { ref: 'Num 27:17 (LXX)', text: 'ὡσεὶ <span class="kwic-match">πρόβατα</span> οἷς οὐκ ἔστιν <span class="kwic-match">ποιμήν</span>', score: '92% Lemma', noteEn: 'LXX Moses succession echo.', noteZh: '七十士譯本摩西交棒回響。' },
          { ref: 'Ezek 34:5–6', text: '0 exact Greek lemma pair matches (uses διεσπάρη τὰ πρόβατά μου)', score: '0% Missed', noteEn: 'Missed by strict keyword pair!', noteZh: '嚴格關鍵詞配對漏檢！' }
        ],
        vectorHits: [
          { ref: 'Matt 9:36', sim: 0.99, text: 'ἐσπλαγχνίσθη περὶ αὐτῶν… ὡσεὶ πρόβατα μὴ ἔχοντα ποιμένα', noteEn: 'Anchor pericope vector v ∈ ℝ³⁰⁷²', noteZh: '錨點經文向量 v ∈ ℝ³⁰⁷²' },
          { ref: 'Num 27:17 (MT/LXX)', sim: 0.91, text: 'כַּצֹּאן אֲשֶׁר אֵין־לָהֶם רֹעֶה — Joshua appointed as shepherd-successor', noteEn: 'High semantic + lexical proximity (Hays Criteria: Volume & Recurrence).', noteZh: '高度語義與詞彙鄰近（海斯準則：音量與重現）。' },
          { ref: 'Ezek 34:5–12', sim: 0.87, text: 'Scattered flock without faithful shepherds; YHWH himself seeks the sheep', noteEn: 'Recovered semantically despite differing Greek phrasing!', noteZh: '雖希臘文措辭不同，仍透過語義向量成功檢出！' },
          { ref: '1 Kgs 22:17', sim: 0.84, text: 'Micaiah sees all Israel scattered on the mountains as sheep without a shepherd', noteEn: 'Cross-canonical leadership crisis cluster.', noteZh: '跨正典領袖危機語義叢。' }
        ],
        kwicRows: [
          { ref: 'Matt 4:23', left: 'περιῆγεν ἐν ὅλῃ τῇ Γαλιλαίᾳ', match: 'διδάσκων… κηρύσσων… θεραπεύων', right: 'πᾶσαν νόσον καὶ πᾶσαν μαλακίαν' },
          { ref: 'Matt 9:35', left: 'περιῆγεν ὁ Ἰησοῦς τὰς πόλεις πάσας', match: 'διδάσκων… κηρύσσων… θεραπεύων', right: 'πᾶσαν νόσον καὶ πᾶσαν μαλακίαν' },
          { ref: 'Matt 9:36', left: 'ἰδὼν δὲ τοὺς ὄχλους', match: 'ἐσπλαγχνίσθη', right: 'περὶ αὐτῶν, ὅτι ἦσαν ἐσκυλμένοι' },
          { ref: 'Matt 14:14', left: 'καὶ ἐξελθὼν εἶδεν πολὺν ὄχλον καὶ', match: 'ἐσπλαγχνίσθη', right: 'ἐπʼ αὐτοῖς καὶ ἐθεράπευσεν' },
          { ref: 'Matt 15:32', left: 'ὁ δὲ Ἰησοῦς προσκαλεσάμενος… εἶπεν·', match: 'σπλαγχνίζομαι', right: 'ἐπὶ τὸν ὄχλον, ὅτι ἤδη ἡμέραι τρεῖς' }
        ]
      },
      egypt: {
        enLabel: 'Query: "Out of Egypt I called my son" (Matt 2:15)',
        zhLabel: '查詢：「我從埃及召出我的兒子」（太 2:15）',
        keywordQuery: 'ἐξ Αἰγύπτου + υἱόν μου (Exact Greek String)',
        keywordHits: [
          { ref: 'Matt 2:15', text: '<span class="kwic-match">ἐξ Αἰγύπτου</span> ἐκάλεσα τὸν <span class="kwic-match">υἱόν μου</span>', score: '100% Exact', noteEn: 'Fulfillment formula citation.', noteZh: '應驗公式直接引文。' },
          { ref: 'Hos 11:1 (LXX)', text: 'ἐξ Αἰγύπτου μετεκάλεσα τὰ τέκνα αὐτοῦ', score: '45% Divergent', noteEn: 'LXX reads "his children" (plural), NOT "my son"!', noteZh: '七十士譯本讀作「他的眾子」（複數），非「我的兒子」！' },
          { ref: 'Hos 11:1 (MT)', text: 'וּמִמִּצְרַיִם קָרָאתִי לִבְנִי (l-bni = "my son")', score: '0% Script Mismatch', noteEn: 'Missed by Greek-only string match; requires Vorlage alignment.', noteZh: '純希臘文字串漏檢；須跨語系底本對齊。' }
        ],
        vectorHits: [
          { ref: 'Matt 2:15', sim: 0.99, text: 'ἵνα πληρωθῇ τὸ ῥηθὲν ὑπὸ κυρίου… ἐξ Αἰγύπτου ἐκάλεσα τὸν υἱόν μου', noteEn: 'Anchor pericope vector (DHF Pilot).', noteZh: '錨點經文向量（DHF 試點）。' },
          { ref: 'Hos 11:1 (MT)', sim: 0.94, text: 'כִּי נַעַר יִשְׂרָאֵל וָאֹהֲבֵהוּ וּמִמִּצְרַיִם קָרָאתִי לִבְנִי', noteEn: 'Cross-lingual embedding bridges Greek υἱόν μου to Hebrew לִבְנִי.', noteZh: '跨語系嵌入將希臘文 υἱόν μου 直接橋接至希伯來文 לִבְנִי。' },
          { ref: 'Exod 4:22–23', sim: 0.88, text: 'Israel is my firstborn son (בְּנִי בְכֹרִי) — Exodus typology foundation', noteEn: 'Surfaces covenant sonship typology behind Hosea 11:1.', noteZh: '浮現何西阿書 11:1 背後的聖約長子預表根基。' },
          { ref: 'Exod 4:19', sim: 0.83, text: 'Return to Egypt, for all the men who were seeking your life are dead', noteEn: 'Structural echo mirrored in Matt 2:20.', noteZh: '與太 2:20 形成結構呼應。' }
        ],
        kwicRows: [
          { ref: 'Matt 1:22', left: 'τοῦτο δὲ ὅλον γέγονεν', match: 'ἵνα πληρωθῇ τὸ ῥηθὲν', right: 'ὑπὸ κυρίου διὰ τοῦ προφήτου' },
          { ref: 'Matt 2:15', left: 'ἦν ἐκεῖ ἕως τῆς τελευτῆς Ἡρῴδου,', match: 'ἵνα πληρωθῇ τὸ ῥηθὲν', right: 'ὑπὸ κυρίου διὰ τοῦ προφήτου' },
          { ref: 'Matt 2:17', left: 'τότε', match: 'ἐπληρώθη τὸ ῥηθὲν', right: 'διὰ Ἰερεμίου τοῦ προφήτου' },
          { ref: 'Matt 2:23', left: 'κατῴκησεν εἰς πόλιν λεγομένην Ναζαρέτ,', match: 'ὅπως πληρωθῇ τὸ ῥηθὲν', right: 'διὰ τῶν προφητῶν' }
        ]
      }
    };

    let currentQuery = 'shepherd';
    let currentMode = 'vector';

    function render() {
      const q = queries[currentQuery];
      const en = lang() === 'en';
      let bodyHtml = '';

      if (currentMode === 'keyword') {
        bodyHtml = `
          <div class="lab-subbar"><code>${q.keywordQuery}</code></div>
          <div class="lab-result-list">
            ${q.keywordHits.map(h => `
              <div class="lab-result-row ${h.score.includes('0%') ? 'row-warn' : ''}">
                <div class="lab-row-top"><strong>${h.ref}</strong><span class="lab-pill-badge">${h.score}</span></div>
                <div class="lab-greek-line">${h.text}</div>
                <div class="lab-row-note">${en ? h.noteEn : h.noteZh}</div>
              </div>
            `).join('')}
          </div>`;
      } else if (currentMode === 'vector') {
        bodyHtml = `
          <div class="lab-subbar"><code>cosine_sim(v_query, v_corpus) · Top-4 Semantic Neighbors</code></div>
          <div class="lab-result-list">
            ${q.vectorHits.map(h => `
              <div class="lab-result-row">
                <div class="lab-row-top">
                  <strong>${h.ref}</strong>
                  <span class="lab-pill-badge badge-emerald">cos = ${h.sim.toFixed(2)}</span>
                </div>
                <div class="vector-bar-track"><div class="vector-bar-fill" style="width:${Math.round(h.sim * 100)}%"></div></div>
                <div class="lab-greek-line">${h.text}</div>
                <div class="lab-row-note">${en ? h.noteEn : h.noteZh}</div>
              </div>
            `).join('')}
          </div>`;
      } else {
        bodyHtml = `
          <div class="lab-subbar"><code>KWIC Concordance Alignment (Left Context · Pivot · Right Context)</code></div>
          <div class="kwic-table-wrap">
            <table class="kwic-table">
              <thead><tr><th>${t('Ref', '經節')}</th><th class="text-right">${t('Left Context', '左語境')}</th><th class="text-center">${t('Target Pivot', '核心詞組')}</th><th>${t('Right Context', '右語境')}</th></tr></thead>
              <tbody>
                ${q.kwicRows.map(r => `
                  <tr>
                    <td class="kwic-ref">${r.ref}</td>
                    <td class="kwic-left">${r.left}</td>
                    <td class="kwic-center"><span class="kwic-match">${r.match}</span></td>
                    <td class="kwic-right">${r.right}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>`;
      }

      root.innerHTML = `
        <div class="lab-header">
          <div>
            <div class="lab-eyebrow">${t('INTERACTIVE LAB 01 · RETRIEVAL & CONCORDANCE', '互動實驗室 01 · 語義檢索與語境彙編')}</div>
            <div class="lab-title">${t('Keyword Search vs. Vector Similarity & KWIC Explorer', '關鍵字檢索 vs. 向量語義檢索與 KWIC 探索器')}</div>
          </div>
          <div class="lab-query-switch">
            <button type="button" class="lab-chip-btn ${currentQuery === 'shepherd' ? 'active' : ''}" data-q="shepherd">Matt 9:35–38</button>
            <button type="button" class="lab-chip-btn ${currentQuery === 'egypt' ? 'active' : ''}" data-q="egypt">Matt 2:13–15</button>
          </div>
        </div>
        <div class="lab-tabs">
          <button type="button" class="lab-tab-btn ${currentMode === 'keyword' ? 'active' : ''}" data-m="keyword">${t('1. Exact Keyword Search', '1. 精確關鍵字搜尋')}</button>
          <button type="button" class="lab-tab-btn ${currentMode === 'vector' ? 'active' : ''}" data-m="vector">${t('2. Semantic Vector Search', '2. 語義向量檢索')}</button>
          <button type="button" class="lab-tab-btn ${currentMode === 'kwic' ? 'active' : ''}" data-m="kwic">${t('3. KWIC Alignment', '3. KWIC 語境對齊')}</button>
        </div>
        <div class="lab-body">${bodyHtml}</div>
      `;

      root.querySelectorAll('[data-q]').forEach(btn => {
        btn.addEventListener('click', () => { currentQuery = btn.getAttribute('data-q'); render(); });
      });
      root.querySelectorAll('[data-m]').forEach(btn => {
        btn.addEventListener('click', () => { currentMode = btn.getAttribute('data-m'); render(); });
      });
    }

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

  /* ========================================================================
     WIDGET 2: Step-Through ReAct Agent Inspector (OpenGNT & Sefaria)
     ======================================================================== */
  function initReactInspector() {
    const root = document.getElementById('lab-react-inspector');
    if (!root) return;

    const steps = [
      {
        badgeEn: 'STEP 1 · SYSTEM PROMPT & TOOLS',
        badgeZh: '步驟 1 · 系統指令與工具註冊',
        uiEn: 'User asks: "Does Matt 2:15 follow the LXX or MT of Hosea 11:1, and what verbal aspect governs Matt 9:36?"',
        uiZh: '使用者提問：「馬太福音 2:15 引述何西阿書 11:1 是依循 LXX 還是 MT？另太 9:36 的動詞體貌如何運作？」',
        traceTitle: 'Hidden Harness Payload (Context Initialization)',
        json: `{
  "systemPrompt": "You are an academic biblical exegete. Never guess Greek/Hebrew morphology or manuscript readings. Verify every claim via tools.",
  "tools": [
    "opengnt_tokens(ref)",
    "sefaria_text(ref, version)",
    "carson_fallacy_audit(draft)"
  ],
  "messages": [
    { "role": "user", "content": "Verify Matt 2:15 Vorlage (Hos 11:1) & Matt 9:36 aspect." }
  ]
}`
      },
      {
        badgeEn: 'STEP 2 · REASON & ACT (CALL 1: OPENGNT)',
        badgeZh: '步驟 2 · 推理與行動（呼叫 1：OpenGNT）',
        uiEn: 'Agent pauses before answering and invokes primary Greek corpus tool: opengnt_tokens("Matt.2.15; Matt.9.36").',
        uiZh: '代理暫緩作答，先呼叫一級希臘文語料工具：opengnt_tokens("Matt.2.15; Matt.9.36")。',
        traceTitle: 'ReAct Thought → Tool Call → Observation',
        json: `THOUGHT: English translations hide whether Matt 2:15 matches MT ("my son") or LXX ("his children"). I must retrieve NA28 tokens & RMAC codes first.

ACTION: opengnt_tokens(refs=["Matt.2.15", "Matt.9.36"])

OBSERVATION (Tool Return):
{
  "Matt.2.15": "ἐξ Αἰγύπτου ἐκάλεσα τὸν υἱόν μου [N-ASM + P-1GS]",
  "Matt.9.36": [
    { "token": "ἐσπλαγχνίσθη", "rmac": "V-AOI-3S", "aspect": "Perfective (Aorist)" },
    { "token": "ἦσαν ἐσκυλμένοι", "rmac": "V-IAI-3P + V-RPP-NPM", "aspect": "Periphrastic Stative" }
  ]
}`
      },
      {
        badgeEn: 'STEP 3 · SUFFICIENCY CHECK (CALL 2: SEFARIA)',
        badgeZh: '步驟 3 · 證據充分性檢核（呼叫 2：Sefaria）',
        uiEn: 'Evidence not yet sufficient! Agent realizes it needs the Hebrew MT and LXX of Hosea 11:1 before judging Vorlage.',
        uiZh: '證據尚不充分！代理判斷在斷定底本前，必須比對何西阿書 11:1 的希伯來文 MT 與 LXX。',
        traceTitle: 'ReAct Round 2: Cross-Checking Primary OT Witnesses',
        json: `THOUGHT: I have Matthew's Greek ("τὸν υἱόν μου", singular). Now I must check Hebrew MT vs. LXX in Hosea 11:1.

ACTION: sefaria_text(ref="Hosea.11.1", witnesses=["MT", "LXX", "Targum_Jonathan"])

OBSERVATION (Tool Return):
{
  "MT": "וּמִמִּצְרַיִם קָרָאתִי לִבְנִי (l-bni = 'my son', 1cs suffix)",
  "LXX": "ἐξ Αἰγύπτου μετεκάλεσα τὰ τέκνα αὐτοῦ ('his children', plural)",
  "Targum_Jonathan": "מִמִּצְרַיִם קְרֵיתִי לְהוֹן בְּנִין ('called them sons')"
}`
      },
      {
        badgeEn: 'STEP 4 · ADVERSARIAL AUDIT (CARSON GATE)',
        badgeZh: '步驟 4 · 對抗式審計（卡森誠信閘門）',
        uiEn: 'Before emitting the final answer, the harness runs carson_fallacy_audit() to verify zero root fallacies or ungrounded typology.',
        uiZh: '在輸出最終答案前，代理框架執行 carson_fallacy_audit()，核查零詞根謬誤與零無據預表。',
        traceTitle: 'Stage 2.5 Epistemic Verification',
        json: `ACTION: carson_fallacy_audit(claims=[
  "Matt 2:15 aligns with MT לִבְנִי rather than LXX plural τὰ τέκνα αὐτοῦ.",
  "Matt 9:36 pairs aorist mainline ἐσπλαγχνίσθη with stative periphrastic ἐσκυλμένοι."
])

OBSERVATION:
{
  "status": "GATE: PASS",
  "verified_tags": 2,
  "vetoed_fallacies": 0,
  "note": "Check: Do not claim ἐσπλαγχνίσθη means 'bowels' (root fallacy); define by contextual compassion."
}`
      },
      {
        badgeEn: 'STEP 5 · GROUNDED FINAL RESPONSE',
        badgeZh: '步驟 5 · 具溯源依據之最終回覆',
        uiEn: 'Final verified answer delivered: Matt 2:15 tracks the Hebrew MT (לִבְנִי, "my son") over the LXX plural; Matt 9:36 contrasts aorist mainline compassion (ἐσπλαγχνίσθη, V-AOI-3S) against the crowd\'s stative plight (ἦσαν ἐσκυλμένοι).',
        uiZh: '輸出經驗證之最終結論：太 2:15 依循希伯來文 MT（לִבְנִי，「我的兒子」）而非 LXX 複數；太 9:36 以不定過去主幹動詞（ἐσπλαγχνίσθη，V-AOI-3S）對照群眾的狀態困境（ἦσαν ἐσκυλμένοι）。',
        traceTitle: 'Provenance Summary Logged to L0 Transcript',
        json: `{
  "total_model_calls": 4,
  "primary_apis_verified": ["OpenGNT NA28", "Sefaria MT/LXX/Targum"],
  "gate_status": "PASS",
  "provenance": "Logged to 00_Raw_Transcripts/ with deterministic RMAC & MT strings"
}`
      }
    ];

    let idx = 0;

    function render() {
      const s = steps[idx];
      const en = lang() === 'en';
      root.innerHTML = `
        <div class="lab-header">
          <div>
            <div class="lab-eyebrow">${t('INTERACTIVE LAB 02 · AGENT EXECUTION TRACE', '互動實驗室 02 · 代理執行追蹤器')}</div>
            <div class="lab-title">${t('Step-Through ReAct Agent Inspector (Visible UI vs. Hidden Harness Record)', '逐步 ReAct 代理檢視器（可見介面 vs. 底層框架紀錄）')}</div>
          </div>
          <div class="lab-step-counter">${idx + 1} / ${steps.length}</div>
        </div>
        <div class="lab-step-dots">
          ${steps.map((st, i) => `<button type="button" class="lab-step-pill ${i === idx ? 'active' : ''}" data-step="${i}">${i + 1}</button>`).join('')}
        </div>
        <div class="lab-split-pane">
          <div class="lab-pane-light">
            <div class="lab-pane-tag">${en ? s.badgeEn : s.badgeZh}</div>
            <div class="lab-pane-heading">${t('What the Scholar Sees', '研究者於介面所見')}</div>
            <p class="lab-pane-text">${en ? s.uiEn : s.uiZh}</p>
            <div class="lab-nav-row">
              <button type="button" class="lab-btn-sec" id="react-prev" ${idx === 0 ? 'disabled' : ''}>← ${t('Previous', '上一步')}</button>
              <button type="button" class="lab-btn-pri" id="react-next" ${idx === steps.length - 1 ? 'disabled' : ''}>${t('Next Step', '下一步')} →</button>
            </div>
          </div>
          <div class="lab-pane-dark">
            <div class="lab-pane-tag dark-tag">${s.traceTitle}</div>
            <pre class="lab-json-pre"><code>${s.json.replace(/</g, '&lt;')}</code></pre>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-step]').forEach(b => {
        b.addEventListener('click', () => { idx = parseInt(b.getAttribute('data-step'), 10); render(); });
      });
      const prev = root.querySelector('#react-prev');
      const next = root.querySelector('#react-next');
      if (prev) prev.addEventListener('click', () => { if (idx > 0) { idx--; render(); } });
      if (next) next.addEventListener('click', () => { if (idx < steps.length - 1) { idx++; render(); } });
    }

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

  /* ========================================================================
     WIDGET 3: Composable Skill-Loading Visualizer (AGENTS.md -> SKILL.md)
     ======================================================================== */
  function initSkillLoaderViz() {
    const root = document.getElementById('lab-skill-loader');
    if (!root) return;

    const tasks = {
      aspect: {
        promptEn: '"Parse verbal aspect & discourse prominence in Matt 9:35–38"',
        promptZh: '「解析馬太福音 9:35–38 的動詞體貌與語篇顯著性」',
        matchedSkill: 'porter-sfl-exegesis',
        bodyPreview: 'SKILL.md (porter-sfl-exegesis): Distinguish semantic aspect (Aorist=Perfective, Present=Imperfective, Perfect=Stative) from pragmatic Aktionsart. Cross-check Levinsohn marked word order.',
        refsLoaded: ['scripts/opengnt_cli.py', 'references/rmac_aspect_table.md'],
        tokensSaved: '84% context saved (7 unrelated skills stay unloaded)'
      },
      carson: {
        promptEn: '"Audit our Matt 2:15 Hosea typology draft for exegetical fallacies"',
        promptZh: '「審核馬太福音 2:15 何西阿書預表草稿是否含有釋經謬誤」',
        matchedSkill: 'carson-integrity-gate',
        bodyPreview: 'SKILL.md (carson-integrity-gate): Run 14-point Carson fallacy screen (root fallacy, illegitimate totality transfer, parallelomania). Tag every claim [VERIFIED], [DISPUTED], or [VETOED].',
        refsLoaded: ['references/carson_checklist.md', 'references/hays_7_criteria.md'],
        tokensSaved: '86% context saved (7 unrelated skills stay unloaded)'
      },
      sbl: {
        promptEn: '"Format this Romans commentary bibliography into SBL 2nd Edition"',
        promptZh: '「將此羅馬書註釋書目轉換為 SBL 第二版學術格式」',
        matchedSkill: 'sbl-turabian-formatter',
        bodyPreview: 'SKILL.md (sbl-turabian-formatter): Enforce SBL Handbook of Style 2nd ed. series abbreviations (BECNT, NICNT, WBC). Preserve Greek/Hebrew Unicode and original wording without alteration.',
        refsLoaded: ['references/sbl_abbreviations.json'],
        tokensSaved: '89% context saved (7 unrelated skills stay unloaded)'
      },
      study: {
        promptEn: '"Generate a 4-step inductive Bible study from our verified L3 Matt 9 note"',
        promptZh: '「根據已驗證的 L3 太 9 註釋，產出四步閉環查經教案」',
        matchedSkill: 'bible-study-curriculum',
        bodyPreview: 'SKILL.md (bible-study-curriculum): Read verified L2/L3 notes via WikiReader (read-only). Build Hook → Observation → Interpretation → Application with automatic Friction Test.',
        refsLoaded: ['council/wiki_reader.py', 'references/friction_test_rubric.md'],
        tokensSaved: '85% context saved (7 unrelated skills stay unloaded)'
      }
    };

    const allSkills = [
      'porter-sfl-exegesis',
      'carson-integrity-gate',
      'sbl-turabian-formatter',
      'bible-study-curriculum',
      'sefaria-vorlage-audit',
      'sermon-manuscript-builder',
      'thesis-architect',
      'monograph-reviewer'
    ];

    let activeKey = 'aspect';

    function render() {
      const tk = tasks[activeKey];
      const en = lang() === 'en';
      root.innerHTML = `
        <div class="lab-header">
          <div>
            <div class="lab-eyebrow">${t('INTERACTIVE LAB 03 · PROGRESSIVE CONTEXT LOADING', '互動實驗室 03 · 漸進式上下文載入')}</div>
            <div class="lab-title">${t('How an Agent Loads AGENTS.md & Composable Skills on Demand', '代理如何按需載入 AGENTS.md 與可組合技能檔')}</div>
          </div>
          <span class="lab-pill-badge badge-emerald">${tk.tokensSaved}</span>
        </div>
        <div class="lab-prompt-bar">
          <div class="lab-prompt-label">${t('Select a Scholarly Request (no skill name mentioned):', '選擇一項學術指令（刻意不指定技能名稱）：')}</div>
          <div class="lab-prompt-grid">
            ${Object.keys(tasks).map(k => `
              <button type="button" class="lab-prompt-btn ${k === activeKey ? 'active' : ''}" data-tk="${k}">
                ${en ? tasks[k].promptEn : tasks[k].promptZh}
              </button>
            `).join('')}
          </div>
        </div>
        <div class="skill-layers-grid">
          <div class="skill-layer-card layer-active">
            <div class="layer-num">LAYER 1 · ALWAYS LOADED</div>
            <div class="layer-name"><code>AGENTS.md</code></div>
            <p>${t('Global workspace rules: never alter primary sources, verify Greek/Hebrew via CLIs, log provenance.', '全域工作區規則：絕不竄改一級原典、以 CLI 核查原文、記錄溯源標籤。')}</p>
          </div>
          <div class="skill-layer-card layer-active">
            <div class="layer-num">LAYER 2 · METADATA INDEX</div>
            <div class="layer-name"><code>name + description (8 skills)</code></div>
            <div class="skill-chips-wrap">
              ${allSkills.map(s => `<span class="skill-mini-chip ${s === tk.matchedSkill ? 'chip-hit' : 'chip-skip'}">${s}</span>`).join('')}
            </div>
          </div>
          <div class="skill-layer-card layer-hit">
            <div class="layer-num">LAYER 3 · LOADED ON MATCH</div>
            <div class="layer-name"><code>skills/${tk.matchedSkill}/SKILL.md</code></div>
            <p>${tk.bodyPreview}</p>
          </div>
          <div class="skill-layer-card layer-hit">
            <div class="layer-num">LAYER 4 · EXECUTED AT STEP</div>
            <div class="layer-name"><code>references/ · scripts/</code></div>
            <div class="skill-chips-wrap">
              ${tk.refsLoaded.map(r => `<span class="skill-mini-chip chip-hit">${r}</span>`).join('')}
            </div>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-tk]').forEach(b => {
        b.addEventListener('click', () => { activeKey = b.getAttribute('data-tk'); render(); });
      });
    }

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

  /* ========================================================================
     WIDGET 4A: Interactive 5-Stage AI Adoption Maturity Explorer (Part V Ch 1)
     ======================================================================== */
  function initAdoptionExplorer() {
    const root = document.getElementById('lab-adoption-stages');
    if (!root) return;

    const stages = [
      {
        num: '01',
        enTitle: 'Ad-Hoc Prompting', zhTitle: '階段一：臨時提問',
        enPattern: 'Ephemeral chatbot queries copied manually into local notes.',
        zhPattern: '在網頁聊天室臨時提問，人工複製貼上至個人筆記。',
        enDhf: 'Isolated conversational chat with zero persistent storage or primary-language APIs.',
        zhDhf: '孤立對話，無持久化儲存，亦未接入原文介面。',
        enPosture: 'Human-in-the-Loop (100% Manual)', zhPosture: '人在迴路中（100% 手動執行）',
        enLimit: 'High hallucination rate, root fallacies, and zero knowledge compounding.',
        zhLimit: '高幻覺率、詞根謬誤頻發，且知識零複利累積。'
      },
      {
        num: '02',
        enTitle: 'Task Augmentation', zhTitle: '階段二：任務增強',
        enPattern: 'Standardized prompt templates paired with single-tool CLI lookups.',
        zhPattern: '標準化角色提示詞模板搭配單一 CLI 語料查詢工具。',
        enDhf: 'Early DHF scripts (greek_cli.py, sefaria_cli.py) assisting human exegetes section by section.',
        zhDhf: '早期 DHF 腳本（greek_cli.py, sefaria_cli.py）逐節輔助研究者。',
        enPosture: 'Human Copilot (Operator invokes each step)', zhPosture: '人類副駕駛（操作者逐一觸發步驟）',
        enLimit: 'Cognitive frame-lock persists; notes stay siloed in separate files.',
        zhLimit: '認知框架鎖定依舊存在，筆記仍散落於各別檔案。'
      },
      {
        num: '03',
        enTitle: 'Workflow Automation', zhTitle: '階段三：工作流自動化',
        enPattern: 'Monolithic sequential Python batch runners across chapters.',
        zhPattern: '單體循序 Python 批次腳本跨章節自動執行。',
        enDhf: 'DHF v2.0 execute_job_pericope.py chaining Sefaria, OpenGNT, and database queries into one draft.',
        zhDhf: 'DHF v2.0 批次腳本將 Sefaria、OpenGNT 與語料庫串接為單一長草稿。',
        enPosture: 'Human Supervisor (Monitors batch scripts)', zhPosture: '人類監督者（監控批次腳本與限流）',
        enLimit: 'Context saturation (>50k chars), streaming EOF crashes, all-or-nothing regeneration.',
        zhLimit: '上下文飽和（>50k 字元）、串流逾時崩潰，修補單一弱項須整篇重跑。'
      },
      {
        num: '04',
        enTitle: 'Multi-Agent Swarm', zhTitle: '階段四：多代理蜂群',
        enPattern: 'Role-specialized subagents dispatched conditionally + adversarial gatekeeper.',
        zhPattern: '按弱項條件分派角色化專家子代理，並設對抗式誠信閘門。',
        enDhf: 'DHF v3.0 Hub-and-Spoke engine: Auditor diagnoses weak pillars, dispatches targeted specialists, Carson Gatekeeper enforces zero-fallacy pass.',
        zhDhf: 'DHF v3.0 星狀引擎：審計員診斷薄弱支柱，精準分派專家手術式補強，卡森守門員把關零謬誤。',
        enPosture: 'Human-on-the-Loop (Escalation queues)', zhPosture: '人在迴路上（僅處理升級佇列）',
        enLimit: 'API rate limits and orchestration tax require strict 3-query budgets & sub-20k files.',
        zhLimit: '併發查詢受限於配額，須嚴格控管 3 查詢預算與 20k 字元模組上限。'
      },
      {
        num: '05',
        enTitle: 'Autonomous AI Ecosystem', zhTitle: '階段五：自主 AI 生態系',
        enPattern: 'Cron-driven stateless conductors, POSIX file locks, and self-healing knowledge graphs.',
        zhPattern: '排程驅動無狀態指揮官、POSIX 檔案鎖與自癒式複利知識圖譜。',
        enDhf: 'Full Autonomous Upgrade Swarm: 3-hour cron wake-ups, fcntl ledger locking, quota hibernation, atomic L1–L3 precipitation.',
        zhDhf: '全自主升級蜂群：每 3 小時喚醒、fcntl 帳本鎖、配額自動休眠與零損耗快照回滾。',
        enPosture: 'Human-Governed Sovereign Swarm (approve-book)', zhPosture: '人類主權治理（書卷核准與 L5 博士級缺口評估）',
        enLimit: 'Epistemic boundary governance: human focus elevates to canonical approval & novel L5 research.',
        zhLimit: '認識論邊界治理：人類專注於正典級核准與 L5 前沿研究缺口探索。'
      }
    ];

    let active = 4;

    function render() {
      const s = stages[active];
      const en = lang() === 'en';
      root.innerHTML = `
        <div class="lab-header">
          <div>
            <div class="lab-eyebrow">${t('INTERACTIVE LAB 04A · MATURITY CURVE', '互動實驗室 04A · 演進成熟度模型')}</div>
            <div class="lab-title">${t('Five Stages of AI Adoption in Deep Biblical Research', '深度聖經研究之 AI 採用五階演進探索器')}</div>
          </div>
          <span class="lab-pill-badge badge-emerald">${t('Stage', '階段')} ${s.num} / 05</span>
        </div>
        <div class="stage-stepper-row">
          ${stages.map((st, i) => `
            <button type="button" class="stage-step-btn ${i === active ? 'active' : ''}" data-st="${i}">
              <span class="stage-num">${st.num}</span>
              <span class="stage-lbl">${en ? st.enTitle : st.zhTitle}</span>
            </button>
          `).join('')}
        </div>
        <div class="stage-detail-grid">
          <div class="stage-detail-box">
            <div class="stage-detail-k">${t('Interaction Pattern', '互動模式')}</div>
            <div class="stage-detail-v">${en ? s.enPattern : s.zhPattern}</div>
          </div>
          <div class="stage-detail-box">
            <div class="stage-detail-k">${t('DHF System Implementation', 'DHF 系統實作')}</div>
            <div class="stage-detail-v">${en ? s.enDhf : s.zhDhf}</div>
          </div>
          <div class="stage-detail-box">
            <div class="stage-detail-k">${t('Human Control Posture', '人類控制姿態')}</div>
            <div class="stage-detail-v">${en ? s.enPosture : s.zhPosture}</div>
          </div>
          <div class="stage-detail-box">
            <div class="stage-detail-k">${t('Primary Bottleneck / Horizon', '核心瓶頸與認識論邊界')}</div>
            <div class="stage-detail-v">${en ? s.enLimit : s.zhLimit}</div>
          </div>
        </div>
      `;

      root.querySelectorAll('[data-st]').forEach(b => {
        b.addEventListener('click', () => { active = parseInt(b.getAttribute('data-st'), 10); render(); });
      });
    }

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

  /* ========================================================================
     WIDGET 4B: Deterministic Floor-Score & Hard-Floor Cap Simulator (Part V Ch 5)
     ======================================================================== */
  function initFloorScorerSim() {
    const root = document.getElementById('lab-floor-scorer');
    if (!root) return;

    const pillars = [
      { id: 'p1', weight: 15, en: 'P1 · Macro-Literary Architecture', zh: 'P1 · 宏觀文學結構', raw: 14.5, density: 0.90 },
      { id: 'p2', weight: 20, en: 'P2 · Original-Language Syntax & Aspect', zh: 'P2 · 原文句法與體貌', raw: 19.5, density: 0.92 },
      { id: 'p3', weight: 20, en: 'P3 · Intertextuality & Vorlage', zh: 'P3 · 經文互涉與底本', raw: 19.5, density: 0.88 },
      { id: 'p4', weight: 15, en: 'P4 · Historical & Comparative Horizons', zh: 'P4 · 歷史與比較視域', raw: 14.5, density: 0.85 },
      { id: 'p5', weight: 15, en: 'P5 · Carson Fallacy & Verification', zh: 'P5 · 卡森謬誤與證據驗證', raw: 14.5, density: 0.95 },
      { id: 'p6', weight: 15, en: 'P6 · Pericopal Theology & Synthesis', zh: 'P6 · 段落神學與命題綜合', raw: 14.5, density: 0.90 }
    ];

    function applyPreset(name) {
      if (name === 'baseline') {
        const vals = [[3.0, 0.25], [3.5, 0.20], [3.2, 0.18], [2.4, 0.22], [2.5, 0.15], [2.5, 0.30]];
        pillars.forEach((p, i) => { p.raw = vals[i][0]; p.density = vals[i][1]; });
      } else if (name === 'inflated') {
        const vals = [[14.0, 0.72], [18.5, 0.32], [18.0, 0.28], [13.5, 0.65], [14.0, 0.35], [14.0, 0.78]];
        pillars.forEach((p, i) => { p.raw = vals[i][0]; p.density = vals[i][1]; });
      } else {
        const vals = [[14.5, 0.90], [19.5, 0.92], [19.5, 0.88], [14.5, 0.85], [14.5, 0.95], [14.5, 0.90]];
        pillars.forEach((p, i) => { p.raw = vals[i][0]; p.density = vals[i][1]; });
      }
      render();
    }

    function render() {
      const en = lang() === 'en';
      let rawTotal = 0;
      let finalTotal = 0;
      let activeCaps = 0;
      let allAboveHalf = true;

      const computed = pillars.map(p => {
        rawTotal += p.raw;
        const capped = p.density < 0.50;
        const maxAllowed = p.weight * 0.40;
        const effective = capped ? Math.min(p.raw, maxAllowed) : p.raw;
        if (capped) activeCaps++;
        if (effective < p.weight * 0.50) allAboveHalf = false;
        finalTotal += effective;
        return { ...p, capped, effective };
      });

      const passed = finalTotal >= 85.0 && allAboveHalf && activeCaps === 0;

      root.innerHTML = `
        <div class="lab-header">
          <div>
            <div class="lab-eyebrow">${t('INTERACTIVE LAB 04B · DETERMINISTIC QUALITY GATE', '互動實驗室 04B · 確定性品質閘門')}</div>
            <div class="lab-title">${t('Hard Floor Cap Rule & Matt 2:13–15 Pilot Score Simulator', '硬底線封頂規則與太 2:13–15 試點評分模擬器')}</div>
          </div>
          <div class="lab-query-switch">
            <button type="button" class="lab-chip-btn" data-pre="baseline">${t('Matt 2:13–15 Baseline (17.1)', '太 2:13–15 基線 (17.1)')}</button>
            <button type="button" class="lab-chip-btn" data-pre="inflated">${t('Inflated LLM Prose (Capped!)', '膨脹散文草稿（觸發封頂！）')}</button>
            <button type="button" class="lab-chip-btn active" data-pre="gold">${t('Matt 2:13–15 Gold (97.0)', '太 2:13–15 金標 (97.0)')}</button>
          </div>
        </div>
        <div class="floor-summary-strip ${passed ? 'strip-pass' : 'strip-fail'}">
          <div>
            <div class="strip-k">${t('QUALITATIVE RAW SCORE', '質性原始總分')}</div>
            <div class="strip-v">${rawTotal.toFixed(1)} / 100</div>
          </div>
          <div>
            <div class="strip-k">${t('DETERMINISTIC FINAL SCORE', '確定性審核總分')}</div>
            <div class="strip-v">${finalTotal.toFixed(1)} / 100</div>
          </div>
          <div>
            <div class="strip-k">${t('ACTIVE FLOOR CAPS (<0.50)', '觸發封頂支柱數')}</div>
            <div class="strip-v">${activeCaps}</div>
          </div>
          <div>
            <div class="strip-k">${t('GOLD-STANDARD GATE', '金標閘門判定')}</div>
            <div class="strip-v">${passed ? 'PASS (≥ 85.0)' : 'FAIL → DISPATCH'}</div>
          </div>
        </div>
        <div class="floor-rows-wrap">
          ${computed.map((p, idx) => `
            <div class="pillar-score-row ${p.capped ? 'row-capped' : ''}">
              <div class="pillar-row-head">
                <strong>${en ? p.en : p.zh}</strong>
                <span class="pillar-score-num">${p.effective.toFixed(1)} / ${p.weight} ${p.capped ? '<span class="cap-warning-pill">CAPPED AT 40%</span>' : ''}</span>
              </div>
              <div class="pillar-controls">
                <label>${t('Qualitative', '質性評分')}: <strong>${p.raw.toFixed(1)}</strong>
                  <input type="range" min="0" max="${p.weight}" step="0.5" value="${p.raw}" data-raw="${idx}">
                </label>
                <label>${t('AST Marker Density', 'AST 證據密度')}: <strong>${p.density.toFixed(2)}</strong>
                  <input type="range" min="0" max="1" step="0.05" value="${p.density}" data-den="${idx}">
                </label>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      root.querySelectorAll('[data-pre]').forEach(b => {
        b.addEventListener('click', () => applyPreset(b.getAttribute('data-pre')));
      });
      root.querySelectorAll('[data-raw]').forEach(inp => {
        inp.addEventListener('input', () => {
          pillars[parseInt(inp.getAttribute('data-raw'), 10)].raw = parseFloat(inp.value);
          render();
        });
      });
      root.querySelectorAll('[data-den]').forEach(inp => {
        inp.addEventListener('input', () => {
          pillars[parseInt(inp.getAttribute('data-den'), 10)].density = parseFloat(inp.value);
          render();
        });
      });
    }

    render();
    document.addEventListener('hermeneutica:langchange', render);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initVectorKwicLab();
    initReactInspector();
    initSkillLoaderViz();
    initAdoptionExplorer();
    initFloorScorerSim();
  });
})();
