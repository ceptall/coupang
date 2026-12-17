/* =========================================================
   2027 정미년 커플 궁합 — 계산 엔진
   lunar-javascript 로 두 사람의 사주팔자를 세우고
   천간·지지 관계, 오행 보완, 2027 정미년 세운을 계산한다.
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
  const SHENG = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" };
  const GEN = { fire: "wood", earth: "fire", metal: "earth", water: "metal", wood: "water" };
  const KE = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" };
  const INV_KE = { earth: "wood", water: "earth", fire: "water", metal: "fire", wood: "metal" };

  /* 천간합 · 천간충 */
  const GAN_HAP = { 甲: "己", 己: "甲", 乙: "庚", 庚: "乙", 丙: "辛", 辛: "丙", 丁: "壬", 壬: "丁", 戊: "癸", 癸: "戊" };
  const GAN_CHONG = { 甲: "庚", 庚: "甲", 乙: "辛", 辛: "乙", 丙: "壬", 壬: "丙", 丁: "癸", 癸: "丁" };

  /* 지지 관계 */
  const ZHI_HAP = { 子: "丑", 丑: "子", 寅: "亥", 亥: "寅", 卯: "戌", 戌: "卯", 辰: "酉", 酉: "辰", 巳: "申", 申: "巳", 午: "未", 未: "午" };
  const ZHI_CHONG = { 子: "午", 午: "子", 丑: "未", 未: "丑", 寅: "申", 申: "寅", 卯: "酉", 酉: "卯", 辰: "戌", 戌: "辰", 巳: "亥", 亥: "巳" };
  const SANHE = [["申", "子", "辰"], ["亥", "卯", "未"], ["寅", "午", "戌"], ["巳", "酉", "丑"]];
  const ZHI_PA = { 子: "酉", 酉: "子", 丑: "辰", 辰: "丑", 寅: "亥", 亥: "寅", 卯: "午", 午: "卯", 巳: "申", 申: "巳", 未: "戌", 戌: "未" };
  const ZHI_HAI = { 子: "未", 未: "子", 丑: "午", 午: "丑", 寅: "巳", 巳: "寅", 卯: "辰", 辰: "卯", 申: "亥", 亥: "申", 酉: "戌", 戌: "酉" };
  const XING_PAIRS = ["寅巳", "巳申", "寅申", "丑戌", "戌未", "丑未", "子卯"];
  const SELF_XING = ["辰", "午", "酉", "亥"];

  const EL_HEX = { wood: "#7fae8f", fire: "#e2705a", earth: "#d9b45c", metal: "#cfd7e3", water: "#6a8fc4" };
  const EL_NUMS = { wood: "3 · 8", fire: "2 · 7", earth: "5 · 10", metal: "4 · 9", water: "1 · 6" };
  const YEAR = 2027;

  const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  const round = Math.round;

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

  function elementPct(pillars) {
    const cnt = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    pillars.forEach(function (p) {
      if (p.gEl) cnt[p.gEl]++;
      if (p.zEl) cnt[p.zEl]++;
    });
    const total = ELS.reduce(function (s, e) { return s + cnt[e]; }, 0) || 1;
    const pct = {};
    ELS.forEach(function (e) { pct[e] = round((cnt[e] / total) * 100); });
    const sum = ELS.reduce(function (s, e) { return s + pct[e]; }, 0);
    if (sum !== 100) {
      const top = ELS.slice().sort(function (a, b) { return pct[b] - pct[a]; })[0];
      pct[top] += 100 - sum;
    }
    return { cnt: cnt, pct: pct };
  }

  function person(input) {
    const ecs = eightChar(input);
    const ec = ecs.ec;
    const dayGan = ec.getDayGan();
    const dayZhi = ec.getDayZhi();
    const yearGan = ec.getYearGan();
    const yearZhi = ec.getYearZhi();

    const rows = [
      ["년", yearGan, yearZhi],
      ["월", ec.getMonthGan(), ec.getMonthZhi()],
      ["일", dayGan, dayZhi]
    ];
    if (input.hour != null) {
      try { rows.push(["시", ec.getTimeGan(), ec.getTimeZhi()]); } catch (e) {}
    }
    const pillars = [];
    rows.forEach(function (r) {
      if (!r[1]) return;
      pillars.push({
        pos: r[0], gan: r[1], zhi: r[2], gz: r[1] + r[2],
        gEl: GAN_EL[r[1]], zEl: ZHI_EL[r[2]], ztg: zhiTenGod(dayGan, r[2])
      });
    });

    const ep = elementPct(pillars);
    const dayEl = GAN_EL[dayGan];
    const support = (ep.pct[dayEl] || 0) + (ep.pct[GEN[dayEl]] || 0);
    const strength = support >= 47 ? "strong" : support <= 33 ? "weak" : "balanced";

    const P = {
      input: input,
      name: (input.name || "").trim(),
      gender: input.gender,
      pillars: pillars,
      dayGan: dayGan, dayZhi: dayZhi, yearGan: yearGan, yearZhi: yearZhi,
      dayEl: dayEl, pct: ep.pct, cnt: ep.cnt, support: support, strength: strength,
      ganKey: GAN_KEY[dayGan] || "",
      animal: yearZhi,
      solar: { y: ecs.solar.getYear(), m: ecs.solar.getMonth(), d: ecs.solar.getDay() },
      lunar: { y: ecs.lunar.getYear(), m: ecs.lunar.getMonth(), d: ecs.lunar.getDay() }
    };

    /* 용신·희신·기신 (억부) */
    const candStrong = [KE[dayEl], INV_KE[dayEl], SHENG[dayEl]];
    const candWeak = [dayEl, GEN[dayEl]];
    const byPct = function (a, b) { return (P.pct[a] || 0) - (P.pct[b] || 0); };
    let yong, hui, gi;
    if (strength === "strong") {
      const c = candStrong.slice().sort(byPct);
      yong = c[0]; hui = c[1];
      gi = [dayEl, GEN[dayEl]].sort(function (a, b) { return (P.pct[b] || 0) - (P.pct[a] || 0); })[0];
    } else if (strength === "weak") {
      const c = candWeak.slice().sort(byPct);
      yong = c[0]; hui = c[1];
      gi = candStrong.slice().sort(function (a, b) { return (P.pct[b] || 0) - (P.pct[a] || 0); })[0];
    } else {
      const all = ELS.slice().sort(byPct);
      yong = all[0]; hui = all[1];
      gi = ELS.slice().sort(function (a, b) { return (P.pct[b] || 0) - (P.pct[a] || 0); })[0];
    }
    if (gi === yong) gi = ELS.filter(function (e) { return e !== yong; }).sort(function (a, b) { return (P.pct[b] || 0) - (P.pct[a] || 0); })[0];
    P.yong = yong; P.hui = hui; P.gi = gi;
    P.strongest = ELS.slice().sort(function (a, b) { return (P.pct[b] || 0) - (P.pct[a] || 0); })[0];
    P.weakest = ELS.slice().sort(function (a, b) { return (P.pct[a] || 0) - (P.pct[b] || 0); })[0];

    /* 양의 기운 비율 · 재성 비중 (속도·현실 감각) */
    let yang = 0, chars = 0;
    pillars.forEach(function (p) {
      if (p.gan) { chars++; if (GAN_YANG[p.gan]) yang++; }
      if (p.zhi) { chars++; if (ZHI_YANG[p.zhi]) yang++; }
    });
    P.yangRatio = chars ? yang / chars : 0.5;
    P.jae = P.pct[KE[dayEl]] || 0;
    P.gwan = P.pct[INV_KE[dayEl]] || 0;
    P.money = clamp(round(50 + (P.jae - 20) * 1.05 + (P.strength === "strong" ? 6 : P.strength === "weak" ? -2 : 2) +
      (P.yong === KE[dayEl] ? 10 : 0) - (P.gi === KE[dayEl] ? 7 : 0)), 42, 95);
    return P;
  }

  /* ---------- 관계 ---------- */
  function halfSanhe(a, b) {
    for (let i = 0; i < SANHE.length; i++) {
      const g = SANHE[i];
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return true;
    }
    return false;
  }
  function isXing(a, b) {
    if (a === b && SELF_XING.indexOf(a) >= 0) return true;
    return XING_PAIRS.indexOf(a + b) >= 0 || XING_PAIRS.indexOf(b + a) >= 0;
  }

  function zhiRel(a, b) {
    if (!a || !b) return { k: "none", v: 0 };
    if (a === b) return { k: isXing(a, b) ? "xing" : "same", v: isXing(a, b) ? -5 : 3 };
    if (ZHI_HAP[a] === b) return { k: "hap", v: 12 };
    if (halfSanhe(a, b)) return { k: "banhap", v: 7 };
    if (ZHI_CHONG[a] === b) return { k: "chong", v: -12 };
    if (isXing(a, b)) return { k: "xing", v: -7 };
    if (ZHI_HAI[a] === b) return { k: "hai", v: -5 };
    if (ZHI_PA[a] === b) return { k: "pa", v: -4 };
    return { k: "none", v: 0 };
  }

  function ganRel(a, b) {
    if (!a || !b) return { k: "none", v: 0 };
    if (a === b) return { k: "same", v: 2 };
    if (GAN_HAP[a] === b) return { k: "hap", v: 12 };
    if (GAN_CHONG[a] === b) return { k: "chong", v: -12 };
    const ea = GAN_EL[a], eb = GAN_EL[b];
    if (SHENG[ea] === eb) return { k: "a2b", v: 6 };
    if (SHENG[eb] === ea) return { k: "b2a", v: 7 };
    if (KE[ea] === eb) return { k: "akeb", v: -6 };
    if (KE[eb] === ea) return { k: "bkea", v: -5 };
    return { k: "none", v: 0 };
  }

  function relDelta(el, P) {
    const de = P.dayEl;
    if (el === de) return P.strength === "strong" ? -2 : 6;
    if (SHENG[el] === de) return 8;
    if (SHENG[de] === el) return 4;
    if (KE[de] === el) return P.strength === "strong" ? 7 : 2;
    if (KE[el] === de) return P.strength === "weak" ? 7 : 4;
    return 0;
  }

  /* ---------- 보완도 ---------- */
  function complement(pa, pb) {
    const out = { v: 0, pairs: [] };
    const nb = pb.weakest, na = pa.weakest;
    const bHas = pb.pct[na] || 0;
    if (bHas >= 20 && na !== pb.weakest) {
      const add = clamp(round((bHas - 16) / 4), 1, 6);
      out.v += add;
      out.pairs.push({ who: "a", el: na, pct: bHas, by: "b", add: add });
    }
    const aHas = pa.pct[nb] || 0;
    if (aHas >= 20 && nb !== pa.weakest) {
      const add = clamp(round((aHas - 16) / 4), 1, 6);
      out.v += add;
      out.pairs.push({ who: "b", el: nb, pct: aHas, by: "a", add: add });
    }
    if (pa.yong === pb.strongest || pa.yong === pb.dayEl) out.v += 3;
    if (pb.yong === pa.strongest || pb.yong === pa.dayEl) out.v += 3;
    if (pa.gi === pb.dayEl) out.v -= 3;
    if (pb.gi === pa.dayEl) out.v -= 3;
    out.v = clamp(out.v, -6, 13);
    return out;
  }

  /* ---------- 2027 세운 ---------- */
  const YEAR_GAN = "丁", YEAR_ZHI = "未";
  function yearDelta(P) {
    let d = 0;
    const yr = ganRel(P.dayGan, YEAR_GAN);
    if (yr.k === "hap") d += 2.2;
    else if (yr.k === "chong") d -= 2.2;
    else d += (yr.v > 0 ? 0.8 : yr.v < 0 ? -0.6 : 0.2);
    const zr = zhiRel(P.dayZhi, YEAR_ZHI);
    d += zr.v * 0.3;
    if (P.yong === "fire") d += 1.4;
    else if (P.yong === "earth") d += 1.1;
    if (P.gi === "fire") d -= 1.3;
    else if (P.gi === "earth") d -= 0.8;
    if (P.yearZhi) {
      const yz = zhiRel(P.yearZhi, YEAR_ZHI);
      d += yz.v * 0.18;
    }
    return d;
  }

  /* ---------- 월별 ---------- */
  function monthGanZhi(y, m) {
    try { return window.Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhi(); }
    catch (e) { return ""; }
  }
  function levelOf(score, kind) {
    if (kind === "month") {
      if (score >= 76) return { k: "high", idx: score >= 86 ? 2 : score >= 81 ? 1 : 0 };
      if (score >= 63) return { k: "mid", idx: score >= 71 ? 2 : score >= 67 ? 1 : 0 };
      if (score >= 55) return { k: "care", idx: score >= 59 ? 1 : 0 };
      return { k: "low", idx: 0 };
    }
    if (score >= 76) return { k: "high", idx: 1 };
    if (score >= 60) return { k: "mid", idx: 1 };
    return { k: "low", idx: 0 };
  }

  function buildMonths(score, pa, pb) {
    const arr = [];
    for (let m = 1; m <= 12; m++) {
      const gz = monthGanZhi(YEAR, m);
      const g = gz.charAt(0), z = gz.charAt(1);
      const gEl = GAN_EL[g], zEl = ZHI_EL[z];
      let d = 0;
      d += relDelta(gEl, pa) * 0.85 + relDelta(zEl, pa) * 0.65;
      d += relDelta(gEl, pb) * 0.85 + relDelta(zEl, pb) * 0.65;
      const rgA = ganRel(pa.dayGan, g), rgB = ganRel(pb.dayGan, g);
      const rzA = zhiRel(pa.dayZhi, z), rzB = zhiRel(pb.dayZhi, z);
      let raw = 58 + d * 1.15 + (rgA.v + rgB.v) * 0.35 + (rzA.v + rzB.v) * 0.45;
      if (gEl === pa.yong || gEl === pb.yong) raw += 5.5;
      if (zEl === pa.yong || zEl === pb.yong) raw += 4.5;
      if (gEl === pa.gi && gEl === pb.gi) raw -= 5;
      if (zEl === pa.gi && zEl === pb.gi) raw -= 4;
      arr.push({ i: m, gz: gz, g: g, z: z, gEl: gEl, zEl: zEl, raw: raw, talk: (rgA.v + rgB.v) * 0.6 + (rzA.v + rzB.v) * 0.9, score: 0 });
    }
    const avg = arr.reduce(function (s, x) { return s + x.raw; }, 0) / 12;
    arr.forEach(function (x) {
      x.score = clamp(round(x.raw + (score - avg) * 0.75), 30, 97);
      x.lv = levelOf(x.score, "month");
      x.adviceIdx = x.i % 3;
    });
    const sorted = arr.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    const bestSet = sorted.slice(0, 3).map(function (x) { return x.i; });
    const careSet = sorted.slice(-2).map(function (x) { return x.i; });
    arr.forEach(function (x) {
      x.best = bestSet.indexOf(x.i) >= 0;
      x.care = careSet.indexOf(x.i) >= 0;
    });
    const tops = arr.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    const cand = arr.filter(function (x) { return x.score >= 60 && !x.care; });
    const talkPick = (cand.length ? cand : arr).slice().sort(function (a, b) { return b.talk - a.talk || b.score - a.score; })[0];
    const confession = (talkPick && talkPick.i >= 3) ? talkPick.i : tops[0].i;
    arr.forEach(function (x) { x.confess = x.i === confession; });
    return {
      months: arr,
      bestMonth: tops[0].i,
      worstMonth: tops[tops.length - 1].i,
      confessMonth: confession
    };
  }

  /* ---------- 키워드 ---------- */
  function keywords(sig) {
    const out = [];
    const push = function (k) { if (out.indexOf(k) < 0 && out.length < 3) out.push(k); };
    const order = [
      ["ganHap", "pull"], ["gapHigh", "flutter"], ["flow", "sheng"], ["comp", "patch"],
      ["lastingHigh", "long"], ["talkHigh", "talk"], ["realHigh", "real"],
      ["paceLow", "tempo"], ["chong", "tension"], ["xinghai", "bruise"], ["sameEl", "comrade"],
      ["yearHigh", "wind"], ["flowNeg", "friction"]
    ];
    order.forEach(function (pair) { if (sig[pair[0]]) push(pair[1]); });
    if (!out.length) push("slow");
    let i = 0;
    const filler = ["slow", "grow", "mild"];
    while (out.length < 3 && i < filler.length) { push(filler[i++]); }
    return out;
  }

  /* ---------- 메인 ---------- */
  function build(input) {
    const pa = person(input.a);
    const pb = person(input.b);
    const rel = input.rel || "couple";

    const gRel = ganRel(pa.dayGan, pb.dayGan);
    const zDay = zhiRel(pa.dayZhi, pb.dayZhi);
    const zYear = zhiRel(pa.yearZhi, pb.yearZhi);
    const comp = complement(pa, pb);
    const dA = yearDelta(pa), dB = yearDelta(pb);
    const yearScore = clamp(round(55 + (dA + dB) * 2.4), 35, 96);

    let raw = 50 + gRel.v + zDay.v * 0.9 + zYear.v * 0.6 + comp.v + (yearScore - 55) * 0.34;
    if (gRel.k === "same" && zDay.k === "same") raw -= 3;

    /* 게이지 */
    const yangGap = Math.abs(pa.yangRatio - pb.yangRatio) * 100;
    const gauge = {};
    gauge.emotion = clamp(round(50 + gRel.v * 1.25 + zDay.v * 0.5 + comp.v * 0.45 + (yearScore - 55) * 0.35), 28, 98);
    gauge.talk = clamp(round(50 + zDay.v * 1.4 + gRel.v * 0.5 + comp.v * 0.6 + (zYear.v > 0 ? 4 : 0) - (zDay.k === "xing" || zDay.k === "hai" ? 5 : 0)), 28, 98);
    gauge.real = clamp(round(55 + ((pa.money + pb.money) / 2 - 60) * 0.85 + comp.v * 0.5 + gRel.v * 0.3 + (zYear.v > 0 ? 2 : 0)), 34, 97);
    gauge.pace = clamp(round(70 - yangGap * 0.9 - (gRel.k === "chong" ? 8 : 0) - (zDay.k === "chong" ? 5 : 0) + (zDay.v > 0 ? 4 : 0) + (gRel.k === "same" ? 3 : 0)), 30, 95);
    gauge.lasting = clamp(round(48 + zDay.v * 1.5 + zYear.v * 1.05 + comp.v * 0.8 + (yearScore - 55) * 0.3 - (zDay.k === "xing" || zDay.k === "pa" || zDay.k === "hai" ? 6 : 0) + (gRel.k === "hap" ? 3 : 0)), 28, 97);

    const gaugeAvg = (gauge.emotion + gauge.talk + gauge.real + gauge.pace + gauge.lasting) / 5;
    const score = clamp(round(raw * 0.62 + gaugeAvg * 0.38), 40, 96);

    const sig = {
      ganHap: gRel.k === "hap",
      flow: gRel.k === "a2b" || gRel.k === "b2a",
      flowNeg: gRel.k === "akeb" || gRel.k === "bkea",
      chong: gRel.k === "chong" || zDay.k === "chong",
      xinghai: zDay.k === "xing" || zDay.k === "hai" || zDay.k === "pa",
      sameEl: pa.dayEl === pb.dayEl,
      comp: comp.v >= 4,
      gapHigh: gauge.emotion >= 78,
      lastingHigh: gauge.lasting >= 76,
      talkHigh: gauge.talk >= 76,
      realHigh: gauge.real >= 76,
      paceLow: gauge.pace <= 48,
      yearHigh: yearScore >= 68
    };
    const keys = keywords(sig);

    const mx = buildMonths(score, pa, pb);

    /* 처방전 재료 — 두 사람이 함께 채워야 할 기운 */
    const shared = ELS.slice().sort(function (a, b) { return (pa.pct[a] + pb.pct[a]) - (pa.pct[b] + pb.pct[b]); })[0];
    const luckyEl = (pa.yong === pb.yong) ? pa.yong : shared;

    /* 갈등 트리거 */
    const triggers = [];
    if (zDay.k === "chong" || gRel.k === "chong") triggers.push("chong");
    if (zDay.k === "xing") triggers.push("xing");
    if (zDay.k === "pa") triggers.push("pa");
    if (zDay.k === "hai") triggers.push("hai");
    if (zYear.k === "chong" || zYear.k === "hai") triggers.push("year");
    if (gauge.pace <= 52) triggers.push("tempo");
    if (gRel.k === "akeb" || gRel.k === "bkea") triggers.push("ke");
    if (comp.v <= 0) triggers.push("need");
    if (triggers.length < 2) {
      if (pa.jae < 10 || pb.jae < 10) triggers.push("money");
      triggers.push("routine");
    }
    let uniq = [];
    triggers.forEach(function (t) { if (uniq.indexOf(t) < 0) uniq.push(t); });
    if (uniq.length > 3) uniq = uniq.slice(0, 3);
    while (uniq.length < 3) {
      const extra = ["routine", "money", "family"].filter(function (t) { return uniq.indexOf(t) < 0; });
      uniq.push(extra[0]);
    }

    return {
      input: input,
      rel: rel,
      a: pa, b: pb,
      score: score,
      yearScore: yearScore,
      gauge: gauge,
      keys: keys,
      sig: sig,
      rels: {
        gan: gRel, zhiDay: zDay, zhiYear: zYear,
        ganAText: pa.dayGan + pb.dayGan, zhiText: pa.dayZhi + pb.dayZhi
      },
      comp: comp,
      months: mx.months,
      bestMonth: mx.bestMonth,
      worstMonth: mx.worstMonth,
      confessMonth: mx.confessMonth,
      luckyEl: luckyEl,
      sharedEl: shared,
      triggers: uniq,
      level: levelOf(score, "total")
    };
  }

  window.FT_CORE = {
    build: build,
    zhiRel: zhiRel,
    ganRel: ganRel,
    constants: {
      GAN: GAN, ZHI: ZHI, GAN_EL: GAN_EL, ZHI_EL: ZHI_EL, ELS: ELS,
      ZHI_HAP: ZHI_HAP, ZHI_CHONG: ZHI_CHONG, GAN_HAP: GAN_HAP, GAN_CHONG: GAN_CHONG,
      EL_HEX: EL_HEX, EL_NUMS: EL_NUMS
    }
  };
})(window);
