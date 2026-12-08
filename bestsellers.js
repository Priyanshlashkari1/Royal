/*
 * BEST SELLERS MODULE
 * Change BESTSELLER_PRODUCT_IDS to maintain the homepage Best Sellers selection.
 */
(function (global) {
  "use strict";

  const BESTSELLER_PRODUCT_IDS = [4, 54, 173, 305, 362, 533, 561, 617];

  function render(findProduct, productCardHTML) {
    const target = document.getElementById("featuredGrid");
    if (!target) return;
    target.innerHTML = BESTSELLER_PRODUCT_IDS
      .map(findProduct)
      .filter(Boolean)
      .map(productCardHTML)
      .join("");
  }

  global.BestSellers = Object.freeze({
    productIds: BESTSELLER_PRODUCT_IDS.slice(),
    render
  });
})(window);
