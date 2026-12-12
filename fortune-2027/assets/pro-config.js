/* =========================================================
   PayPal 결제 설정 — 2027 정미년 신년운세 심화 리포트
   ($2.99 · 30일 이용권)
   ---------------------------------------------------------
   Client ID 는 공개 값이라 프론트엔드에 두어도 됩니다.
   Secret key 는 절대 이 파일이나 GitHub 에 넣지 마세요.
   (서버 없이 PayPal JavaScript SDK 의 actions.order.capture() 로만 확인합니다)
   ========================================================= */
window.PAYPAL_CONFIG = {
  clientId: "BAAeTO2wh0AOvZnensGcDulQF-lwOSKzJBvh9-LALhnGeVCalm7EO4eif_Hh4KZat4m03_AT6GLWE3zRik",
  currency: "USD",
  intent: "capture",
  amount: "2.99",
  priceText: "$2.99",
  // PayPal JavaScript SDK — Client ID / USD / capture
  sdkUrl: "https://www.paypal.com/sdk/js?client-id=BAAeTO2wh0AOvZnensGcDulQF-lwOSKzJBvh9-LALhnGeVCalm7EO4eif_Hh4KZat4m03_AT6GLWE3zRik&currency=USD&intent=capture",
  // 기간제 이용권 — 결제 완료 시점부터 accessDays일
  accessDays: 30,
  productName: "2027 정미년 신년운세 심화 리포트",
  itemDesc: "ceptall 2027 New Year Fortune Deep Report",
  // 이 앱 전용 저장 키 (기존 타로·사주 3종 올패스와는 별도 상품)
  storageKey: "ceptall_fortune2027_v1"
};
