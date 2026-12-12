/* =========================================================
   2027 정미년 신년운세 — 화면
   ========================================================= */
(function (window, document) {
  "use strict";

  const TXT = window.FT_TEXT;
  const CORE = window.FT_CORE;
  const $ = function (id) { return document.getElementById(id); };

  const KE_EL = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" };
  const INV_EL = { earth: "wood", water: "earth", fire: "water", metal: "fire", wood: "metal" };

  const state = {
    lang: "ko",
    cal: "solar",
    gender: "male",
    focus: "money",
    analysis: null,
    busy: false
  };

  try {
    const saved = localStorage.getItem("ft2027_lang");
    if (saved === "en" || saved === "ko") state.lang = saved;
  } catch (e) {}

  function P() { return TXT[state.lang] || TXT.ko; }
  function fmt(s, vars) {
    return String(s == null ? "" : s).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] != null ? vars[k] : m;
    });
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function elName(k) { return (P().el[k] || {}).n || k; }
  function elFull(k) { return (P().el[k] || {}).full || k; }
  function tgName(k) { return (P().tgNames || {})[k] || k; }
  function lvName(k) { return (P().lv || {})[k] || k; }
  function dmOf(A) { return P().daymasters[A.ganKey || A.dayGan] || { n: A.dayGan, h: A.dayGan, nick: "", desc: "", light: "", shadow: "" }; }
  function tgOf(A) { return P().tengod[A.yearTengod] || P().tengod.비견; }
  function monthName(i) { return P().ui.monthNames[i - 1]; }
  function monthAdvice(m) {
    const pack = P().months[m.lv.k === "care" || m.lv.k === "low" ? "low" : m.lv.k] || P().months.mid;
    return pack[Math.min(m.adviceIdx || 0, pack.length - 1)];
  }

  function toast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }

  function sync() {
    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage({ type: "ceptall-resize", height: Math.ceil(document.documentElement.scrollHeight) }, "*");
      } catch (e) {}
    }
  }

  /* ---------------- 폼 ---------------- */
  function fillSelect(sel, from, to, suffix, selected) {
    const frag = document.createDocumentFragment();
    for (let v = from; v <= to; v++) {
      const o = document.createElement("option");
      o.value = String(v);
      o.textContent = String(v) + (suffix || "");
      frag.appendChild(o);
    }
    sel.innerHTML = "";
    sel.appendChild(frag);
    if (selected != null && selected !== "") sel.value = String(selected);
  }
  function daysIn(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }

  function fillDays(selected) {
    const y = Number($("bY").value) || 2000;
    const m = Number($("bM").value) || 1;
    const max = state.cal === "lunar" ? 30 : daysIn(y, m);
    const cur = Number(selected || $("bD").value) || 1;
    const frag = document.createDocumentFragment();
    for (let d = 1; d <= max; d++) {
      const o = document.createElement("option");
      o.value = String(d);
      o.textContent = d + (P().ui.d || "");
      frag.appendChild(o);
    }
    $("bD").innerHTML = "";
    $("bD").appendChild(frag);
    $("bD").value = String(Math.min(cur, max));
  }

  function fillHours(selected) {
    const u = P().ui;
    let html = '<option value="none">' + esc(u.hourUnknown) + "</option>";
    u.hours.forEach(function (h, i) { html += '<option value="' + i + '">' + esc(h) + "</option>"; });
    $("bT").innerHTML = html;
    $("bT").value = selected == null || selected === "" ? "none" : String(selected);
  }

  function applyLang() {
    const u = P().ui;
    document.documentElement.lang = state.lang;
    document.title = P().meta.title + " | ceptall";
    $("langBtn").textContent = u.langBtn;
    $("h1a").textContent = u.heroTitle1;
    $("h1b").textContent = u.heroTitle2;
    $("heroSub").textContent = u.heroSub;
    $("heroBadges").innerHTML = [u.heroBadge1, u.heroBadge2, u.heroBadge3]
      .map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    $("formTitle").textContent = u.formTitle;
    $("formSub").textContent = u.formSub;
    $("calSeg").querySelector('[data-cal="solar"]').textContent = u.calSolar;
    $("calSeg").querySelector('[data-cal="lunar"]').textContent = u.calLunar;
    $("labY").textContent = u.y;
    $("labM").textContent = u.m;
    $("labD").textContent = u.d;
    $("lunarNote").textContent = u.lunarNote;
    $("lunarNote").hidden = state.cal !== "lunar";
    $("labHour").textContent = u.hour;
    $("hourNote").textContent = u.hourNote;
    $("labGender").textContent = u.gender;
    $("genderSeg").querySelector('[data-gender="male"]').textContent = u.male;
    $("genderSeg").querySelector('[data-gender="female"]').textContent = u.female;
    $("labFocus").textContent = u.focus;
    const f = u.focuses;
    $("focusChips").querySelector('[data-focus="money"]').textContent = f.money;
    $("focusChips").querySelector('[data-focus="career"]').textContent = f.career;
    $("focusChips").querySelector('[data-focus="love"]').textContent = f.love;
    $("focusChips").querySelector('[data-focus="health"]').textContent = f.health;
    $("submitBtn").textContent = state.analysis ? u.submitAgain : u.submit;
    $("footNote").textContent = u.disclaimer;

    const keepY = $("bY").value, keepM = $("bM").value, keepD = $("bD").value, keepT = $("bT").value;
    fillSelect($("bY"), 1930, 2026, u.y, keepY || 1995);
    fillSelect($("bM"), 1, 12, u.m, keepM || 1);
    fillDays(keepD);
    fillHours(keepT);
    if (keepD) { try { $("bD").value = keepD; } catch (e) {} }
    if (state.analysis) render(state.analysis);
  }

  function readInput() {
    const hv = $("bT").value;
    return {
      y: Number($("bY").value),
      m: Number($("bM").value),
      d: Number($("bD").value),
      cal: state.cal,
      hour: hv === "none" ? null : Number(hv) * 2,
      gender: state.gender,
      focus: state.focus
    };
  }

  function validLunar(input) {
    try { return !!window.Lunar.fromYmd(input.y, input.m, input.d); }
    catch (e) { return false; }
  }

  function submit() {
    if (state.busy) return;
    const u = P().ui;
    const err = $("formErr");
    err.textContent = "";
    const input = readInput();
    if (!input.y || !input.m || !input.d) { err.textContent = u.errDate; return; }
    const now = new Date();
    if (state.cal === "solar" && new Date(input.y, input.m - 1, input.d) >= now) { err.textContent = u.errFuture; return; }
    if (state.cal === "lunar" && !validLunar(input)) { err.textContent = u.errLunar; return; }

    state.busy = true;
    $("submitBtn").disabled = true;
    $("submitBtn").textContent = u.loading;
    setTimeout(function () {
      try {
        const A = CORE.build(input);
        state.analysis = A;
        render(A);
        $("submitBtn").textContent = u.submitAgain;
        const res = $("result");
        if (res && res.scrollIntoView) {
          setTimeout(function () { try { res.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 80);
        }
      } catch (e) {
        err.textContent = state.cal === "lunar" ? u.errLunar : u.errDate;
      } finally {
        state.busy = false;
        $("submitBtn").disabled = false;
        sync();
      }
    }, 30);
  }

  /* ---------------- 조각 ---------------- */
  function gaugeHTML(label, score, cls) {
    return '<div class="gauge' + (cls ? " " + cls : "") + '">' +
      '<div class="row"><b>' + esc(label) + '</b><em>' + score + (P().ui.score || "") + '</em></div>' +
      '<div class="bar"><i data-w="' + score + '"></i></div></div>';
  }

  function identHTML(A) {
    const u = P().ui;
    const dm = dmOf(A);
    const zodiac = fmt(u.zodiac || "{a}", { a: (P().animals[A.animal] || "") });
    const dateStr = A.solar.y + "." + A.solar.m + "." + A.solar.d;
    const calName = A.input.cal === "lunar" ? u.calLunar : u.calSolar;
    return '<div class="card ident">' +
      '<div class="ident-top">' +
      '<div><small>' + esc(u.dayMaster) + '</small><b>' + esc(dm.n) + " " + esc(dm.h) + '</b></div>' +
      '<div><small>' + esc(u.animal) + '</small><b>' + esc(zodiac) + '</b></div>' +
      '<div><small>' + esc(u.strength) + '</small><b>' + esc(P().strength[A.strength]) + '</b></div>' +
      '<div><small>' + esc(u.yong) + '</small><b>' + esc(elFull(A.yong)) + '</b></div>' +
      '<div><small>' + esc(calName) + '</small><b>' + dateStr + '</b></div>' +
      '</div>' +
      '<div class="pillars' + (A.pillars.length < 4 ? " n3" : "") + '">' +
      A.pillars.map(function (p) {
        const tg = p.pos === "일" ? tgName("일간") : tgName(p.ztg);
        return '<div class="pil' + (p.pos === "일" ? " me" : "") + '">' +
          '<div class="pos">' + esc((u.pos || {})[p.pos] || p.pos) + '</div>' +
          '<div class="gz">' + esc(p.gan + p.zhi) + '</div>' +
          '<div class="tg">' + esc(tg) + '</div></div>';
      }).join("") +
      '</div>' +
      (A.pillars.length < 4 ? '<p class="hint">' + esc(u.refNote) + '</p>' : "") +
      '</div>';
  }

  function headlineHTML(A) {
    const u = P().ui;
    const tg = tgOf(A);
    const dm = dmOf(A);
    const sa = P().strengthAdvice[A.strength];
    const themeText = state.lang === "en" ? tg.t.charAt(0).toLowerCase() + tg.t.slice(1) : tg.t;
    const lead = fmt(u.leadTpl, { nick: dm.nick, theme: themeText }) + " " + sa.b;
    const kws = (P().keywordsPool[A.yearTengod] || []).slice(0, 3);
    return '<div class="card headline">' +
      '<span class="tag">' + esc(u.freeTag) + '</span>' +
      '<h2>' + esc(tg.t) + '</h2>' +
      '<p class="lead">' + esc(lead) + '</p>' +
      '<div class="kws">' + kws.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + '</div>' +
      '</div>';
  }

  function scoresHTML(A) {
    const u = P().ui, s = A.scores;
    return '<div class="card">' +
      '<h3><span class="ico">✦</span>' + esc(u.scoresTitle) + '</h3>' +
      gaugeHTML(u.scoreNames.general, s.general, "is-score") +
      gaugeHTML(u.scoreNames.money, s.money) +
      gaugeHTML(u.scoreNames.work, s.work) +
      gaugeHTML(u.scoreNames.love, s.love) +
      gaugeHTML(u.scoreNames.health, s.health) +
      '</div>';
  }

  function elementsHTML(A) {
    const u = P().ui;
    const order = ["wood", "fire", "earth", "metal", "water"];
    return '<div class="card">' +
      '<h3><span class="ico">🌿</span>' + esc(u.elTitle) + '</h3>' +
      '<div class="elbars">' + order.map(function (k) {
        return '<div class="elbar"><span>' + esc(elName(k)) + '</span>' +
          '<div class="t"><i class="el-' + k + '" data-w="' + (A.pct[k] || 0) + '"></i></div>' +
          '<em>' + (A.pct[k] || 0) + '%</em></div>';
      }).join("") + '</div>' +
      '<p class="hint" style="margin-top:11px">' + esc(u.elNote) + '</p>' +
      '</div>';
  }

  function halfLevel(score) {
    return score >= 72 ? "high" : score >= 58 ? "mid" : score >= 46 ? "care" : "low";
  }

  function halvesHTML(A) {
    const u = P().ui, H = P().halves;
    const bestM = A.months[A.bestMonth - 1];
    const worstM = A.months[A.worstMonth - 1];
    const dirKey = A.halves.dir === "up" ? "dirUp" : A.halves.dir === "down" ? "dirDown" : "dirSame";
    const shapeKey = A.halves.dir === "up" ? "down" : A.halves.dir === "down" ? "up" : "same";
    return '<div class="card">' +
      '<h3><span class="ico">⚖️</span>' + esc(H.title) + '</h3>' +
      '<div class="halves">' +
      '<div class="half"><h4>' + esc(u.upper) + '</h4><div class="sc">' + A.halves.first + '<small>' + esc(u.score) + '</small></div>' +
      '<p>' + esc(lvName(halfLevel(A.halves.first))) + '</p></div>' +
      '<div class="half"><h4>' + esc(u.lower) + '</h4><div class="sc">' + A.halves.second + '<small>' + esc(u.score) + '</small></div>' +
      '<p>' + esc(lvName(halfLevel(A.halves.second))) + '</p></div>' +
      '</div>' +
      '<p class="note-line">' + fmt(H.avg, { a: A.halves.first, b: A.halves.second, dir: H[dirKey] }) + " " + esc(P().halvesText[shapeKey]) + '</p>' +
      '<p class="note-line">' + esc(H.best.split("{m}")[0]) + '<b>' + esc(monthName(bestM.i)) + '</b>' + esc(H.best.split("{m}")[1].split("{advice}")[0]) + esc(monthAdvice(bestM)) + '</p>' +
      '<p class="note-line">' + esc(H.care.split("{m}")[0]) + '<b>' + esc(monthName(worstM.i)) + '</b>' + esc(H.care.split("{m}")[1].split("{advice}")[0]) + esc(monthAdvice(worstM)) + '</p>' +
      '</div>';
  }

  function miniMonthHTML(A, i) {
    const m = A.months[i - 1];
    return '<div class="mmini">' +
      '<div class="mh"><b>' + esc(monthName(i)) + '</b><i>' + esc(m.gz) + '</i></div>' +
      '<div class="sc">' + m.score + '<small style="font-size:11px;color:var(--ink-dim)">' + esc(P().ui.score) + '</small></div>' +
      '<p>' + esc(monthAdvice(m)) + '</p></div>';
  }

  function previewHTML(A) {
    return '<div class="card">' +
      '<h3><span class="ico">🗓</span>' + esc(P().ui.preview) + '</h3>' +
      '<div class="mini-months">' + miniMonthHTML(A, 1) + miniMonthHTML(A, 2) + '</div>' +
      '</div>';
  }

  function actionsHTML() {
    const u = P().ui;
    return '<div class="actions">' +
      '<button class="btn-ghost" type="button" id="shareCardBtn">🖼 ' + esc(u.shareCard) + '</button>' +
      '<button class="btn-ghost" type="button" id="shareBtn">↗ ' + esc(u.shareBtn) + '</button>' +
      '</div>';
  }

  /* ---------------- 유료 콘텐츠 ---------------- */
  function monthsHTML(A) {
    const u = P().ui;
    return '<div class="card">' +
      '<h3><span class="ico">📅</span>' + esc(u.monthsTitle) + '</h3>' +
      '<p class="sub">' + esc(u.monthsSub) + '</p>' +
      '<div class="months">' + A.months.map(function (m) {
        const lucky = m.lucky.length ? m.lucky.map(function (d) { return d + (u.d || ""); }).join(", ") : u.none;
        const care = m.care.length ? m.care.map(function (d) { return d + (u.d || ""); }).join(", ") : u.none;
        return '<div class="month ' + m.lv.k + '">' +
          '<div class="mh"><b>' + esc(monthName(m.i)) + '</b><span class="gz">' + esc(m.gz) + '</span>' +
          '<span class="lv lv-' + m.lv.k + '">' + esc(lvName(m.lv.k)) + " " + m.score + '</span></div>' +
          '<div class="mbar"><i style="width:' + m.score + '%"></i></div>' +
          '<div class="lines">' +
          '<div><b>' + esc(u.luckyDays) + '</b>' + esc(lucky) + '</div>' +
          '<div><b>' + esc(u.careDays) + '</b>' + esc(care) + '</div>' +
          '</div>' +
          '<p class="adv">' + esc(monthAdvice(m)) + '</p>' +
          '</div>';
      }).join("") + '</div></div>';
  }

  function remedyLine(field, el, A) {
    const R = P().remedy || {};
    const e = P().el[el] || {};
    return fmt(R[field] || "", { el: elFull(el), color: e.color, dir: e.dir, weakFull: elFull(A.weakest) });
  }

  function fieldsHTML(A) {
    const u = P().ui, F = P().fields, s = A.scores;
    const jaeEl = KE_EL[A.dayEl];
    const gwanEl = INV_EL[A.dayEl];
    const spEl = A.gender === "male" ? KE_EL[A.dayEl] : INV_EL[A.dayEl];
    const maxP = Math.max(A.pct.wood, A.pct.fire, A.pct.earth, A.pct.metal, A.pct.water);
    const minP = Math.min(A.pct.wood, A.pct.fire, A.pct.earth, A.pct.metal, A.pct.water);
    const hlKey = A.chongCount && A.hapCount ? "hap" : A.chongCount ? "chong" : A.hapCount ? "hap" : "none";

    return '<div class="card">' +
      '<h3><span class="ico">🧭</span>' + esc(u.fieldsTitle) + '</h3>' +
      '<div class="fields">' + ["money", "work", "love", "health"].map(function (k) {
        const f = F[k];
        const sc = s[k];
        const band = sc >= 70 ? "high" : sc >= 50 ? "mid" : "low";
        let p1 = "", p2 = "", remedyEl = A.yong;

        if (k === "money") {
          p1 = fmt(f.p1, { el: elFull(jaeEl), pct: A.pct[jaeEl] || 0, body: (f.body || {})[A.strength] || "" });
          p2 = fmt(f.p2, { outcome: (f.outcome || {})[band] || "" }) + " " + remedyLine("money", A.yong, A);
        } else if (k === "work") {
          const gp = A.pct[gwanEl] || 0;
          p1 = fmt(f.p1, { el: elFull(gwanEl), pct: gp, body: (f.body || {})[gp < 10 ? "none" : A.strength] || "" });
          p2 = fmt(f.p2, { outcome: (f.outcome || {})[band] || "" }) + " " + remedyLine("work", A.yong, A);
        } else if (k === "love") {
          p1 = fmt(f.p1, { el: elFull(spEl), pct: A.pct[spEl] || 0, body: (f.body || {})[A.strength] || "" });
          p2 = fmt(f.p2, { outcome: (f.outcome || {})[band] || "", hl: (f.hl || {})[hlKey] || "" });
        } else {
          const noteKey = maxP >= 40 ? "over" : minP < 10 ? "under" : "ok";
          p1 = fmt(f.p1, {
            strong: elName(A.strongest), sp: A.pct[A.strongest] || 0,
            weak: elName(A.weakest), wp: A.pct[A.weakest] || 0,
            note: (f.note || {})[noteKey] || ""
          });
          p2 = fmt(f.p2, { outcome: (f.outcome || {})[band] || "" }) + " " + remedyLine("health", A.weakest, A);
        }
        const act = f.act[sc >= 70 ? "high" : "low"] || "";

        return '<div class="fld">' +
          '<h4><span>' + f.ico + '</span>' + esc(f.t) + '<span class="sc">' + sc + esc(u.score) + '</span></h4>' +
          '<p>' + esc(p1) + '</p>' +
          '<p>' + esc(p2) + '</p>' +
          '<div class="act">' + esc(act) + '</div>' +
          '</div>';
      }).join("") + '</div></div>';
  }

  function luckyHTML(A) {
    const u = P().ui;
    const L = A.lucky;
    const T = P().luckyTpl;
    return '<div class="card">' +
      '<h3><span class="ico">🍀</span>' + esc(u.luckyTitle) + '</h3>' +
      '<p class="sub">' + esc(u.luckySub) + '</p>' +
      '<div class="lucky">' +
      '<div class="lk"><small>' + esc(u.color) + '</small><b><i class="sw" style="background:' + L.hex + '"></i>' +
      esc(fmt(T.color, { c: (P().el[L.el] || {}).color || "" })) + '</b></div>' +
      '<div class="lk"><small>' + esc(u.number) + '</small><b>' + esc(fmt(T.number, { n: L.nums })) + '</b></div>' +
      '<div class="lk"><small>' + esc(u.dir) + '</small><b>' + esc(fmt(T.dir, { d: (P().el[L.el] || {}).dir || "" })) + '</b></div>' +
      '<div class="lk"><small>' + esc(u.benefactor) + '</small><b>' + esc(fmt(T.benefactor, { a: (P().animals[L.branch] || "") })) + '</b></div>' +
      '<div class="lk"><small>' + esc(u.worstMonth) + '</small><b>' + esc(fmt(T.worstMonth, { m: monthName(L.worstMonth) })) + '</b></div>' +
      '</div></div>';
  }

  function paidHTML(A) {
    const u = P().ui;
    return monthsHTML(A) + fieldsHTML(A) + luckyHTML(A) +
      '<div class="actions">' +
      '<button class="btn-ghost" type="button" id="copyBtn">📋 ' + esc(u.copy) + '</button>' +
      '<button class="btn-ghost" type="button" id="shareCardBtn2">🖼 ' + esc(u.shareCard) + '</button>' +
      '</div>';
  }

  /* ---------------- 렌더 ---------------- */
  function animateBars(root) {
    requestAnimationFrame(function () {
      Array.prototype.forEach.call(root.querySelectorAll("[data-w]"), function (i) {
        i.style.width = i.getAttribute("data-w") + "%";
      });
    });
  }

  function bindActions(root) {
    const shareBtn = $("shareBtn");
    if (shareBtn) shareBtn.addEventListener("click", shareResult);
    const sc1 = $("shareCardBtn");
    if (sc1) sc1.addEventListener("click", downloadCard);
    const copyBtn = $("copyBtn");
    if (copyBtn) copyBtn.addEventListener("click", copyReport);
    const sc2 = $("shareCardBtn2");
    if (sc2) sc2.addEventListener("click", downloadCard);
    const ob = $("copyOrderBtn");
    if (ob) ob.addEventListener("click", function () {
      const rec = window.FT_PRO && window.FT_PRO.purchase && window.FT_PRO.purchase();
      const id = rec && rec.orderId;
      if (!id) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(id).then(function () { toast(P().pay.copiedId); }, function () { toast(id); });
          return;
        }
      } catch (e) {}
      toast(id);
    });
  }

  function render(A) {
    const R = $("result");
    if (!R) return;
    R.hidden = false;
    R.innerHTML = identHTML(A) + headlineHTML(A) + scoresHTML(A) + elementsHTML(A) + halvesHTML(A) + previewHTML(A) + actionsHTML() +
      '<div id="paidZone"></div>' +
      '<p style="font-size:10.8px;color:var(--ink-dim);line-height:1.7;margin:4px 2px 0">' + esc(P().ui.disclaimer) + '</p>';

    if (window.FT_PRO && typeof window.FT_PRO.render === "function") {
      window.FT_PRO.render(A, $("paidZone"), {
        monthsHTML: monthsHTML,
        fieldsHTML: fieldsHTML,
        luckyHTML: luckyHTML,
        paidHTML: paidHTML
      });
    }
    bindActions(R);
    animateBars(R);
    sync();
  }

  /* ---------------- 텍스트 리포트 ---------------- */
  function plainReport(A) {
    const u = P().ui;
    const tg = tgOf(A);
    const dm = dmOf(A);
    const lines = [];
    lines.push("2027 " + u.heroTitle2);
    lines.push(dm.n + " (" + dm.nick + ") · " + P().strength[A.strength]);
    lines.push("");
    lines.push("[" + tg.t + "]");
    lines.push(P().strengthAdvice[A.strength].b);
    lines.push(u.kwTitle + ": " + (P().keywordsPool[A.yearTengod] || []).join(", "));
    lines.push("");
    lines.push(u.scoresTitle);
    ["general", "money", "work", "love", "health"].forEach(function (k) {
      lines.push("· " + u.scoreNames[k] + " " + A.scores[k]);
    });
    lines.push("");
    lines.push("─── " + u.monthsTitle + " ───");
    A.months.forEach(function (m) {
      lines.push(monthName(m.i) + " (" + m.gz + ") " + m.score + " · " + lvName(m.lv.k));
      lines.push("  " + u.luckyDays + ": " + (m.lucky.join(", ") || u.none) + " / " + u.careDays + ": " + (m.care.join(", ") || u.none));
      lines.push("  " + monthAdvice(m));
    });
    lines.push("");
    lines.push("─── " + u.fieldsTitle + " ───");
    ["money", "work", "love", "health"].forEach(function (k) {
      const f = P().fields[k];
      lines.push(f.ico + " " + f.t + " " + A.scores[k] + u.score);
    });
    lines.push("");
    lines.push("─── " + u.luckyTitle + " ───");
    lines.push(u.color + ": " + (P().el[A.lucky.el] || {}).color + " / " + u.number + ": " + A.lucky.nums +
      " / " + u.dir + ": " + (P().el[A.lucky.el] || {}).dir +
      " / " + u.benefactor + ": " + (P().animals[A.lucky.branch] || "") +
      " / " + u.worstMonth + ": " + monthName(A.lucky.worstMonth));
    lines.push("");
    lines.push(u.disclaimer);
    lines.push("https://ceptall.github.io/fortune-2027/");
    return lines.filter(function (l) { return l !== "" || true; }).join("\n");
  }

  function copyReport() {
    const A = state.analysis;
    if (!A) return;
    const text = plainReport(A);
    const done = function () { toast(P().ui.copied); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        return;
      }
    } catch (e) {}
    fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------- 요약 카드 ---------------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function wrapText(ctx, text, cx, y, maxW, lh) {
    const words = String(text).split(" ");
    let line = "";
    const lines = [];
    words.forEach(function (w) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    lines.forEach(function (l, i) { ctx.fillText(l, cx, y + i * lh); });
    return lines.length;
  }

  function drawCard(A) {
    const W = 1080, H = 1350;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const u = P().ui;
    const tg = tgOf(A);
    const dm = dmOf(A);
    const FONT = "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
    const SERIF = "'Nanum Myeongjo','Batang','Malgun Gothic',serif";

    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0b1120");
    g.addColorStop(0.55, "#121a2d");
    g.addColorStop(1, "#3a1020");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    const glow = x.createRadialGradient(W * 0.5, 200, 40, W * 0.5, 200, 640);
    glow.addColorStop(0, "rgba(217,184,120,.30)");
    glow.addColorStop(1, "rgba(217,184,120,0)");
    x.fillStyle = glow; x.fillRect(0, 0, W, 760);

    x.strokeStyle = "rgba(217,184,120,.45)"; x.lineWidth = 2;
    x.strokeRect(42, 42, W - 84, H - 84);

    x.textAlign = "center";
    x.fillStyle = "#e9d3a3";
    x.font = "700 34px " + FONT;
    x.fillText(u.heroTitle1, W / 2, 142);
    x.fillStyle = "rgba(233,211,163,.72)";
    x.font = "500 22px " + FONT;
    x.fillText(u.heroTitle2, W / 2, 184);

    x.fillStyle = "rgba(255,255,255,.12)";
    x.fillRect(W / 2 - 70, 216, 140, 1);

    x.fillStyle = "#fff";
    x.font = "700 64px " + SERIF;
    x.fillText(dm.n, W / 2, 322);
    x.fillStyle = "rgba(217,184,120,.95)";
    x.font = "500 26px " + FONT;
    x.fillText(dm.nick + " · " + P().strength[A.strength], W / 2, 364);

    x.fillStyle = "#f5ead2";
    x.font = "700 44px " + SERIF;
    wrapText(x, tg.t, W / 2, 456, W - 240, 58);

    const kws = (P().keywordsPool[A.yearTengod] || []).slice(0, 3);
    x.font = "700 24px " + FONT;
    const widths = kws.map(function (k) { return x.measureText(k).width + 46; });
    let total = widths.reduce(function (a, b) { return a + b; }, 0) + (kws.length - 1) * 14;
    let cx = W / 2 - total / 2;
    kws.forEach(function (k, i) {
      x.fillStyle = "rgba(217,184,120,.16)";
      roundRect(x, cx, 556, widths[i], 52, 26); x.fill();
      x.strokeStyle = "rgba(217,184,120,.5)"; x.lineWidth = 1.5;
      roundRect(x, cx, 556, widths[i], 52, 26); x.stroke();
      x.fillStyle = "#f0dda9";
      x.fillText(k, cx + widths[i] / 2, 592);
      cx += widths[i] + 14;
    });

    const rows = [
      [u.scoreNames.general, A.scores.general],
      [u.scoreNames.money, A.scores.money],
      [u.scoreNames.work, A.scores.work],
      [u.scoreNames.love, A.scores.love],
      [u.scoreNames.health, A.scores.health]
    ];
    let y = 700;
    rows.forEach(function (r) {
      x.textAlign = "left";
      x.fillStyle = "rgba(255,255,255,.84)";
      x.font = "600 26px " + FONT;
      x.fillText(r[0], 132, y);
      x.textAlign = "right";
      x.fillStyle = "#e9d3a3";
      x.font = "700 26px " + FONT;
      x.fillText(String(r[1]), W - 132, y);
      x.fillStyle = "rgba(255,255,255,.12)";
      roundRect(x, 132, y + 16, W - 264, 12, 6); x.fill();
      const grad = x.createLinearGradient(132, 0, W - 132, 0);
      grad.addColorStop(0, "#9a7742"); grad.addColorStop(1, "#efdcaa");
      x.fillStyle = grad;
      roundRect(x, 132, y + 16, (W - 264) * (r[1] / 100), 12, 6); x.fill();
      y += 84;
    });

    x.textAlign = "center";
    x.fillStyle = "rgba(255,255,255,.92)";
    x.font = "700 30px " + FONT;
    x.fillText(fmt(u.bestShort, { m: monthName(A.bestMonth), s: A.months[A.bestMonth - 1].score }), W / 2, 1204);
    x.fillStyle = "rgba(217,184,120,.9)";
    x.font = "600 23px " + FONT;
    x.fillText("ceptall.co.kr/fortune-2027", W / 2, 1264);

    return cv;
  }

  function downloadCard() {
    const A = state.analysis;
    if (!A) return;
    try {
      const cv = drawCard(A);
      cv.toBlob(function (blob) {
        if (!blob) { toast(P().ui.shareFail); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "2027-fortune-ceptall.png";
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, 1500);
        toast(P().ui.shareCard);
      }, "image/png");
    } catch (e) {
      toast(P().ui.shareFail);
    }
  }

  async function shareResult() {
    const A = state.analysis;
    if (!A) return;
    const shareText = "2027 정미년 신년운세 · " + tgOf(A).t + " — ceptall";
    const url = "https://ceptall.github.io/fortune-2027/";
    try {
      if (navigator.share) {
        let files = [];
        try {
          const cv = drawCard(A);
          const blob = await new Promise(function (res) { cv.toBlob(res, "image/png"); });
          if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], "fortune.png", { type: "image/png" })] })) {
            files = [new File([blob], "fortune.png", { type: "image/png" })];
          }
        } catch (e) {}
        await navigator.share(files.length
          ? { title: "2027 신년운세", text: shareText, url: url, files: files }
          : { title: "2027 신년운세", text: shareText, url: url });
        return;
      }
    } catch (e) {}
    fallbackCopy(shareText + " " + url, function () { toast(P().ui.copied); });
  }

  /* ---------------- 이벤트 ---------------- */
  function bind() {
    $("langBtn").addEventListener("click", function () {
      state.lang = state.lang === "ko" ? "en" : "ko";
      try { localStorage.setItem("ft2027_lang", state.lang); } catch (e) {}
      applyLang();
      sync();
    });
    $("calSeg").addEventListener("click", function (e) {
      const b = e.target.closest("[data-cal]");
      if (!b) return;
      state.cal = b.getAttribute("data-cal");
      Array.prototype.forEach.call($("calSeg").children, function (c) { c.classList.toggle("on", c === b); });
      $("lunarNote").hidden = state.cal !== "lunar";
      fillDays();
    });
    $("genderSeg").addEventListener("click", function (e) {
      const b = e.target.closest("[data-gender]");
      if (!b) return;
      state.gender = b.getAttribute("data-gender");
      Array.prototype.forEach.call($("genderSeg").children, function (c) { c.classList.toggle("on", c === b); });
    });
    $("focusChips").addEventListener("click", function (e) {
      const b = e.target.closest("[data-focus]");
      if (!b) return;
      state.focus = b.getAttribute("data-focus");
      Array.prototype.forEach.call($("focusChips").children, function (c) { c.classList.toggle("on", c === b); });
    });
    $("bY").addEventListener("change", function () { fillDays(); });
    $("bM").addEventListener("change", function () { fillDays(); });
    $("submitBtn").addEventListener("click", submit);

    window.addEventListener("resize", sync);
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { sync(); }).observe(document.body); } catch (e) {}
    }
    window.addEventListener("load", function () { setTimeout(sync, 60); });
  }

  function init() {
    fillSelect($("bY"), 1930, 2026, "년", 1995);
    fillSelect($("bM"), 1, 12, "월", 1);
    fillSelect($("bD"), 1, 31, "일", 1);
    fillHours("none");
    applyLang();
    bind();
    sync();
  }

  window.FT_APP = {
    render: render,
    plainReport: plainReport,
    copyReport: copyReport,
    share: shareResult,
    card: downloadCard,
    state: state
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
