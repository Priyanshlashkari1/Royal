/*
 * PRODUCT DISCOUNT MODULE
 * Edit PRODUCT_DISCOUNT_IDS to choose which product IDs receive the discount.
 * The discount is calculated from each product's original MRP (products.js price).
 */
(function (global) {
  "use strict";

  const PRODUCT_DISCOUNT_PERCENT = 5;
  const PRODUCT_DISCOUNT_IDS = [1,4];

  const eligibleIds = new Set(PRODUCT_DISCOUNT_IDS.map(Number));

  function getPrice(product) {
    if (!product || product.price === null || product.price === undefined || product.price === "") return null;
    const mrp = Number(product.price);
    if (!Number.isFinite(mrp)) return null;
    return eligibleIds.has(Number(product.id))
      ? Math.round((mrp * (1 - PRODUCT_DISCOUNT_PERCENT / 100)) * 100) / 100
      : mrp;
  }

  function getDiscountAmount(product) {
    const mrp = product && Number(product.price);
    const sellingPrice = getPrice(product);
    return sellingPrice === null || !Number.isFinite(mrp) ? 0 : Math.round((mrp - sellingPrice) * 100) / 100;
  }

  function getPriceHTML(product, formatPrice) {
    const sellingPrice = getPrice(product);
    if (sellingPrice === null) return '<div class="price ask">Ask for price</div>';
    const discountAmount = getDiscountAmount(product);
    if (discountAmount <= 0) return `<div class="price">${formatPrice(sellingPrice)}</div>`;
    return `<div class="price price-discount"><span class="price-mrp">${formatPrice(product.price)}</span><span class="price-sale">${formatPrice(sellingPrice)}</span><span class="price-discount-tag">${PRODUCT_DISCOUNT_PERCENT}% OFF</span></div>`;
  }

  global.RoyalDiscounts = Object.freeze({
    percent: PRODUCT_DISCOUNT_PERCENT,
    productIds: PRODUCT_DISCOUNT_IDS.slice(),
    getPrice,
    getDiscountAmount,
    getPriceHTML
  });
})(window);
