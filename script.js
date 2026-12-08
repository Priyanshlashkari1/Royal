const WHATSAPP_NUMBER = "918487807064";
const CAT_DISPLAY = {"Pastes, Mayonise, Dressings and": "Pastes, Mayo & Dressings", "Dryfruit": "Dry Fruits & Nuts", "Cookies, Biscuits": "Cookies & Biscuits", "Sharbats and Syrups": "Sharbats & Syrups", "McCain Frozen Foods": "McCain Frozen Foods", "Sauces, Seasonings, Curry, Past": "Sauces & Seasonings", "Olives, Canned and Pickled Food": "Olives, Canned & Pickles", "Olive Oils": "Olive & Gourmet Oils", "Tang & Beverages": "Tang & Beverages", "Coffees and Milk Additives": "Coffees & Additives", "Snacks & Dips": "Snacks & Dips", "Instant Teas and Premix": "Instant Teas & Premix", "Healthy Bars": "Healthy Bars", "Health Essentials": "Health Essentials", "Peanut Butter, Jams, Honeys and": "Spreads, Jams & Honey", "Butter, Cheese & Tofu": "Butter, Cheese & Tofu", "Chocolates, Candies & Toffees": "Chocolates & Candies", "Cereals, Exotic Flour, Sweetner": "Cereals, Flours & Sweeteners", "Saffron": "Saffron", "Mouth Fresheners": "Mouth Fresheners", "Mukhwaas, Premium Spices": "Mukhwaas & Premium Spices", "Baking Items": "Baking Items", "Dates": "Dates", "Chewing Gums": "Chewing Gums", "Food Additives": "Food Additives", "Pastas, Vermicelli, Millets": "Pastas, Vermicelli, Millets"};

const PAGE_NUM = Number(document.body.dataset.page || 1);
let selectedPaymentMethod = "UPI";
const urlParams = new URLSearchParams(window.location.search);

const state = {
  selectedCategory: urlParams.get("category") || "all",
  searchText: urlParams.get("q") || "",
  sortBy: "featured",
  catalogPage: 1,
  perPage: 24,
  cart: {}
};

try {
  const saved = localStorage.getItem("royals_cart_v2");
  if (saved) state.cart = JSON.parse(saved);
} catch (e) {}

function saveCart() {
  try { localStorage.setItem("royals_cart_v2", JSON.stringify(state.cart)); } catch (e) {}
}

const $ = (id) => document.getElementById(id);
function safeText(v) {
  return String(v).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function formatPrice(p) {
  const n = Number(p);
  return Number.isFinite(n) && String(p).trim() !== "" ? "₹" + n.toLocaleString("en-IN") : "₹" + String(p);
}
function displayCat(c) { return CAT_DISPLAY[c] || c; }
function imgSrc(p) { return p.image ? "images/" + encodeURIComponent(p.image) : ""; }

let toastTimer = null;
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function findProduct(id) { return ITEMS.find((it) => it.id === id) || null; }

function productCardHTML(product) {
  const qty = state.cart[product.id] || 0;
  const src = imgSrc(product);
  const imgHTML = src
    ? `<img src="${src}" alt="${safeText(product.name)}" loading="lazy">`
    : `<span class="fallback">${safeText(product.name.slice(0,2).toUpperCase())}</span>`;
  const priceHTML = RoyalDiscounts.getPriceHTML(product, formatPrice);
  const btnHTML = qty > 0
    ? `<div class="step"><button type="button" data-change="-1" aria-label="Decrease quantity">&minus;</button><span>${qty}</span><button type="button" data-change="1" aria-label="Increase quantity">+</button></div>`
    : `<button class="add" type="button" data-change="1">Add to Cart</button>`;

  return `
    <article class="card" data-id="${product.id}">
      <button class="photo-btn" type="button" data-quick="${product.id}" aria-label="Quick view ${safeText(product.name)}">
        ${imgHTML}
        <span class="quick-pill">Quick View</span>
      </button>
      <div class="category-label">${safeText(displayCat(product.category))}</div>
      <div class="name">${safeText(product.name)}</div>
      <div class="card-foot">${priceHTML}${btnHTML}</div>
    </article>`;
}

function renderFooterCats() {
  const topCats = ["Dryfruit", "Coffees and Milk Additives", "Sauces, Seasonings, Curry, Past", "Olive Oils", "Chocolates, Candies & Toffees", "Beverages", "McCain Frozen Foods", "Saffron", "Mukhwaas, Premium Spices", "Mouth Fresheners", "Baking Items", "Dates", "Butter, Cheese & Tofu", "Food Additives"];
  $("footerCats").innerHTML = topCats.map((c) => `<li><a href="catalog.html?category=${encodeURIComponent(c)}">${safeText(displayCat(c))}</a></li>`).join("");
}

function renderPage1() {
  const heroIds = [54, 362, 533];
  const heroPicks = heroIds.map(findProduct).filter(Boolean);
  $("heroStage").innerHTML = heroPicks.map((p) => `
    <button class="hero-pedestal" type="button" data-quick="${p.id}">
      <img src="${imgSrc(p)}" alt="${safeText(p.name)}">
      <span>${safeText(p.name)}</span>
    </button>`).join("");

  const cats = [];
  const counts = {};
  ITEMS.forEach((it) => {
    if (!counts[it.category]) { cats.push(it.category); counts[it.category] = 0; }
    counts[it.category]++;
  });
  const categoryList = $("homepageCategoryList");
  const categoryTrigger = $("homepageCategoryTrigger");
  const categoryMenu = $("homepageCategoryMenu");

  if (categoryList && categoryTrigger && categoryMenu) {
    categoryList.innerHTML = cats.map((cat) => `
      <a class="category-menu-item" role="menuitem"
        href="catalog.html?category=${encodeURIComponent(cat)}">
        <span>${safeText(displayCat(cat))}</span>
        <span class="category-menu-count">${counts[cat]}</span>
      </a>`).join("");

    const closeCategoryMenu = () => {
      categoryMenu.hidden = true;
      categoryTrigger.setAttribute("aria-expanded", "false");
      categoryTrigger.classList.remove("is-open");
    };

    const positionCategoryMenu = () => {
      if (categoryMenu.hidden) return;
      const triggerRect = categoryTrigger.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = window.innerHeight;
      const panelWidth = Math.min(380, Math.max(220, viewportWidth - 24));
      const left = Math.max(12, Math.min(triggerRect.left, viewportWidth - panelWidth - 12));
      const top = Math.min(triggerRect.bottom + 8, viewportHeight - 180);
      const availableHeight = Math.max(160, viewportHeight - top - 12);

      categoryMenu.style.position = "fixed";
      categoryMenu.style.left = `${left}px`;
      categoryMenu.style.top = `${top}px`;
      categoryMenu.style.right = "auto";
      categoryMenu.style.bottom = "auto";
      categoryMenu.style.width = `${panelWidth}px`;
      categoryMenu.style.maxHeight = `${Math.min(420, availableHeight)}px`;
    };

    categoryTrigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = categoryMenu.hidden;
      categoryMenu.hidden = !willOpen;
      categoryTrigger.setAttribute("aria-expanded", String(willOpen));
      categoryTrigger.classList.toggle("is-open", willOpen);
      if (willOpen) requestAnimationFrame(positionCategoryMenu);
    });

    window.addEventListener("resize", positionCategoryMenu);
    window.addEventListener("scroll", positionCategoryMenu, true);

    categoryMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeCategoryMenu();
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".category-menu")) closeCategoryMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !categoryMenu.hidden) {
        closeCategoryMenu();
        categoryTrigger.focus();
      }
    });
  }

  BestSellers.render(findProduct, productCardHTML);
}

function renderChips() {
  const cats = [];
  const counts = {};
  ITEMS.forEach((it) => {
    if (!counts[it.category]) { cats.push(it.category); counts[it.category] = 0; }
    counts[it.category]++;
  });
  let html = `<button class="chip" type="button" data-category="all" aria-pressed="${state.selectedCategory === "all"}">All Products <span class="chip-n">(${ITEMS.length})</span></button>`;
  cats.forEach((c) => {
    html += `<button class="chip" type="button" data-category="${safeText(c)}" aria-pressed="${state.selectedCategory === c}">${safeText(displayCat(c))} <span class="chip-n">(${counts[c]})</span></button>`;
  });
  $("chips").innerHTML = html;
}

function getFilteredProducts() {
  const words = state.searchText.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = ITEMS.filter((p) => {
    const catOk = state.selectedCategory === "all" || p.category === state.selectedCategory;
    if (!catOk) return false;
    if (words.length === 0) return true;
    const hay = (p.name + " " + p.category + " " + displayCat(p.category)).toLowerCase();
    return words.every((w) => hay.includes(w));
  });
  if (state.sortBy === "az") filtered.sort((a, b) => a.name.localeCompare(b.name));
  else if (state.sortBy === "low") filtered.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  else if (state.sortBy === "high") filtered.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  return filtered;
}

function renderCatalog() {
  const list = getFilteredProducts();
  const totalPages = Math.max(1, Math.ceil(list.length / state.perPage));
  if (state.catalogPage > totalPages) state.catalogPage = totalPages;
  const start = (state.catalogPage - 1) * state.perPage;
  const pageItems = list.slice(start, start + state.perPage);

  $("grid").innerHTML = pageItems.map(productCardHTML).join("");
  $("empty").hidden = list.length > 0;
  $("catalogTitle").textContent = state.selectedCategory === "all" ? "All Gourmet Products" : displayCat(state.selectedCategory);
  $("meta").textContent = `${list.length} of ${ITEMS.length} products · MRP shown`;
  $("activeFilterLabel").textContent = state.searchText.trim()
    ? `Search: "${state.searchText.trim()}" (${list.length} results)`
    : (state.selectedCategory === "all" ? "Showing all 20 departments" : `Department: ${displayCat(state.selectedCategory)}`);
  $("resetFiltersBtn").hidden = (state.selectedCategory === "all" && !state.searchText.trim());

  if (totalPages <= 1) { $("pagination").innerHTML = ""; return; }
  let pgHtml = `<button class="pg-btn" type="button" data-pg="${state.catalogPage - 1}" ${state.catalogPage === 1 ? "disabled" : ""}>&larr; Prev</button>`;
  const startPg = Math.max(1, state.catalogPage - 2);
  const endPg = Math.min(totalPages, startPg + 4);
  for (let i = startPg; i <= endPg; i++) {
    pgHtml += `<button class="pg-btn ${i === state.catalogPage ? "active" : ""}" type="button" data-pg="${i}">${i}</button>`;
  }
  pgHtml += `<button class="pg-btn" type="button" data-pg="${state.catalogPage + 1}" ${state.catalogPage === totalPages ? "disabled" : ""}>Next &rarr;</button>`;
  $("pagination").innerHTML = pgHtml;
}

function changeQty(productId, delta) {
  const product = findProduct(productId);
  if (!product) return;
  if (product.price === null || product.price === undefined) {
    showToast("Price on request — use WhatsApp to inquire.");
    return;
  }
  const next = (state.cart[productId] || 0) + delta;
  if (next > 0) state.cart[productId] = next;
  else delete state.cart[productId];
  saveCart();
  if (PAGE_NUM === 1) renderPage1(); else renderCatalog();
  renderCart();
  if (delta > 0 && next === 1) showToast(`Added "${product.name}" to cart`);
}

function openQuickView(productId) {
  const p = findProduct(productId);
  if (!p) return;
  const src = imgSrc(p);
  $("modalStage").innerHTML = src ? `<img src="${src}" alt="${safeText(p.name)}">` : `<span class="fallback">${safeText(p.name.slice(0,2).toUpperCase())}</span>`;
  $("modalCat").textContent = displayCat(p.category);
  $("modalTitle").textContent = p.name;
  const modalSellingPrice = RoyalDiscounts.getPrice(p);
  $("modalPrice").innerHTML = modalSellingPrice === null
    ? "Ask for price"
    : (RoyalDiscounts.getDiscountAmount(p) > 0
      ? `<span class="price-mrp">${formatPrice(p.price)}</span> <span class="price-sale">${formatPrice(modalSellingPrice)}</span> <span class="price-discount-tag">${RoyalDiscounts.percent}% OFF</span>`
      : formatPrice(modalSellingPrice));
  const waInq = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Royal's Gourmet, I'd like to inquire about: " + p.name)}`;
  const addBtn = (p.price !== null && p.price !== undefined) ? `<button class="btn btn-primary" type="button" id="modalAddBtn">Add to Cart</button>` : "";
  $("modalActions").innerHTML = `${addBtn}<a class="btn btn-outline" href="${waInq}" target="_blank" rel="noopener">Inquire on WhatsApp</a>`;
  const mAdd = $("modalAddBtn");
  if (mAdd) mAdd.addEventListener("click", () => { changeQty(p.id, 1); $("quickModal").hidden = true; });
  $("quickModal").hidden = false;
}

function getCartSubtotalForCoupon() {
  return Object.keys(state.cart).reduce((sum, id) => {
    const p = findProduct(Number(id));
    const qty = Number(state.cart[id]) || 0;
    const sellingPrice = p ? RoyalDiscounts.getPrice(p) : null;
    return sum + (sellingPrice !== null && qty > 0 ? sellingPrice * qty : 0);
  }, 0);
}

function validateCheckoutDetails(showMessage = false) {
  const name = ($("cName")?.value || "").trim();
  const phone = ($("cPhone")?.value || "").trim();
  const address = ($("cAddr")?.value || "").trim();
  const phoneDigits = phone.replace(/\D/g, "");
  const normalizedPhone = phoneDigits.length === 12 && phoneDigits.startsWith("91")
    ? phoneDigits.slice(2)
    : phoneDigits;
  let message = "";

  if (name.length < 2) message = "Please enter your name.";
  else if (!/^[6-9]\d{9}$/.test(normalizedPhone)) message = "Please enter a valid 10-digit Indian mobile number.";
  else if (address.length < 8) message = "Please enter your complete delivery address (at least 8 characters).";

  if (showMessage && message) showToast(message);
  return !message;
}

function buildWhatsAppMsg() {
  // Read the live form values at click time (never rely on a cached href/message).
  const name = ($("cName")?.value || "").trim();
  const phone = ($("cPhone")?.value || "").trim();
  const addr = ($("cAddr")?.value || "").trim();
  const activePayment = $("paymentOptions")?.querySelector('button[data-payment][aria-pressed="true"]');
  const payment = activePayment?.dataset.payment || selectedPaymentMethod || "Not selected";
  const rows = Object.keys(state.cart)
    .map((id) => ({ p: findProduct(Number(id)), q: Number(state.cart[id]) || 0 }))
    .filter((r) => r.p && r.q > 0);

  let subtotal = 0;
  let msg = "NEW ORDER - ROYAL'S DRY FRUITS AND GOURMET\n\n";
  msg += `Customer name: ${name || "Not provided"}\n`;
  msg += `Customer mobile: ${phone || "Not provided"}\n`;
  msg += `Delivery address: ${addr || "Not provided"}\n`;
  msg += `Payment preference: ${payment}\n\n`;
  msg += "ORDER ITEMS\n";
  rows.forEach((r, index) => {
    const mrp = Number(r.p.price) || 0;
    const unitPrice = RoyalDiscounts.getPrice(r.p) ?? mrp;
    const lineTotal = unitPrice * r.q;
    subtotal += lineTotal;
    const priceDescription = RoyalDiscounts.getDiscountAmount(r.p) > 0
      ? `MRP: ${formatPrice(mrp)} | ${RoyalDiscounts.percent}% OFF | Unit: ${formatPrice(unitPrice)}`
      : `Unit: ${formatPrice(unitPrice)}`;
    msg += `${index + 1}. ${r.p.name} | Qty: ${r.q} | ${priceDescription} | Total: ${formatPrice(lineTotal)}\n`;
  });

  const discount = Number(RoyalCoupons.getDiscount(subtotal)) || 0;
  const couponCode = RoyalCoupons.getAppliedCode();
  if (couponCode && discount > 0) {
    msg += `\nCoupon: ${couponCode}\nDiscount: -${formatPrice(discount)}\n`;
  }
  msg += `\nSubtotal: ${formatPrice(subtotal)}\n`;
  msg += `Grand Total: ${formatPrice(Math.max(0, subtotal - discount))}\n`;
  msg += "\nPlease confirm product availability, delivery charges and order details.";
  return msg;
}

function renderCart() {
  const rows = Object.keys(state.cart).map((id) => ({ p: findProduct(Number(id)), q: state.cart[id] })).filter((r) => r.p && r.q > 0);
  let totalQty = 0, totalAmt = 0;
  if (rows.length === 0) {
    $("lines").innerHTML = `<div class="empty-cart">
      <div class="empty-cart-icon" aria-hidden="true">🛍</div>
      <h3>Your cart is waiting</h3>
      <p>You haven't added anything yet. Explore our collection and find something you love.</p>
      <a class="empty-cart-link" href="catalog.html">Explore products <span aria-hidden="true">→</span></a>
    </div>`;
  } else {
    $("lines").innerHTML = rows.map((r) => {
      const unitPrice = RoyalDiscounts.getPrice(r.p) ?? (Number(r.p.price) || 0);
      totalQty += r.q; totalAmt += unitPrice * r.q;
      const hasDiscount = RoyalDiscounts.getDiscountAmount(r.p) > 0;
      return `<article class="line" data-id="${r.p.id}">
        <img class="line-thumb" src="${imgSrc(r.p)}" alt="${safeText(r.p.name)}">
        <div class="line-main">
          <div class="line-top">
            <div class="line-name">${safeText(r.p.name)}</div>
            <div class="line-amt">${formatPrice(unitPrice * r.q)}</div>
          </div>
          <div class="line-unit">${hasDiscount ? `<span class="price-mrp">${formatPrice(r.p.price)}</span> ` : ""}${formatPrice(unitPrice)} each${hasDiscount ? ` <span class="price-discount-tag">${RoyalDiscounts.percent}% OFF</span>` : ""}</div>
          <div class="line-actions">
            <span class="mini" aria-label="Quantity controls">
              <button type="button" data-change="-1" aria-label="Decrease quantity">&minus;</button>
              <span>${r.q}</span>
              <button type="button" data-change="1" aria-label="Increase quantity">+</button>
            </span>
            <button class="remove" type="button" data-remove="1">Remove</button>
          </div>
        </div>
      </article>`;
    }).join("");
  }
  $("cartN").textContent = totalQty;
  const cartCountLabel = $("cartCountLabel");
  if (cartCountLabel) cartCountLabel.textContent = totalQty;
  RoyalCoupons.validateCart(totalAmt);
  const discount = RoyalCoupons.getDiscount(totalAmt);
  const finalTotal = Math.max(0, totalAmt - discount);
  if ($("subtotalAmount")) $("subtotalAmount").textContent = formatPrice(totalAmt);
  $("total").textContent = formatPrice(finalTotal);
  if ($("discountRow")) $("discountRow").hidden = !(RoyalCoupons.getAppliedCode() && discount > 0);
  if ($("discountAmount")) $("discountAmount").textContent = "−" + formatPrice(discount);
  if ($("appliedCouponLabel")) $("appliedCouponLabel").textContent = RoyalCoupons.getAppliedCode() ? `(${RoyalCoupons.getAppliedCode()})` : "";
  const waBtn = $("wa");
  const detailsValid = validateCheckoutDetails(false);
  const checkoutReady = rows.length > 0 && detailsValid;
  if (waBtn) {
    waBtn.setAttribute("aria-disabled", checkoutReady ? "false" : "true");
    waBtn.classList.toggle("is-disabled", !checkoutReady);
    waBtn.href = checkoutReady
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMsg())}`
      : `https://wa.me/${WHATSAPP_NUMBER}`;
  }
}

// Bindings
$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const qv = $("q").value.trim();
  if (PAGE_NUM === 1) window.location.href = "catalog.html?q=" + encodeURIComponent(qv);
  else { state.searchText = qv; state.catalogPage = 1; renderCatalog(); }
});
if (PAGE_NUM === 2) {
  $("q").value = state.searchText;
  $("q").addEventListener("input", (e) => { state.searchText = e.target.value; state.catalogPage = 1; renderCatalog(); });
  $("sort").addEventListener("change", (e) => { state.sortBy = e.target.value; state.catalogPage = 1; renderCatalog(); });
  $("resetFiltersBtn").addEventListener("click", () => {
    state.selectedCategory = "all"; state.searchText = ""; $("q").value = ""; state.catalogPage = 1; renderChips(); renderCatalog();
  });
  $("chips").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-category]");
    if (!btn) return;
    state.selectedCategory = btn.dataset.category; state.catalogPage = 1; renderChips(); renderCatalog();
  });
  $("pagination").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-pg]");
    if (!btn || btn.disabled) return;
    state.catalogPage = Number(btn.dataset.pg); renderCatalog(); window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

document.addEventListener("click", (e) => {
  const qv = e.target.closest("[data-quick]");
  if (qv) { openQuickView(Number(qv.dataset.quick)); return; }
  const chg = e.target.closest(".card button[data-change]");
  if (chg) changeQty(Number(chg.closest(".card").dataset.id), Number(chg.dataset.change));
});
$("lines").addEventListener("click", (e) => {
  const row = e.target.closest(".line");
  if (!row) return;
  const id = Number(row.dataset.id);
  if (e.target.closest("[data-remove]")) { delete state.cart[id]; saveCart(); if (PAGE_NUM === 1) renderPage1(); else renderCatalog(); renderCart(); return; }
  const chg = e.target.closest("button[data-change]");
  if (chg) changeQty(id, Number(chg.dataset.change));
});

$("openCart").addEventListener("click", () => { $("layer").hidden = false; renderCart(); });
$("footerCartBtn").addEventListener("click", () => { $("layer").hidden = false; renderCart(); });
$("closeCart").addEventListener("click", () => { $("layer").hidden = true; });
$("scrim").addEventListener("click", () => { $("layer").hidden = true; });
$("closeModal").addEventListener("click", () => { $("quickModal").hidden = true; });
$("modalScrim").addEventListener("click", () => { $("quickModal").hidden = true; });
$("cName").addEventListener("input", renderCart);
$("cPhone").addEventListener("input", renderCart);
$("cAddr").addEventListener("input", renderCart);
RoyalCoupons.init({ getSubtotal: getCartSubtotalForCoupon, formatPrice, renderCart });
// Single, guarded checkout handler. stopImmediatePropagation prevents any older
// or accidentally duplicated click listener from opening a second WhatsApp tab.
const whatsappCheckoutButton = $("wa");
if (whatsappCheckoutButton && !whatsappCheckoutButton.dataset.checkoutBound) {
  whatsappCheckoutButton.dataset.checkoutBound = "true";
  let checkoutInProgress = false;
  whatsappCheckoutButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (checkoutInProgress) return;

    const rowsExist = Object.keys(state.cart).some((id) => {
      const product = findProduct(Number(id));
      return product && Number(state.cart[id]) > 0;
    });
    if (!rowsExist) {
      showToast("Please add at least one product before checkout.");
      return;
    }

    if (!validateCheckoutDetails(true)) {
      const firstMissing = !($("cName").value || "").trim() ? $("cName")
        : !/^[6-9]\d{9}$/.test((($("cPhone").value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""))) ? $("cPhone")
        : $("cAddr");
      firstMissing.focus();
      return;
    }

    const message = buildWhatsAppMsg();
    const checkoutUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    checkoutInProgress = true;
    whatsappCheckoutButton.setAttribute("aria-disabled", "true");
    whatsappCheckoutButton.style.pointerEvents = "none";

    // One navigation per click. Direct navigation avoids popup blockers and
    // ensures WhatsApp Web/app receives the freshly generated order message.
    window.location.assign(checkoutUrl);
  }, { capture: true });
}

$("paymentOptions").addEventListener("click", (e) => {
  const button = e.target.closest("button[data-payment]");
  if (!button) return;
  selectedPaymentMethod = button.dataset.payment;
  $("paymentOptions").querySelectorAll("button[data-payment]").forEach((option) => {
    const active = option.dataset.payment === selectedPaymentMethod;
    option.classList.toggle("is-selected", active);
    option.setAttribute("aria-pressed", active ? "true" : "false");
  });
  renderCart();
});
$("backToTopBtn").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("copyPhoneBtn").addEventListener("click", () => {
  const num = "+91 8487807064";
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(num).then(() => showToast("Copied: " + num));
  else showToast("WhatsApp: " + num);
});
$("callbackForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const val = $("cbInput").value.trim();
  if (val.length < 6) { $("cbMsg").textContent = "Please enter a valid phone number or email."; return; }
  $("cbMsg").textContent = "Thanks! We'll reach out to " + val + " shortly.";
  $("cbInput").value = "";
  showToast("Callback request received!");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { $("quickModal").hidden = true; $("layer").hidden = true; }
});

$("year").textContent = new Date().getFullYear();
renderFooterCats();
if (PAGE_NUM === 1) renderPage1();
else { renderChips(); renderCatalog(); }
renderCart();
