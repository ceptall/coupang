/* =========================================================
   2027 정미년 신년운세 — 계산 엔진 (만세력 · 월별 · 럭키)
   lunar-javascript 로 양력·음력 변환과 사주팔자를 계산한다.
   ========================================================= */
(function (window) {
  "use strict";

  const GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  const GAN_KEY = { 甲: "갑", 乙: "을", 丙: "병", 丁: "정", 戊: "무", 己: "기", 庚: "경", 辛: "신", 壬: "임", 癸: "계" };
  const ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  const GAN_EL = { 甲: "wood", 乙: "wood", 丙: "fire", 丁: "fire", 戊: "earth", 己: "earth", 庚: "metal", 辛: "metal", 壬: "water", 癸: "water" };
  const GAN_YANG = { 甲: 1, 乙: 0, 丙: 1, 丁: 0, 戊: 1, 己: 0, 庚: 1, 辛: 0, 壬: 1, 癸: 0 };
  const ZHI_EL = { 子: "water", 丑: "earth", 寅: "wood", 卯: "wood", 辰: "earth", 巳: "fire", 午: "fire", 未: "earth", 申: "metal", 酉: "metal", 戌: "earth", 亥: "water" };
  const ZHI_YANG = { 子: 1, 丑: 0, 寅: 1, 卯: 0, 辰: 1, 巳: 0, 午: 1, 未: 0, 申: 1, 酉: 0, 戌: 1, 亥: 0 };
  const ELS = ["wood", "fire", "earth", "metal", "water"];
  const SHENG = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" }; // A → B (A가 B를 생)
  const GEN = { fire: "wood", earth: "fire", metal: "earth", water: "metal", wood: "water" }; // B → A (B가 A를 생)
  const KE = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" }; // A가 B를 극
  const INV_KE = { earth: "wood", water: "earth", fire: "water", metal: "fire", wood: "metal" }; // B가 A를 극
  const CHONG = { 子: "午", 午: "子", 丑: "未", 未: "丑", 寅: "申", 申: "寅", 卯: "酉", 酉: "卯", 辰: "戌", 戌: "辰", 巳: "亥", 亥: "巳" };
  const HAP = { 子: "丑", 丑: "子", 寅: "亥", 亥: "寅", 卯: "戌", 戌: "卯", 辰: "酉", 酉: "辰", 巳: "申", 申: "巳", 午: "未", 未: "午" };

  const EL_HEX = { wood: "#4f9d69", fire: "#d24b3f", earth: "#c9a227", metal: "#d5dce6", water: "#3a5a8c" };
  const EL_NUMS = { wood: "3 · 8", fire: "2 · 7", earth: "5 · 10", metal: "4 · 9", water: "1 · 6" };
  const EL_BRANCH = { wood: "寅", fire: "午", earth: "丑", metal: "申", water: "子" };
  const YEAR = 2027;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 십성 ---------- */
  function tenGod(dayGan, other) {
    if (!GAN_EL[other]) return "";
    const de = GAN_EL[dayGan], oe = GAN_EL[other];
    const same = GAN_YANG[dayGan] === GAN_YANG[other];
    if (oe === de) return same ? "비견" : "겁재";
    if (SHENG[de] === oe) return same ? "식신" : "상관";
    if (KE[de] === oe) return same ? "편재" : "정재";
    if (KE[oe] === de) return same ? "편관" : "정관";
    if (SHENG[oe] === de) return same ? "편인" : "정인";
    return "";
  }
  function zhiTenGod(dayGan, zhi) {
    const el = ZHI_EL[zhi];
    if (!el) return "";
    const de = GAN_EL[dayGan];
    const same = GAN_YANG[dayGan] === (ZHI_YANG[zhi] === 1);
    if (el === de) return same ? "비견" : "겁재";
    if (SHENG[de] === el) return same ? "식신" : "상관";
    if (KE[de] === el) return same ? "편재" : "정재";
    if (KE[el] === de) return same ? "편관" : "정관";
    if (SHENG[el] === de) return same ? "편인" : "정인";
    return "";
  }

  /* ---------- 원국 ---------- */
  function eightChar(input) {
    const L = window.Lunar;
    const S = window.Solar;
    if (!L || !S) throw new Error("lunar-lib-missing");
    const hour = input.hour == null ? 12 : input.hour;
    let solar;
    if (input.cal === "lunar") {
      const lu = L.fromYmdHms(input.y, input.m, input.d, hour, 0, 0);
      if (!lu) throw new Error("lunar-invalid");
      solar = lu.getSolar();
    } else {
      solar = S.fromYmdHms(input.y, input.m, input.d, hour, 0, 0);
    }
    const lunar = solar.getLunar();
    const ec = lunar.getEightChar();
    try { ec.setSect(2); } catch (e) {}
    return { solar: solar, lunar: lunar, ec: ec };
  }

  function buildPillars(input, ec) {
    const out = [];
    const rows = [
      ["년", ec.getYearGan(), ec.getYearZhi()],
      ["월", ec.getMonthGan(), ec.getMonthZhi()],
      ["일", ec.getDayGan(), ec.getDayZhi()]
    ];
    if (input.hour != null) {
      try { rows.push(["시", ec.getTimeGan(), ec.getTimeZhi()]); } catch (e) {}
    }
    rows.forEach(function (r) {
      if (!r[1]) return;
      out.push({
        pos: r[0],
        gan: r[1],
        zhi: r[2],
        gz: r[1] + r[2],
        gEl: GAN_EL[r[1]],
        zEl: ZHI_EL[r[2]],
        ztg: zhiTenGod(rows[2][1], r[2])
      });
    });
    return out;
  }

  function elementPct(pillars) {
    const cnt = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    pillars.forEach(function (p) {
      if (p.gEl) cnt[p.gEl]++;
      if (p.zEl) cnt[p.zEl]++;
    });
    const total = ELS.reduce(function (s, e) { return s + cnt[e]; }, 0) || 1;
    const pct = {};
    ELS.forEach(function (e) { pct[e] = Math.round((cnt[e] / total) * 100); });
    // 반올림 오차 보정 — 합이 100이 되게
    const sum = ELS.reduce(function (s, e) { return s + pct[e]; }, 0);
    if (sum !== 100) {
      const top = ELS.slice().sort(function (a, b) { return pct[b] - pct[a]; })[0];
      pct[top] += 100 - sum;
    }
    return { cnt: cnt, pct: pct };
  }

  function relDelta(elA, A) {
    const de = A.dayEl;
    if (elA === de) return A.strength === "strong" ? -2 : 6;
    if (SHENG[elA] === de) return 8;   // 인성
    if (SHENG[de] === elA) return 4;   // 식상
    if (KE[de] === elA) return A.strength === "strong" ? 7 : 2;  // 재성
    if (KE[elA] === de) return A.strength === "weak" ? 7 : 4;    // 관성
    return 0;
  }

  function levelOf(score) {
    if (score >= 75) return { k: "high", idx: score >= 86 ? 2 : score >= 80 ? 1 : 0 };
    if (score >= 60) return { k: "mid", idx: score >= 68 ? 2 : score >= 64 ? 1 : 0 };
    if (score >= 48) return { k: "care", idx: score >= 54 ? 1 : 0 };
    return { k: "low", idx: 0 };
  }

  /* ---------- 월별 (2027) ---------- */
  function monthGanZhi(y, m) {
    try {
      return window.Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhi();
    } catch (e) {
      return "";
    }
  }
  function dayGanZhi(y, m, d) {
    try {
      return window.Solar.fromYmd(y, m, d).getLunar().getDayInGanZhi();
    } catch (e) {
      return "";
    }
  }

  function dayScore(gz, A) {
    if (!gz || gz.length < 2) return 0;
    const gEl = GAN_EL[gz.charAt(0)], zEl = ZHI_EL[gz.charAt(1)];
    let sc = relDelta(gEl, A) * 1.0 + relDelta(zEl, A) * 0.8;
    if (gEl === A.yong) sc += 3.2; else if (gEl === A.hui) sc += 1.6;
    if (zEl === A.yong) sc += 2.4; else if (zEl === A.hui) sc += 1.2;
    if (gEl === A.gi) sc -= 2.4;
    if (zEl === A.gi) sc -= 1.8;
    if (CHONG[A.dayZhi] === gz.charAt(1) || CHONG[A.yearZhi] === gz.charAt(1)) sc -= 2.6;
    if (HAP[A.dayZhi] === gz.charAt(1) || HAP[A.yearZhi] === gz.charAt(1)) sc += 1.4;
    return sc;
  }

  function buildMonth(y, m, A) {
    const gz = monthGanZhi(y, m);
    const gEl = GAN_EL[gz.charAt(0)] || null;
    const zEl = ZHI_EL[gz.charAt(1)] || null;
    let sc = 55 + relDelta(gEl, A) * 1.55 + relDelta(zEl, A) * 1.2;
    if (gEl === A.yong) sc += 12; else if (gEl === A.hui) sc += 6; else if (gEl === A.gi) sc -= 9;
    if (zEl === A.yong) sc += 8; else if (zEl === A.hui) sc += 4; else if (zEl === A.gi) sc -= 6;
    if (CHONG[A.yearZhi] === gz.charAt(1)) sc -= 7;
    if (CHONG[A.dayZhi] === gz.charAt(1)) sc -= 5;
    if (HAP[A.yearZhi] === gz.charAt(1) || HAP[A.dayZhi] === gz.charAt(1)) sc += 4;

    // 그 달의 날짜별 점수 → 행운의 날 / 주의할 날
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const scored = [];
    for (let d = 1; d <= daysInMonth; d++) {
      scored.push({ d: d, s: dayScore(dayGanZhi(y, m, d), A) });
    }
    const sorted = scored.slice().sort(function (a, b) { return b.s - a.s || a.d - b.d; });
    const lucky = sorted.filter(function (x) { return x.s >= 3.6; }).slice(0, 3).map(function (x) { return x.d; }).sort(function (a, b) { return a - b; });
    if (lucky.length < 2) {
      sorted.slice(0, 3).forEach(function (x) { if (lucky.indexOf(x.d) < 0) lucky.push(x.d); });
      lucky.sort(function (a, b) { return a - b; });
    }
    const care = sorted.slice().reverse().filter(function (x) { return x.s <= -1.8; }).slice(0, 2).map(function (x) { return x.d; }).sort(function (a, b) { return a - b; });

    const lv = levelOf(clamp(Math.round(sc), 30, 96));
    return {
      i: m, gz: gz, gEl: gEl, zEl: zEl,
      raw: sc, score: 0, lv: lv, lucky: lucky, care: care, adviceIdx: lv.idx
    };
  }

  /* ---------- 분야 점수 ---------- */
  function fieldScores(A) {
    const p = A.pct;
    const jae = KE[A.dayEl], gwan = INV_KE[A.dayEl];
    const spouse = A.gender === "male" ? KE[A.dayEl] : INV_KE[A.dayEl];
    const bio = A.gender === "male" ? INV_KE[A.dayEl] : KE[A.dayEl];

    const mp = p[jae] || 0, gp = p[gwan] || 0, sp = p[spouse] || 0;
    let money = 50 + (mp - 20) * 1.1 + (A.strength === "strong" ? 6 : A.strength === "weak" ? -3 : 2) +
      (A.yong === jae ? 12 : A.hui === jae ? 6 : 0) - (A.gi === jae ? 8 : 0);
    let work = 50 + (gp - 18) * 1.15 + (A.strength === "weak" ? 6 : A.strength === "strong" ? 1 : 4) +
      (A.yong === gwan ? 10 : A.hui === gwan ? 5 : 0) - (A.gi === gwan ? 7 : 0) +
      ((p[bio] || 0) >= 30 ? 4 : 0);
    let love = 50 + (sp - 20) * 1.05 + A.hapCount * 3 - A.chongCount * 4 +
      (A.yong === spouse ? 8 : A.hui === spouse ? 4 : 0);
    const maxP = Math.max(p.wood, p.fire, p.earth, p.metal, p.water);
    const minP = Math.min(p.wood, p.fire, p.earth, p.metal, p.water);
    let health = 74 - Math.max(0, maxP - 38) * 1.1 - (minP < 8 ? 7 : 0) + (A.strength === "balanced" ? 4 : 0);

    return {
      money: clamp(Math.round(money), 38, 96),
      work: clamp(Math.round(work), 38, 96),
      love: clamp(Math.round(love), 38, 96),
      health: clamp(Math.round(health), 38, 96)
    };
  }

  /* ---------- 메인 ---------- */
  function build(input) {
    const ecs = eightChar(input);
    const ec = ecs.ec;
    const pillars = buildPillars(input, ec);
    const dayGan = ec.getDayGan();
    const dayZhi = ec.getDayZhi();
    const yearZhi = ec.getYearZhi();

    const ep = elementPct(pillars);
    const dayEl = GAN_EL[dayGan];
    const support = (ep.pct[dayEl] || 0) + (ep.pct[GEN[dayEl]] || 0);
    const strength = support >= 47 ? "strong" : support <= 33 ? "weak" : "balanced";

    const A = {
      dayGan: dayGan, dayZhi: dayZhi, yearZhi: yearZhi, dayEl: dayEl,
      pct: ep.pct, cnt: ep.cnt, support: support, strength: strength,
      gender: input.gender, focus: input.focus,
      strongest: ELS.slice().sort(function (a, b) { return ep.pct[b] - ep.pct[a]; })[0],
      weakest: ELS.slice().sort(function (a, b) { return ep.pct[a] - ep.pct[b]; })[0],
      hapCount: 0, chongCount: 0
    };

    // 용신·희신·기신 (억부)
    const candStrong = [KE[dayEl], INV_KE[dayEl], SHENG[dayEl]];
    const candWeak = [dayEl, GEN[dayEl]];
    const byPct = function (a, b) { return (A.pct[a] || 0) - (A.pct[b] || 0); };
    let yong, hui, gi;
    if (strength === "strong") {
      const c = candStrong.slice().sort(byPct);
      yong = c[0]; hui = c[1];
      gi = [dayEl, GEN[dayEl]].sort(function (a, b) { return (A.pct[b] || 0) - (A.pct[a] || 0); })[0];
    } else if (strength === "weak") {
      const c = candWeak.slice().sort(byPct);
      yong = c[0]; hui = c[1];
      gi = candStrong.slice().sort(function (a, b) { return (A.pct[b] || 0) - (A.pct[a] || 0); })[0];
    } else {
      const all = ELS.slice().sort(byPct);
      yong = all[0]; hui = all[1];
      gi = ELS.slice().sort(function (a, b) { return (A.pct[b] || 0) - (A.pct[a] || 0); })[0];
    }
    if (gi === yong) gi = ELS.filter(function (e) { return e !== yong; }).sort(function (a, b) { return (A.pct[b] || 0) - (A.pct[a] || 0); })[0];
    A.yong = yong; A.hui = hui; A.gi = gi;

    // 지지 관계 세기
    const zhis = pillars.map(function (p) { return p.zhi; });
    for (let i = 0; i < zhis.length; i++) {
      for (let j = i + 1; j < zhis.length; j++) {
        if (CHONG[zhis[i]] === zhis[j]) A.chongCount++;
        if (HAP[zhis[i]] === zhis[j]) A.hapCount++;
      }
    }

    // 2027 세운
    const yGan = "丁", yZhi = "未";
    A.yearTengod = tenGod(dayGan, yGan);
    A.yearZhiTengod = zhiTenGod(dayGan, yZhi);

    const fields = fieldScores(A);
    let rel = 55 + relDelta(GAN_EL[yGan], A) * 1.5 + relDelta(ZHI_EL[yZhi], A) * 1.1;
    if (GAN_EL[yGan] === A.yong) rel += 10; else if (GAN_EL[yGan] === A.hui) rel += 5; else if (GAN_EL[yGan] === A.gi) rel -= 8;
    if (ZHI_EL[yZhi] === A.yong) rel += 6; else if (ZHI_EL[yZhi] === A.gi) rel -= 5;
    if (CHONG[yearZhi] === yZhi) rel -= 6;
    if (HAP[yearZhi] === yZhi) rel += 3;

    const general = clamp(Math.round((fields.money * 0.28 + fields.work * 0.27 + fields.love * 0.22 + fields.health * 0.23) * 0.62 + rel * 0.38), 38, 96);
    A.scores = { general: general, money: fields.money, work: fields.work, love: fields.love, health: fields.health };

    // 월별
    const months = [];
    for (let m = 1; m <= 12; m++) months.push(buildMonth(YEAR, m, A));
    const avg = months.reduce(function (s, x) { return s + x.raw; }, 0) / 12;
    const shift = (general - avg) * 0.7;
    months.forEach(function (x) {
      x.score = clamp(Math.round(x.raw + shift), 30, 96);
      x.lv = levelOf(x.score);
      x.adviceIdx = x.lv.idx;
    });
    A.months = months;

    const best = months.slice().sort(function (a, b) { return b.score - a.score; })[0];
    const worst = months.slice().sort(function (a, b) { return a.score - b.score; })[0];
    A.bestMonth = best.i;
    A.worstMonth = worst.i;

    // 상·하반기
    const h1 = months.slice(0, 6).reduce(function (s, x) { return s + x.score; }, 0) / 6;
    const h2 = months.slice(6).reduce(function (s, x) { return s + x.score; }, 0) / 6;
    A.halves = { first: Math.round(h1), second: Math.round(h2), dir: h2 - h1 > 3 ? "up" : h1 - h2 > 3 ? "down" : "same" };

    // 럭키 처방전
    A.lucky = {
      el: yong,
      hex: EL_HEX[yong],
      nums: EL_NUMS[yong],
      branch: EL_BRANCH[yong],
      worstMonth: worst.i
    };

    // 기타 메타
    const yearIdx = GAN.indexOf(dayGan);
    A.daymaster = {
      gan: dayGan,
      key: GAN_KEY[dayGan] || "",
      hanja: dayGan,
      yang: GAN_YANG[dayGan] === 1
    };
    A.ganKey = GAN_KEY[dayGan] || "";
    A.animal = yearZhi;
    A.pillars = pillars;
    A.solar = {
      y: ecs.solar.getYear(), m: ecs.solar.getMonth(), d: ecs.solar.getDay()
    };
    A.lunar = {
      y: ecs.lunar.getYear(), m: ecs.lunar.getMonth(), d: ecs.lunar.getDay()
    };
    A.input = input;
    return A;
  }

  window.FT_CORE = {
    build: build,
    tenGod: tenGod,
    constants: { GAN: GAN, ZHI: ZHI, GAN_EL: GAN_EL, ZHI_EL: ZHI_EL, ELS: ELS, CHONG: CHONG, HAP: HAP, EL_HEX: EL_HEX }
  };
})(window);
