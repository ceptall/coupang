/* =========================================================
   2027 정미년 신년운세 — 유료 잠금 · PayPal Checkout
   · $2.99 USD · 결제 완료 시점부터 30일 (이 브라우저)
   · 주문 ID(PayPal Order ID)와 결제 시각을 localStorage 에 남긴다
   · URL 파라미터로 잠금을 푸는 기능은 두지 않는다
   ========================================================= */
(function (window, document) {
  "use strict";

  const CONFIG = Object.assign({
    clientId: "",
    currency: "USD",
    intent: "capture",
    amount: "2.99",
    priceText: "$2.99",
    accessDays: 30,
    productName: "2027 정미년 신년운세 심화 리포트",
    itemDesc: "ceptall 2027 New Year Fortune Deep Report",
    sdkUrl: "",
    storageKey: "ceptall_fortune2027_v1"
  }, window.PAYPAL_CONFIG || {});

  const state = { purch: null, expired: false, busy: false, host: null, analysis: null, builders: null };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function lang() {
    try { return (window.FT_APP && window.FT_APP.state && window.FT_APP.state.lang) || "ko"; } catch (e) { return "ko"; }
  }
  function P() {
    const T = window.FT_TEXT || {};
    return T[lang()] || T.ko;
  }
  function fmt(s, vars) {
    return String(s == null ? "" : s).replace(/\{(\w+)\}/g, function (m, k) {
      return vars && vars[k] != null ? vars[k] : m;
    });
  }
  function sync() {
    if (window.parent && window.parent !== window) {
      try { window.parent.postMessage({ type: "ceptall-resize", height: Math.ceil(document.documentElement.scrollHeight) }, "*"); } catch (e) {}
    }
  }
  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }

  /* ---------------- 이용권 기록 ---------------- */
  function loadPurchase() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || !d.orderId) return null;
      return d;
    } catch (e) { return null; }
  }
  function savePurchase(rec) {
    state.purch = rec;
    state.expired = false;
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(rec)); } catch (e) {}
  }
  function expiryOf(rec) {
    if (!rec) return null;
    if (rec.expiresAt) {
      const t = Date.parse(rec.expiresAt);
      if (!isNaN(t)) return t;
    }
    const at = Date.parse(rec.at || "");
    const days = Number(CONFIG.accessDays);
    if (!isNaN(at) && days > 0) return at + days * 86400000;
    return null;
  }
  function valid(rec) {
    if (!rec || !rec.orderId) return false;
    if (rec.status && rec.status !== "COMPLETED") return false;
    const t = expiryOf(rec);
    return t === null || t > Date.now();
  }
  function isUnlocked() { return valid(state.purch); }
  function fmtDay(iso) {
    const t = Date.parse(iso || "");
    if (isNaN(t)) return "";
    const d = new Date(t);
    return d.getFullYear() + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + ("0" + d.getDate()).slice(-2);
  }

  /* ---------------- 잠금 카드 ---------------- */
  function blurPreview(A) {
    const u = P().ui;
    const names = u.monthNames;
    const lines = A.months.slice(0, 4).map(function (m) {
      const lucky = m.lucky.length ? m.lucky.slice(0, 2).map(function (d) { return d + "일"; }).join(", ") : u.none;
      return names[m.i - 1] + " · " + m.score + u.score + " · " + u.luckyDays + " " + lucky;
    });
    return '<div class="blur"><div class="blur-in">' +
      lines.map(function (l) { return "<div>" + esc(l) + "</div>"; }).join("") +
      "<div>" + esc(names[4]) + " · 82" + esc(u.score) + " · " + esc(u.luckyDays) + " 7일, 19일</div>" +
      "<div>" + esc(names[5]) + " · 74" + esc(u.score) + " · " + esc(u.luckyDays) + " 3일, 24일</div>" +
      '</div><span class="blur-tag">' + esc(P().pay.previewTag) + '</span></div>';
  }

  function payBoxHTML() {
    const pay = P().pay;
    return '<div class="pp-box">' +
      '<div class="pp-head"><b>' + esc(pay.title) + '</b><span>' + esc(CONFIG.priceText) + '</span></div>' +
      '<p class="pp-sub">' + esc(pay.priceNote) + '</p>' +
      '<div class="pp-host" id="pp-host"><div class="pp-loading">' + esc(pay.loading) + '</div></div>' +
      '<div class="pp-note" id="pp-note" role="status" aria-live="polite"></div>' +
      '<p class="pp-fine">' + esc(pay.secure) + '</p>' +
      '</div>';
  }

  function lockHTML(A) {
    const pay = P().pay;
    return '<div class="card lock">' +
      (state.expired ? '<div class="pp-note is-on is-err" style="display:flex;margin-bottom:10px"><span>⏳</span><span>' + esc(pay.expired) + '</span></div>' : "") +
      '<div class="lock-head"><h3>' + esc(pay.lockedTitle) + '</h3>' +
      '<div class="lock-price"><b>' + esc(CONFIG.priceText) + '</b><small>' + fmt(pay.priceNote, { n: CONFIG.accessDays }) + '</small></div></div>' +
      '<p class="sub" style="margin-top:8px">' + esc(pay.lockedDesc) + '</p>' +
      blurPreview(A) +
      '<ul class="plist">' + pay.feats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul>' +
      payBoxHTML() +
      '<p class="lock-foot">' + fmt(pay.lockFoot, { n: CONFIG.accessDays }) + '</p>' +
      '</div>';
  }

  function openBarHTML() {
    const pay = P().pay;
    const rec = state.purch || {};
    const until = rec.expiresAt ? fmtDay(rec.expiresAt) : "";
    return '<div class="openbar"><span class="dot"></span><span>' + esc(pay.openBar) +
      (rec.orderId ? ' · <code>' + esc(rec.orderId) + '</code>' : "") +
      (until ? " · " + esc(fmt(pay.until, { d: until })) : "") + "</span>" +
      (rec.orderId ? '<button class="ob-btn" type="button" id="copyOrderBtn">' + esc(pay.copyId) + "</button>" : "") +
      "</div>";
  }

  function copyOrderId() {
    const id = (state.purch && state.purch.orderId) || "";
    if (!id) return;
    const msg = P().pay.copiedId;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(id).then(function () { toast(msg); }, function () { toast(id); });
        return;
      }
    } catch (e) {}
    toast(id);
  }

  /* ---------------- PayPal ---------------- */
  let sdkPromise = null;
  function sdkUrl() {
    if (CONFIG.sdkUrl) return CONFIG.sdkUrl;
    return "https://www.paypal.com/sdk/js?client-id=" + encodeURIComponent(CONFIG.clientId) +
      "&currency=" + encodeURIComponent(CONFIG.currency) +
      "&intent=" + encodeURIComponent(CONFIG.intent);
  }
  function loadPayPal() {
    if (window.paypal && window.paypal.Buttons) return Promise.resolve(window.paypal);
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise(function (resolve, reject) {
      const s = document.createElement("script");
      s.src = sdkUrl();
      s.async = true;
      s.onload = function () {
        if (window.paypal && window.paypal.Buttons) resolve(window.paypal);
        else reject(new Error("paypal-unavailable"));
      };
      s.onerror = function () { reject(new Error("paypal-sdk-error")); };
      (document.head || document.documentElement).appendChild(s);
    });
    sdkPromise.catch(function () { sdkPromise = null; });
    return sdkPromise;
  }

  function note(tone, msg) {
    const box = document.getElementById("pp-note");
    if (!box) return;
    if (!msg) { box.className = "pp-note"; box.innerHTML = ""; return; }
    box.className = "pp-note is-on" + (tone === "err" ? " is-err" : tone === "ok" ? " is-ok" : "");
    box.innerHTML = '<span aria-hidden="true">' + (tone === "err" ? "⚠️" : tone === "ok" ? "✅" : "ℹ️") + "</span><span>" + esc(msg) + "</span>";
    sync();
  }

  function captureIdOf(details) {
    try {
      const pu = details.purchase_units && details.purchase_units[0];
      const cap = pu && pu.payments && pu.payments.captures && pu.payments.captures[0];
      return (cap && cap.id) || "";
    } catch (e) { return ""; }
  }

  function rerender() {
    if (!state.host) return;
    renderPaid(state.analysis, state.host, state.builders);
  }

  function mount() {
    const live = document.getElementById("pp-host");
    if (!live) return;
    const pay = P().pay;
    live.innerHTML = '<div class="pp-loading">' + esc(pay.loading) + "</div>";
    loadPayPal().then(function (paypal) {
      const box = document.getElementById("pp-host");
      if (!box) return;
      box.innerHTML = "";
      let btns;
      try {
        btns = paypal.Buttons({
          style: { layout: "vertical", shape: "pill", color: "gold", label: "paypal", height: 48, tagline: false },
          createOrder: function (data, actions) {
            note("", "");
            return actions.order.create({
              intent: "CAPTURE",
              application_context: {
                brand_name: "ceptall",
                shipping_preference: "NO_SHIPPING",
                user_action: "PAY_NOW"
              },
              purchase_units: [{
                description: CONFIG.itemDesc,
                amount: { currency_code: CONFIG.currency, value: CONFIG.amount }
              }]
            });
          },
          onApprove: function (data, actions) {
            note("", pay.capturing);
            return actions.order.capture().then(function (details) {
              const st = (details && details.status) || "";
              if (st !== "COMPLETED") {
                note("err", fmt(pay.notCompleted, { status: st || "-", id: (details && details.id) || data.orderID || "-" }));
                return;
              }
              const at = new Date();
              const rec = {
                provider: "paypal",
                orderId: details.id || data.orderID || "",
                captureId: captureIdOf(details),
                payerId: (details.payer && details.payer.payer_id) || "",
                status: "COMPLETED",
                amount: CONFIG.amount,
                currency: CONFIG.currency,
                product: CONFIG.productName,
                at: at.toISOString(),
                expiresAt: new Date(at.getTime() + Number(CONFIG.accessDays) * 86400000).toISOString()
              };
              savePurchase(rec);
              rerender();
              toast(pay.opened);
            }).catch(function () {
              note("err", pay.captureFail);
            });
          },
          onCancel: function () { note("", pay.cancel); },
          onError: function () { note("err", pay.error); }
        });
      } catch (e) {
        note("err", pay.noRender);
        return;
      }
      if (btns && typeof btns.isEligible === "function") {
        let ok = true;
        try { ok = btns.isEligible(); } catch (e) { ok = false; }
        if (!ok) { note("err", pay.noRender); return; }
      }
      const p = btns.render(box);
      if (p && typeof p.then === "function") {
        p.then(function () { note("", ""); }, function () {
          if (!box.querySelector("iframe")) note("err", pay.sdkFail);
        });
      }
    }).catch(function () {
      note("err", pay.sdkFail);
    });
  }

  /* ---------------- 렌더 ---------------- */
  function renderPaid(A, host, builders) {
    if (!host) return;
    state.analysis = A;
    state.builders = builders;
    state.host = host;
    if (isUnlocked()) {
      host.innerHTML = openBarHTML() + builders.paidHTML(A);
      // 버튼 이벤트는 app.js 가 렌더 뒤에 붙인다.
    } else {
      host.innerHTML = lockHTML(A);
      mount();
    }
    sync();
  }

  function init() {
    state.purch = loadPurchase();
    if (state.purch) {
      const exp = expiryOf(state.purch);
      if (exp !== null && exp <= Date.now()) {
        state.purch = null;
        state.expired = true;
        try { localStorage.removeItem(CONFIG.storageKey); } catch (e) {}
      }
    }
  }

  window.FT_PRO = {
    render: function (A, host, builders) { renderPaid(A, host, builders); },
    isUnlocked: isUnlocked,
    config: CONFIG,
    purchase: function () { return state.purch; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
