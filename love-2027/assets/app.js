/* =========================================================
   2027 정미년 커플 궁합 — 화면
   ========================================================= */
(function (window, document) {
  "use strict";

  const TXT = window.FT_TEXT;
  const CORE = window.FT_CORE;
  const $ = function (id) { return document.getElementById(id); };

  const state = {
    lang: "ko",
    rel: "couple",
    a: { cal: "solar", gender: "male", hour: null, name: "" },
    b: { cal: "solar", gender: "female", hour: null, name: "" },
    analysis: null,
    busy: false
  };

  try {
    const saved = localStorage.getItem("lv2027_lang");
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
  function animalName(z) { return (P().animals || {})[z] || ""; }
  function monthName(i) { return P().ui.monthNames[i - 1]; }
  function nameA(A) { return A.a.name || P().ui.meTag; }
  function nameB(A) { return A.b.name || P().ui.partnerTag; }
  function dmOf(p) { return P().daymasters[p.ganKey || p.dayGan] || { n: p.dayGan, h: p.dayGan, nick: "", outer: "", inner: "", love: "", shadow: "", tip: "" }; }
  function monthAdvice(m) {
    const key = m.best ? "high" : m.care ? "care" : m.lv.k;
    const pack = P().months[key] || P().months.mid;
    return fmt(pack[Math.min(m.adviceIdx || 0, pack.length - 1)], { m: monthName(m.i) });
  }
  function bandOf(score) { return score >= 70 ? "high" : score >= 52 ? "mid" : "low"; }
  function evKey(k) {
    if (k === "hap") return "hap";
    if (k === "banhap") return "half";
    if (k === "chong") return "chong";
    if (k === "xing" || k === "hai" || k === "pa") return "bump";
    return "plain";
  }
  function tone(v) { return v > 0 ? "good" : v < 0 ? "bad" : "flat"; }

  /* 이름 뒤 조사(이/가, 은/는, 을/를, 와/과)를 받침에 맞춰 고친다 */
  const HANJA_BATCHIM = {
    "甲": true, "乙": true, "丙": true, "丁": true, "戊": false, "己": false,
    "庚": true, "辛": true, "壬": true, "癸": false,
    "子": false, "丑": true, "寅": true, "卯": false, "辰": true, "巳": false,
    "午": false, "未": false, "申": true, "酉": false, "戌": true, "亥": false
  };
  function hasBatchim(ch) {
    if (!ch) return false;
    if (Object.prototype.hasOwnProperty.call(HANJA_BATCHIM, ch)) return HANJA_BATCHIM[ch];
    const code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
    if (/[0-9]/.test(ch)) return true;
    return false;
  }
  function josaOf(name, pair) {
    const b = hasBatchim(String(name || "").slice(-1));
    if (pair === "가") return b ? "이" : "가";
    if (pair === "는") return b ? "은" : "는";
    if (pair === "를") return b ? "을" : "를";
    if (pair === "와") return b ? "과" : "와";
    return "";
  }
  function escapeRe(t) { return String(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function fixRo(text, chars) {
    if (state.lang !== "ko") return text;
    (chars || []).forEach(function (ch) {
      if (!ch) return;
      const re = escapeRe(ch);
      text = text.replace(new RegExp(re + "로", "g"), ch + (hasBatchim(ch) ? "으로" : "로"));
    });
    return text;
  }
  function fixJosa(text, names) {
    if (state.lang !== "ko") return text;
    (names || []).forEach(function (n) {
      if (!n || n.length < 1) return;
      const re = escapeRe(n);
      ["가", "는", "를", "와"].forEach(function (pair) {
        text = text.replace(new RegExp(re + pair, "g"), n + josaOf(n, pair));
      });
    });
    return text;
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
      try { window.parent.postMessage({ type: "ceptall-resize", height: Math.ceil(document.documentElement.scrollHeight) }, "*"); } catch (e) {}
    }
  }

  /* ---------------- 폼 ---------------- */
  function whoHTML(tag) {
    return '<fieldset class="who" data-p="' + tag + '">' +
      '<legend><b class="tagTxt"></b></legend>' +
      '<label class="field"><span class="nmLab"></span>' +
      '<input class="nm" type="text" maxlength="14" autocomplete="off" /></label>' +
      '<div class="seg seg-sm cal" role="group">' +
      '<button type="button" data-cal="solar" class="on"></button>' +
      '<button type="button" data-cal="lunar"></button></div>' +
      '<div class="date-row">' +
      '<label class="date-field"><span class="labY"></span><select class="y"></select></label>' +
      '<label class="date-field"><span class="labM"></span><select class="m"></select></label>' +
      '<label class="date-field"><span class="labD"></span><select class="d"></select></label></div>' +
      '<p class="hint lunarNote" hidden></p>' +
      '<label class="field"><span class="labHour"></span><select class="t"></select></label>' +
      '<div class="field"><span class="labGender"></span>' +
      '<div class="seg g" role="group">' +
      '<button type="button" data-gender="male" class="on"></button>' +
      '<button type="button" data-gender="female"></button></div></div>' +
      '</fieldset>';
  }

  function buildForm() {
    const pair = $("pair");
    if (!pair || pair.dataset.built === "1") return;
    pair.innerHTML = whoHTML("a") + '<div class="pair-heart" aria-hidden="true">♥</div>' + whoHTML("b");
    pair.dataset.built = "1";
    const defaults = { a: { y: 1995, m: 1, d: 1 }, b: { y: 1996, m: 1, d: 1 } };
    ["a", "b"].forEach(function (tag) {
      const box = pair.querySelector('[data-p="' + tag + '"]');
      if (!box) return;
      fillSelect(box.querySelector(".y"), 1930, 2010, "", defaults[tag].y);
      fillSelect(box.querySelector(".m"), 1, 12, "", defaults[tag].m);
      fillDays(box);
      box.querySelector(".d").value = String(defaults[tag].d);
    });
  }

  function fillSelect(sel, from, to, suffix, selected) {
    if (!sel) return;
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

  function fillDays(box) {
    if (!box) return;
    const tag = box.getAttribute("data-p");
    const y = Number(box.querySelector(".y").value) || 1995;
    const m = Number(box.querySelector(".m").value) || 1;
    const max = state[tag].cal === "lunar" ? 30 : daysIn(y, m);
    const cur = Number(box.querySelector(".d").value) || 1;
    const frag = document.createDocumentFragment();
    for (let d = 1; d <= max; d++) {
      const o = document.createElement("option");
      o.value = String(d);
      o.textContent = d + (P().ui.d || "");
      frag.appendChild(o);
    }
    const sel = box.querySelector(".d");
    sel.innerHTML = "";
    sel.appendChild(frag);
    sel.value = String(Math.min(cur, max));
  }

  function fillHours(box) {
    if (!box) return;
    const u = P().ui;
    const sel = box.querySelector(".t");
    const keep = sel.value;
    let html = '<option value="none">' + esc(u.hourUnknown) + "</option>";
    u.hours.forEach(function (h, i) { html += '<option value="' + i + '">' + esc(h) + "</option>"; });
    sel.innerHTML = html;
    sel.value = keep && keep !== "" ? keep : "none";
  }

  function applyLang() {
    const u = P().ui;
    document.documentElement.lang = state.lang === "en" ? "en" : "ko";
    document.title = P().meta.title + " | ceptall";
    $("langBtn").textContent = u.langBtn;
    $("heroMark").textContent = u.heroMark;
    $("h1a").textContent = u.heroTitle1;
    $("h1b").textContent = u.heroTitle2;
    $("heroSub").textContent = u.heroSub;
    $("heroBadges").innerHTML = u.badges.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("");
    $("formTitle").textContent = u.formTitle;
    $("formSub").textContent = u.formSub;
    $("relLabel").textContent = u.relLabel;
    const chips = $("relChips");
    ["crush", "couple", "married", "friend"].forEach(function (k) {
      const b = chips.querySelector('[data-rel="' + k + '"]');
      if (b) { b.textContent = u.rels[k]; b.classList.toggle("on", state.rel === k); }
    });

    ["a", "b"].forEach(function (tag) {
      const box = $("pair").querySelector('[data-p="' + tag + '"]');
      if (!box) return;
      const isA = tag === "a";
      box.querySelector(".tagTxt").textContent = isA ? u.meTag : u.partnerTag;
      box.querySelector(".nmLab").textContent = u.nameLabel;
      box.querySelector(".nm").placeholder = u.namePh;
      box.querySelector(".nm").value = state[tag].name || "";
      const cal = box.querySelector(".cal");
      cal.querySelector('[data-cal="solar"]').textContent = u.calSolar;
      cal.querySelector('[data-cal="lunar"]').textContent = u.calLunar;
      Array.prototype.forEach.call(cal.children, function (c) {
        c.classList.toggle("on", c.getAttribute("data-cal") === state[tag].cal);
      });
      box.querySelector(".labY").textContent = u.y;
      box.querySelector(".labM").textContent = u.m;
      box.querySelector(".labD").textContent = u.d;
      box.querySelector(".lunarNote").textContent = u.lunarNote;
      box.querySelector(".lunarNote").hidden = state[tag].cal !== "lunar";
      box.querySelector(".labHour").textContent = u.hour;
      box.querySelector(".labGender").textContent = u.gender;
      const gseg = box.querySelector(".g");
      gseg.querySelector('[data-gender="male"]').textContent = u.male;
      gseg.querySelector('[data-gender="female"]').textContent = u.female;
      Array.prototype.forEach.call(gseg.children, function (c) {
        c.classList.toggle("on", c.getAttribute("data-gender") === state[tag].gender);
      });
      const keepY = box.querySelector(".y").value;
      const keepM = box.querySelector(".m").value;
      const keepD = box.querySelector(".d").value;
      fillSelect(box.querySelector(".y"), 1930, 2010, u.y, keepY || (isA ? 1995 : 1996));
      fillSelect(box.querySelector(".m"), 1, 12, u.m, keepM || 1);
      fillDays(box);
      if (keepD) { try { box.querySelector(".d").value = keepD; } catch (e) {} }
      fillHours(box);
    });

    $("submitBtn").textContent = state.analysis ? u.submitAgain : u.submit;
    $("footNote").textContent = u.disclaimer;
    if (state.analysis) render(state.analysis);
  }

  function readPerson(tag) {
    const box = $("pair").querySelector('[data-p="' + tag + '"]');
    const hv = box.querySelector(".t").value;
    return {
      name: (box.querySelector(".nm").value || "").trim(),
      y: Number(box.querySelector(".y").value),
      m: Number(box.querySelector(".m").value),
      d: Number(box.querySelector(".d").value),
      cal: state[tag].cal,
      hour: hv === "none" ? null : Number(hv) * 2,
      gender: state[tag].gender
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
    const a = readPerson("a");
    const b = readPerson("b");
    if (!a.y || !a.m || !a.d || !b.y || !b.m || !b.d) { err.textContent = u.errDate; return; }
    const now = new Date();
    if (a.cal === "solar" && new Date(a.y, a.m - 1, a.d) >= now) { err.textContent = u.errFuture; return; }
    if (b.cal === "solar" && new Date(b.y, b.m - 1, b.d) >= now) { err.textContent = u.errFuture; return; }
    if (a.cal === "lunar" && !validLunar(a)) { err.textContent = u.errLunar; return; }
    if (b.cal === "lunar" && !validLunar(b)) { err.textContent = u.errLunar; return; }
    if (a.y === b.y && a.m === b.m && a.d === b.d && a.cal === b.cal) { err.textContent = u.errSamePerson; return; }

    state.busy = true;
    $("submitBtn").disabled = true;
    $("submitBtn").textContent = u.loading;
    setTimeout(function () {
      try {
        const A = CORE.build({ a: a, b: b, rel: state.rel });
        state.analysis = A;
        render(A);
        $("submitBtn").textContent = u.submitAgain;
        const res = $("result");
        if (res && res.scrollIntoView) {
          setTimeout(function () { try { res.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 80);
        }
      } catch (e) {
        err.textContent = (a.cal === "lunar" || b.cal === "lunar") ? u.errLunar : u.errDate;
      } finally {
        state.busy = false;
        $("submitBtn").disabled = false;
        sync();
      }
    }, 30);
  }

  /* ---------------- 조각 ---------------- */
  function ringHTML(score) {
    const u = P().ui;
    return '<div class="ring" style="--p:' + score + '">' +
      '<span class="rv">' + score + '<small>' + esc(u.scoreUnit) + '</small></span>' +
      '<span class="rl">' + esc(u.totalLabel) + '</span></div>';
  }

  function coupleHTML(A) {
    const u = P().ui;
    const dmA = dmOf(A.a), dmB = dmOf(A.b);
    const dateA = A.a.solar.y + "." + A.a.solar.m + "." + A.a.solar.d;
    const dateB = A.b.solar.y + "." + A.b.solar.m + "." + A.b.solar.d;
    return '<div class="card couple">' +
      '<div class="couple-top">' +
      '<div class="who-mini">' +
      '<small>' + esc(nameA(A)) + ' · ' + esc(u.dayMaster) + '</small>' +
      '<b>' + esc(dmA.n) + '</b><i>' + esc(dmA.nick) + '</i>' +
      '<span>' + esc(dateA) + '</span></div>' +
      ringHTML(A.score) +
      '<div class="who-mini right">' +
      '<small>' + esc(nameB(A)) + ' · ' + esc(u.dayMaster) + '</small>' +
      '<b>' + esc(dmB.n) + '</b><i>' + esc(dmB.nick) + '</i>' +
      '<span>' + esc(dateB) + '</span></div>' +
      '</div></div>';
  }

  function headlineHTML(A) {
    const u = P().ui;
    const lv = A.level.k;
    const lead = fmt(P().headline.tpl, {
      a: nameA(A), b: nameB(A),
      nickA: dmOf(A.a).nick, nickB: dmOf(A.b).nick,
      score: A.score + u.scoreUnit,
      lead: P().headline[lv] || P().headline.mid
    });
    return '<div class="card headline">' +
      '<span class="tag">' + esc(u.resultTag) + '</span>' +
      '<h2>' + A.keys.map(function (k) { return esc(P().keys[k] || k); }).join(" · ") + '</h2>' +
      '<p class="lead">' + esc(lead) + '</p>' +
      '<div class="kws">' +
      A.keys.map(function (k) { return "<span>" + esc(P().keys[k] || k) + "</span>"; }).join("") +
      '</div></div>';
  }

  function relNoteHTML(A) {
    const note = (P().relNote || {})[A.rel];
    if (!note) return "";
    return '<div class="card relnote">' +
      '<b>' + esc(note.t) + '</b>' +
      '<p>' + esc(note.d) + '</p></div>';
  }

  function gaugeHTML(label, score, desc, cls) {
    return '<div class="gauge' + (cls ? " " + cls : "") + '">' +
      '<div class="row"><b>' + esc(label) + '</b><em>' + score + (P().ui.score) + '</em></div>' +
      '<div class="bar"><i data-w="' + score + '"></i></div>' +
      '<p class="gdesc">' + esc(desc) + '</p></div>';
  }

  function gaugesHTML(A) {
    const u = P().ui, g = A.gauge;
    return '<div class="card">' +
      '<h3><span class="ico">💞</span>' + esc(u.gaugeTitle) + '</h3>' +
      gaugeHTML(u.gaugeNames.emotion, g.emotion, u.gaugeDesc.emotion, "is-score") +
      gaugeHTML(u.gaugeNames.talk, g.talk, u.gaugeDesc.talk) +
      gaugeHTML(u.gaugeNames.real, g.real, u.gaugeDesc.real) +
      gaugeHTML(u.gaugeNames.pace, g.pace, u.gaugeDesc.pace) +
      gaugeHTML(u.gaugeNames.lasting, g.lasting, u.gaugeDesc.lasting) +
      '</div>';
  }

  function relRow(label, text, sign, short) {
    return '<div class="relrow">' +
      '<div class="rh"><b>' + esc(label) + '</b>' +
      '<span class="chip ' + tone(sign) + '">' + esc(short) + '</span></div>' +
      '<p>' + esc(text) + '</p></div>';
  }

  function relsHTML(A) {
    const u = P().ui, R = A.rels, T = P().relTpl;
    const vars = { a: nameA(A), b: nameB(A), g1: A.a.dayGan, g2: A.b.dayGan, z1: A.a.dayZhi, z2: A.b.dayZhi, y1: animalName(A.a.yearZhi), y2: animalName(A.b.yearZhi) };
    const rows = [];
    rows.push(relRow(u.relNames.gan, fmt(T.gan[R.gan.k] || T.gan.none, vars), R.gan.v, P().relShort[R.gan.k]));
    rows.push(relRow(u.relNames.zhiDay, fmt(T.zhi[R.zhiDay.k] || T.zhi.none, vars), R.zhiDay.v, P().relShort[R.zhiDay.k]));
    rows.push(relRow(u.relNames.zhiYear, fmt(T.year[R.zhiYear.k] || T.year.none, vars), R.zhiYear.v, P().relShort[R.zhiYear.k]));
    const yl = A.yearScore >= 68 ? "high" : A.yearScore >= 55 ? "mid" : "low";
    rows.push(relRow(u.relNames.year + " · " + A.yearScore + (u.score || ""), P().yearTpl[yl], A.yearScore - 55, "2027"));
    return '<div class="card">' +
      '<h3><span class="ico">🪢</span>' + esc(u.relTitle) + '</h3>' +
      '<p class="sub">' + esc(u.relSub) + '</p>' + rows.join("") + '</div>';
  }

  function compHTML(A) {
    const u = P().ui, C = P().comp, items = [];
    A.comp.pairs.forEach(function (p) {
      const who = p.who === "a" ? nameA(A) : nameB(A);
      const by = p.by === "a" ? nameA(A) : nameB(A);
      items.push(fmt(C.need, { by: by, el: elName(p.el), pct: p.pct, who: who, trait: P().el[p.el].trait }));
    });
    if (!items.length) {
      const el = A.sharedEl;
      const sum = (A.a.pct[el] || 0) + (A.b.pct[el] || 0);
      if (sum >= 70) {
        items.push(fmt(C.strong, { el: elName(el), trait: P().el[el].trait }));
      } else {
        items.push(fmt(C.both, { el: elName(el), pa: A.a.pct[el] || 0, pb: A.b.pct[el] || 0, trait: P().el[el].trait }));
      }
    }
    if (A.b.dayEl === A.a.yong || A.b.strongest === A.a.yong) {
      items.push(fmt(C.yongA, { a: nameA(A), b: nameB(A), g2: A.b.dayGan, yong: elFull(A.a.yong) }));
    }
    if (A.a.dayEl === A.b.yong || A.a.strongest === A.b.yong) {
      items.push(fmt(C.yongB, { a: nameA(A), b: nameB(A), g1: A.a.dayGan, yong: elFull(A.b.yong) }));
    }
    const diff = ["wood", "fire", "earth", "metal", "water"].reduce(function (s, k) {
      return s + Math.abs((A.a.pct[k] || 0) - (A.b.pct[k] || 0));
    }, 0);
    if (diff <= 24 && items.length < 3) items.push(C.similar);
    return '<div class="card">' +
      '<h3><span class="ico">🌿</span>' + esc(u.compTitle) + '</h3>' +
      '<p class="sub">' + esc(u.compSub) + '</p>' +
      items.map(function (t) { return '<p class="note-line">' + esc(t) + '</p>'; }).join("") +
      elBarsHTML(A) + '</div>';
  }

  function elBarsHTML(A) {
    const order = ["wood", "fire", "earth", "metal", "water"];
    return '<div class="elbars">' + order.map(function (k) {
      const a = A.a.pct[k] || 0, b = A.b.pct[k] || 0;
      return '<div class="elbar"><span>' + esc(elName(k)) + '</span>' +
        '<div class="t"><i class="el-' + k + '" data-w="' + a + '"></i></div>' +
        '<em>' + a + '/' + b + '%</em></div>';
    }).join("") + '</div>';
  }

  function whoCardHTML(p, label) {
    const u = P().ui;
    const dm = dmOf(p);
    return '<div class="pcard">' +
      '<div class="phead"><b>' + esc(p.name || label) + '</b><span>' + esc(dm.n) + ' · ' + esc(dm.nick) + '</span></div>' +
      '<div class="pillars' + (p.pillars.length < 4 ? " n3" : "") + '">' +
      p.pillars.map(function (x) {
        return '<div class="pil' + (x.pos === "일" ? " me" : "") + '">' +
          '<div class="pos">' + esc((u.pos || {})[x.pos] || x.pos) + '</div>' +
          '<div class="gz">' + esc(x.gan + x.zhi) + '</div>' +
          '<div class="tg">' + esc((P().tgNames || {})[x.ztg] || x.ztg || "") + '</div></div>';
      }).join("") +
      '</div>' +
      '<div class="pmeta">' +
      '<div><small>' + esc(u.animal) + '</small><b>' + esc(animalName(p.animal)) + '</b></div>' +
      '<div><small>' + esc(u.strength) + '</small><b>' + esc(P().strength[p.strength]) + '</b></div>' +
      '<div><small>' + esc(u.yong) + '</small><b>' + esc(elFull(p.yong)) + '</b></div>' +
      '</div></div>';
  }

  function whosHTML(A) {
    const u = P().ui;
    return '<div class="card">' +
      '<h3><span class="ico">🀄</span>' + esc(u.whoTitle) + '</h3>' +
      '<div class="pcards">' + whoCardHTML(A.a, u.meTag) + whoCardHTML(A.b, u.partnerTag) + '</div>' +
      '</div>';
  }

  function actionsHTML(free) {
    const u = P().ui;
    return '<div class="actions">' +
      '<button class="btn-ghost" type="button" id="cardBtn">🖼 ' + esc(u.shareCard) + '</button>' +
      '<button class="btn-ghost" type="button" id="shareBtn">↗ ' + esc(u.shareBtn) + '</button>' +
      '</div>';
  }

  function bannerHTML() {
    const u = P().ui;
    return '<div class="card banner">' +
      '<b>' + esc(u.bannerTitle) + '</b>' +
      '<p>' + esc(u.bannerText) + '</p>' +
      '<a class="banner-btn" href="https://ceptall.co.kr/fortune-2027/" target="_blank" rel="noopener">' + esc(u.bannerBtn) + ' →</a>' +
      '</div>';
  }

  /* ---------------- 유료 콘텐츠 ---------------- */
  function monthsHTML(A) {
    const u = P().ui;
    return '<div class="card">' +
      '<h3><span class="ico">📅</span>' + esc(u.monthsTitle) + '</h3>' +
      '<p class="sub">' + esc(u.monthsSub) + '</p>' +
      '<div class="mhl">' +
      '<span>' + esc(fmt(u.bestLine, { m: monthName(A.bestMonth) })) + '</span>' +
      '<span>' + esc(fmt(u.confessLine, { m: monthName(A.confessMonth) })) + '</span>' +
      '<span>' + esc(fmt(u.careLine, { m: monthName(A.worstMonth) })) + '</span>' +
      '</div>' +
      '<div class="months">' + A.months.map(function (m) {
        return '<div class="month ' + m.lv.k + (m.best ? " is-best" : "") + '">' +
          '<div class="mh"><b>' + esc(monthName(m.i)) + '</b><span class="gz">' + esc(m.gz) + '</span>' +
          '<span class="lv lv-' + m.lv.k + '">' + m.score + '</span></div>' +
          '<div class="mbar"><i style="width:' + m.score + '%"></i></div>' +
          '<div class="tags">' +
          (m.best ? '<span class="tg-best">' + esc(u.bestTag) + '</span>' : "") +
          (m.confess ? '<span class="tg-confess">' + esc(u.confessTag) + '</span>' : "") +
          (m.care ? '<span class="tg-care">' + esc(u.careTag) + '</span>' : "") +
          '</div>' +
          '<p class="adv">' + esc(monthAdvice(m)) + '</p></div>';
      }).join("") + '</div></div>';
  }

  function mindHTML(A) {
    const u = P().ui;
    const p = A.b;
    const dm = dmOf(p);
    return '<div class="card">' +
      '<h3><span class="ico">💭</span>' + esc(u.mindTitle) + '</h3>' +
      '<p class="sub">' + esc(fmt(u.mindSub, { b: nameB(A) })) + '</p>' +
      '<div class="mind">' +
      '<div class="mblock"><small>' + esc(u.mindOuter) + '</small><p>' + esc(dm.outer) + '</p></div>' +
      '<div class="mblock"><small>' + esc(u.mindInner) + '</small><p>' + esc(dm.inner) + '</p></div>' +
      '<div class="mblock"><small>' + esc(u.mindLove) + '</small><p>' + esc(dm.love) + '</p></div>' +
      '<div class="mblock"><small>' + esc(u.mindShadow) + '</small><p>' + esc(dm.shadow) + '</p></div>' +
      '</div>' +
      '<div class="act"><b>' + esc(u.mindTip) + '</b><p>' + esc(dm.tip) + '</p></div>' +
      '</div>';
  }

  function triggersHTML(A) {
    const u = P().ui;
    return '<div class="card">' +
      '<h3><span class="ico">⚡</span>' + esc(u.triggerTitle) + '</h3>' +
      '<p class="sub">' + esc(u.triggerSub) + '</p>' +
      A.triggers.map(function (k) {
        const t = P().trigger[k];
        if (!t) return "";
        return '<div class="trg"><h4>' + esc(t.t) + '</h4><p>' + esc(t.d) + '</p>' +
          '<div class="act"><b>' + esc(u.triggerFix) + '</b><p>' + esc(t.fix) + '</p></div></div>';
      }).join("") +
      '</div>';
  }

  function evKeyGan(k) {
    if (k === "hap") return "hap";
    if (k === "chong") return "chong";
    if (k === "a2b" || k === "b2a") return "flow";
    if (k === "akeb" || k === "bkea") return "bump";
    return "plain";
  }

  function evForField(A, field) {
    const evT = (P().evByField || {})[field] || P().evTpl;
    let key;
    if (field === "love") key = evKey(A.rels.zhiDay.k);
    else if (field === "talk") key = evKeyGan(A.rels.gan.k);
    else if (field === "real") key = evKey(A.rels.zhiYear.k);
    else key = "plain";
    return fmt(evT, {
      a: nameA(A), b: nameB(A),
      yearWord: P().evYear[A.yearScore >= 68 ? "high" : A.yearScore >= 55 ? "mid" : "low"],
      z1: A.a.dayZhi, z2: A.b.dayZhi, g1: A.a.dayGan, g2: A.b.dayGan,
      y1: animalName(A.a.yearZhi), y2: animalName(A.b.yearZhi),
      ev: P().evPhrase[key]
    });
  }

  function reportsHTML(A) {
    const u = P().ui;
    const map = { love: A.gauge.emotion, talk: A.gauge.talk, real: A.gauge.real, long: A.gauge.lasting };
    return '<div class="card">' +
      '<h3><span class="ico">📜</span>' + esc(u.reportTitle) + '</h3>' +
      '<p class="sub">' + esc(u.reportSub) + '</p>' +
      ['love', "talk", "real", "long"].map(function (k) {
        const R = P().report[k];
        const sc = map[k];
        const band = bandOf(sc);
        return '<div class="fld">' +
          '<h4><span>' + R.ico + '</span>' + esc(R.t) + '<span class="sc">' + sc + esc(u.score) + '</span></h4>' +
          '<p>' + esc(R.band[band]) + '</p>' +
          '<p class="ev">' + esc(evForField(A, k)) + '</p>' +
          '<div class="act">' + esc(R.act[band]) + '</div></div>';
      }).join("") + '</div>';
  }

  function recipeHTML(A) {
    const u = P().ui, R = P().recipe, el = A.luckyEl;
    const e = P().el[el] || {};
    const t0 = P().trigger[A.triggers[0]] || P().trigger.routine;
    const pool = (P().datePool[el] || []).slice(0, 3);
    const dates = pool.length ? pool : R.dates.map(function (d) { return fmt(d, { place: e.place, el: elName(el) }); });
    return '<div class="card">' +
      '<h3><span class="ico">🍀</span>' + esc(u.recipeTitle) + '</h3>' +
      '<p class="sub">' + esc(u.recipeSub) + '</p>' +
      '<div class="lucky">' +
      '<div class="lk"><small>' + esc(u.rColor) + '</small><b><i class="sw" style="background:' + (CORE.constants.EL_HEX[el] || "#fff") + '"></i>' + esc(e.color || "") + '</b>' +
      '<p>' + esc(fmt(R.color, { el: elName(el), color: e.color || "" })) + '</p></div>' +
      '<div class="lk"><small>' + esc(u.rPlace) + '</small><b>' + esc(elName(el)) + '</b>' +
      '<p>' + esc(fmt(R.place, { el: elFull(el), place: e.place || "" })) + '</p></div>' +
      '</div>' +
      '<div class="act"><b>' + esc(u.rTalk) + '</b><p>' + esc(fmt(R.talk, { fix: t0.fix })) + '</p></div>' +
      '<h4 class="sub-h">' + esc(u.rDates) + '</h4><ul class="plist">' +
      dates.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul>' +
      '<h4 class="sub-h">' + esc(u.rAvoid) + '</h4><ul class="plist avoid">' +
      A.triggers.slice(0, 2).map(function (k) {
        const t = P().trigger[k];
        return t ? "<li>" + esc(t.avoid) + "</li>" : "";
      }).join("") + '</ul>' +
      '</div>';
  }

  function paidHTML(A) {
    const u = P().ui;
    return monthsHTML(A) + mindHTML(A) + triggersHTML(A) + reportsHTML(A) + recipeHTML(A) +
      '<div class="actions"><button class="btn-ghost" type="button" id="copyBtn">📋 ' + esc(u.copy) + '</button></div>';
  }

  /* ---------------- 렌더 ---------------- */
  function animateBars(root) {
    requestAnimationFrame(function () {
      Array.prototype.forEach.call(root.querySelectorAll("[data-w]"), function (i) {
        i.style.width = i.getAttribute("data-w") + "%";
      });
    });
  }

  function on(el, fn) {
    if (!el || el.dataset.lvBound === "1") return;
    el.dataset.lvBound = "1";
    el.addEventListener("click", fn);
  }

  function bindActions() {
    on($("cardBtn"), downloadCard);
    on($("cardBtn2"), downloadCard);
    on($("shareBtn"), shareResult);
    on($("copyBtn"), copyReport);
    on($("copyOrderBtn"), function () {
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
    const html = coupleHTML(A) + headlineHTML(A) + relNoteHTML(A) + gaugesHTML(A) + relsHTML(A) + compHTML(A) + whosHTML(A) +
      actionsHTML() + bannerHTML() +
      '<div id="paidZone"></div>' +
      '<p class="fine">' + esc(P().ui.disclaimer) + '</p>';
    R.innerHTML = fixRo(fixJosa(html, [nameA(A), nameB(A)]), [A.a.dayGan, A.b.dayGan]);

    if (window.FT_PRO && typeof window.FT_PRO.render === "function") {
      window.FT_PRO.render(A, $("paidZone"), { paidHTML: paidHTML });
    }
    bindActions();
    animateBars(R);
    sync();
  }

  /* ---------------- 텍스트 리포트 ---------------- */
  function plainReport(A) {
    const u = P().ui;
    const lines = [];
    lines.push("2027 " + u.heroTitle2);
    lines.push(nameA(A) + " (" + dmOf(A.a).n + ") · " + nameB(A) + " (" + dmOf(A.b).n + ")");
    lines.push(u.totalLabel + ": " + A.score + (u.scoreUnit || "") + " / 100");
    lines.push(u.keysTitle + ": " + A.keys.map(function (k) { return P().keys[k] || k; }).join(", "));
    lines.push("");
    lines.push("── " + u.gaugeTitle + " ──");
    ["emotion", "talk", "real", "pace", "lasting"].forEach(function (k) {
      lines.push("· " + u.gaugeNames[k] + " " + A.gauge[k]);
    });
    lines.push("");
    lines.push("── " + u.relTitle + " ──");
    const vars = { a: nameA(A), b: nameB(A), g1: A.a.dayGan, g2: A.b.dayGan, z1: A.a.dayZhi, z2: A.b.dayZhi, y1: animalName(A.a.yearZhi), y2: animalName(A.b.yearZhi) };
    lines.push(fmt(P().relTpl.gan[A.rels.gan.k] || P().relTpl.gan.none, vars));
    lines.push(fmt(P().relTpl.zhi[A.rels.zhiDay.k] || P().relTpl.zhi.none, vars));
    lines.push(fmt(P().relTpl.year[A.rels.zhiYear.k] || P().relTpl.year.none, vars));
    lines.push("");
    lines.push("── " + u.compTitle + " ──");
    lines.push(P().comp.lead);
    A.comp.pairs.forEach(function (p) {
      lines.push(fmt(P().comp.need, {
        by: p.by === "a" ? nameA(A) : nameB(A), who: p.who === "a" ? nameA(A) : nameB(A),
        el: elName(p.el), pct: p.pct, trait: P().el[p.el].trait
      }));
    });
    lines.push("");
    lines.push("── " + u.monthsTitle + " ──");
    A.months.forEach(function (m) {
      lines.push(monthName(m.i) + " (" + m.gz + ") " + m.score + (m.best ? " ★" : "") + (m.confess ? " ♥" : "") + (m.care ? " !" : ""));
      lines.push("  " + monthAdvice(m));
    });
    lines.push("");
    lines.push("── " + u.mindTitle + " ──");
    const dm = dmOf(A.b);
    lines.push(u.mindOuter + ": " + dm.outer);
    lines.push(u.mindInner + ": " + dm.inner);
    lines.push(u.mindLove + ": " + dm.love);
    lines.push(u.mindShadow + ": " + dm.shadow);
    lines.push(u.mindTip + ": " + dm.tip);
    lines.push("");
    lines.push("── " + u.triggerTitle + " ──");
    A.triggers.forEach(function (k) {
      const t = P().trigger[k];
      if (t) lines.push("· " + t.t + " — " + t.fix);
    });
    lines.push("");
    lines.push("── " + u.reportTitle + " ──");
    const map = { love: A.gauge.emotion, talk: A.gauge.talk, real: A.gauge.real, long: A.gauge.lasting };
    ["love", "talk", "real", "long"].forEach(function (k) {
      const R = P().report[k];
      const band = bandOf(map[k]);
      lines.push(R.ico + " " + R.t + " " + map[k]);
      lines.push("  " + R.band[band]);
      lines.push("  " + R.act[band]);
    });
    lines.push("");
    lines.push("── " + u.recipeTitle + " ──");
    const e = P().el[A.luckyEl] || {};
    lines.push(u.rColor + ": " + (e.color || ""));
    lines.push(u.rPlace + ": " + (e.place || ""));
    lines.push(u.rTalk + ": " + ((P().trigger[A.triggers[0]] || {}).fix || ""));
    lines.push(u.rAvoid + ": " + A.triggers.slice(0, 2).map(function (k) { return (P().trigger[k] || {}).avoid || ""; }).join(" / "));
    lines.push("");
    lines.push(u.disclaimer);
    lines.push("https://ceptall.co.kr/love-2027/");
    return fixRo(fixJosa(lines.join("\n"), [nameA(A), nameB(A)]), [A.a.dayGan, A.b.dayGan]);
  }

  function copyText(text, done) {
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

  function copyReport() {
    const A = state.analysis;
    if (!A) return;
    copyText(plainReport(A), function () { toast(P().ui.copied); });
  }

  function shareText(A) {
    return fmt(P().shareTpl, {
      score: A.score + (P().ui.scoreUnit || ""),
      keys: A.keys.map(function (k) { return P().keys[k] || k; }).join(" · ")
    });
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

  function drawCard(A) {
    const W = 1080, H = 1350;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const x = cv.getContext("2d");
    const u = P().ui;
    const FONT = "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
    const SERIF = "'Nanum Myeongjo','Batang','Malgun Gothic',serif";

    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#150b13");
    g.addColorStop(0.55, "#24101c");
    g.addColorStop(1, "#3a1526");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    const glow = x.createRadialGradient(W * 0.5, 240, 40, W * 0.5, 240, 620);
    glow.addColorStop(0, "rgba(240,139,124,.30)");
    glow.addColorStop(1, "rgba(240,139,124,0)");
    x.fillStyle = glow; x.fillRect(0, 0, W, 780);

    x.strokeStyle = "rgba(232,184,158,.42)"; x.lineWidth = 2;
    x.strokeRect(42, 42, W - 84, H - 84);

    x.textAlign = "center";
    x.fillStyle = "#f0c9b4";
    x.font = "700 30px " + FONT;
    x.fillText(P().card.topKicker, W / 2, 138);

    x.fillStyle = "#fff";
    x.font = "700 54px " + SERIF;
    x.fillText(nameA(A) + "  " + P().card.heart + "  " + nameB(A), W / 2, 226);

    x.fillStyle = "rgba(255,235,226,.62)";
    x.font = "500 22px " + FONT;
    x.fillText(P().card.since, W / 2, 268);

    x.fillStyle = "rgba(255,255,255,.12)";
    x.fillRect(W / 2 - 80, 300, 160, 1);

    x.fillStyle = "#fff";
    x.font = "700 150px " + FONT;
    x.fillText(String(A.score), W / 2 - 18, 452);
    x.fillStyle = "rgba(240,201,180,.9)";
    x.font = "700 44px " + FONT;
    x.fillText(u.scoreUnit || "", W / 2 + 92, 452);
    x.fillStyle = "rgba(255,235,226,.72)";
    x.font = "600 24px " + FONT;
    x.fillText(u.totalLabel, W / 2, 494);

    const kws = A.keys.map(function (k) { return P().keys[k] || k; });
    x.font = "700 24px " + FONT;
    const widths = kws.map(function (k) { return x.measureText(k).width + 48; });
    const total = widths.reduce(function (a, b) { return a + b; }, 0) + (kws.length - 1) * 14;
    let cx = W / 2 - total / 2;
    kws.forEach(function (k, i) {
      x.fillStyle = "rgba(240,139,124,.18)";
      roundRect(x, cx, 536, widths[i], 52, 26); x.fill();
      x.strokeStyle = "rgba(240,139,124,.55)"; x.lineWidth = 1.5;
      roundRect(x, cx, 536, widths[i], 52, 26); x.stroke();
      x.fillStyle = "#ffd9c9";
      x.fillText(k, cx + widths[i] / 2, 572);
      cx += widths[i] + 14;
    });

    const rows = [
      [u.gaugeNames.emotion, A.gauge.emotion],
      [u.gaugeNames.talk, A.gauge.talk],
      [u.gaugeNames.real, A.gauge.real],
      [u.gaugeNames.pace, A.gauge.pace],
      [u.gaugeNames.lasting, A.gauge.lasting]
    ];
    let y = 682;
    rows.forEach(function (r) {
      x.textAlign = "left";
      x.fillStyle = "rgba(255,255,255,.86)";
      x.font = "600 26px " + FONT;
      x.fillText(r[0], 132, y);
      x.textAlign = "right";
      x.fillStyle = "#f0c9b4";
      x.font = "700 26px " + FONT;
      x.fillText(String(r[1]), W - 132, y);
      x.fillStyle = "rgba(255,255,255,.12)";
      roundRect(x, 132, y + 16, W - 264, 12, 6); x.fill();
      const grad = x.createLinearGradient(132, 0, W - 132, 0);
      grad.addColorStop(0, "#a85a52"); grad.addColorStop(1, "#ffd2bd");
      x.fillStyle = grad;
      roundRect(x, 132, y + 16, (W - 264) * (r[1] / 100), 12, 6); x.fill();
      y += 82;
    });

    x.textAlign = "center";
    x.fillStyle = "rgba(255,255,255,.9)";
    x.font = "700 30px " + FONT;
    x.fillText(fmt(u.bestLine, { m: monthName(A.bestMonth) }), W / 2, 1186);
    x.fillStyle = "rgba(240,201,180,.9)";
    x.font = "600 23px " + FONT;
    x.fillText(P().card.footer, W / 2, 1252);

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
        a.download = "2027-love-ceptall.png";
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
    const text = shareText(A);
    const url = "https://ceptall.co.kr/love-2027/";
    try {
      if (navigator.share) {
        let files = [];
        try {
          const cv = drawCard(A);
          const blob = await new Promise(function (res) { cv.toBlob(res, "image/png"); });
          if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], "love.png", { type: "image/png" })] })) {
            files = [new File([blob], "love.png", { type: "image/png" })];
          }
        } catch (e) {}
        await navigator.share(files.length
          ? { title: P().ui.heroTitle2, text: text, url: url, files: files }
          : { title: P().ui.heroTitle2, text: text, url: url });
        return;
      }
    } catch (e) {}
    copyText(text + " " + url, function () { toast(P().ui.copied); });
  }

  /* ---------------- 이벤트 ---------------- */
  function bind() {
    $("langBtn").addEventListener("click", function () {
      state.lang = state.lang === "ko" ? "en" : "ko";
      try { localStorage.setItem("lv2027_lang", state.lang); } catch (e) {}
      applyLang();
      sync();
    });

    $("relChips").addEventListener("click", function (e) {
      const b = e.target.closest("[data-rel]");
      if (!b) return;
      state.rel = b.getAttribute("data-rel");
      Array.prototype.forEach.call($("relChips").children, function (c) { c.classList.toggle("on", c === b); });
    });

    $("pair").addEventListener("click", function (e) {
      const calBtn = e.target.closest("[data-cal]");
      if (calBtn) {
        const box = calBtn.closest("[data-p]");
        const tag = box.getAttribute("data-p");
        state[tag].cal = calBtn.getAttribute("data-cal");
        Array.prototype.forEach.call(box.querySelector(".cal").children, function (c) { c.classList.toggle("on", c === calBtn); });
        box.querySelector(".lunarNote").hidden = state[tag].cal !== "lunar";
        fillDays(box);
        return;
      }
      const gBtn = e.target.closest("[data-gender]");
      if (gBtn) {
        const box = gBtn.closest("[data-p]");
        const tag = box.getAttribute("data-p");
        state[tag].gender = gBtn.getAttribute("data-gender");
        Array.prototype.forEach.call(box.querySelector(".g").children, function (c) { c.classList.toggle("on", c === gBtn); });
      }
    });

    $("pair").addEventListener("change", function (e) {
      const t = e.target;
      if (t.classList.contains("y") || t.classList.contains("m")) {
        fillDays(t.closest("[data-p]"));
      }
      if (t.classList.contains("nm")) {
        const box = t.closest("[data-p]");
        state[box.getAttribute("data-p")].name = t.value.trim();
      }
    });

    $("submitBtn").addEventListener("click", submit);

    window.addEventListener("resize", sync);
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { sync(); }).observe(document.body); } catch (e) {}
    }
    window.addEventListener("load", function () { setTimeout(sync, 60); });
  }

  function init() {
    buildForm();
    applyLang();
    bind();
    sync();
  }

  window.FT_APP = {
    render: render,
    bindPaid: bindActions,
    plainReport: plainReport,
    copyReport: copyReport,
    state: state
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
