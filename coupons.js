/* Royal's Dry Fruits & Gourmet — coupon configuration and checkout UI.
   Client-side coupons must be verified by the shop before accepting payment. */
window.RoyalCoupons = (() => {
  const COUPONS = {
    ROYAL10: { type: "percent", value: 10, minOrder: 1000, label: "10% off" },
    SAVE50: { type: "fixed", value: 50, minOrder: 500, label: "₹50 off on orders of ₹500+" }
  };
  let appliedCode = null;
  let context = null;
  const el = (id) => document.getElementById(id);
  const money = (value) => context.formatPrice(value);
  function showMessage(text, type = "") {
    const node = el("couponMessage");
    if (!node) return;
    node.textContent = text;
    node.className = "coupon-message" + (type ? " is-" + type : "");
  }
  function getAppliedCode() { return appliedCode; }
  function getDiscount(subtotal) {
    const coupon = COUPONS[appliedCode];
    if (!coupon || subtotal <= 0 || subtotal < coupon.minOrder) return 0;
    const discount = coupon.type === "percent" ? subtotal * coupon.value / 100 : coupon.value;
    return Math.min(subtotal, Math.max(0, discount));
  }
  function validateCart(subtotal) {
    const coupon = COUPONS[appliedCode];
    if (coupon && (subtotal <= 0 || subtotal < coupon.minOrder)) {
      appliedCode = null;
      showMessage("Coupon removed because the cart no longer meets the minimum order value.", "error");
    }
    updateOffers();
  }
  function apply(code) {
    const input = el("couponInput");
    const value = String(code ?? input.value).trim().toUpperCase();
    if (input) input.value = value;
    const coupon = COUPONS[value];
    const subtotal = context.getSubtotal();
    if (!value) { appliedCode = null; showMessage("Please enter a coupon code.", "error"); }
    else if (!coupon) { appliedCode = null; showMessage("Invalid coupon code. Please try an available code.", "error"); }
    else if (subtotal <= 0) { appliedCode = null; showMessage("Add products to your cart before applying a coupon.", "error"); }
    else if (subtotal < coupon.minOrder) {
      appliedCode = null;
      showMessage(`Add ${money(coupon.minOrder - subtotal)} more to use ${value}.`, "error");
    } else {
      appliedCode = value;
      showMessage(`${value} applied successfully — ${coupon.label}.`, "success");
    }
    context.renderCart();
  }
  function updateOffers() {
    const subtotal = context.getSubtotal();
    const list = el("availableCouponList");
    if (!list) return;
    list.replaceChildren();
    Object.entries(COUPONS).forEach(([code, coupon]) => {
      const eligible = subtotal > 0 && subtotal >= coupon.minOrder;
      const card = document.createElement("div");
      card.className = "available-coupon";
      const info = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = code;
      const description = document.createElement("span");
      description.textContent = coupon.label + (eligible ? " · Eligible" : coupon.minOrder > subtotal ? ` · Add ${money(coupon.minOrder - subtotal)} more` : " · Add products");
      info.append(title, description);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = appliedCode === code ? "Applied" : "Use";
      button.disabled = appliedCode === code;
      button.setAttribute("aria-label", `Apply ${code} coupon`);
      button.addEventListener("click", () => apply(code));
      card.append(info, button);
      list.append(card);
    });
  }
  function init(config) {
    context = config;
    el("applyCouponBtn").addEventListener("click", () => apply());
    el("couponInput").addEventListener("keydown", (event) => {
      if (event.key === "Enter") { event.preventDefault(); apply(); }
    });
    el("couponInput").addEventListener("input", () => {
      if (appliedCode) {
        appliedCode = null;
        showMessage("Enter the code and select Apply.");
        context.renderCart();
      }
    });
    updateOffers();
  }
  return { init, apply, getDiscount, getAppliedCode, validateCart };
})();
