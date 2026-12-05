import { currentUser, saveOrder } from "./modules/auth.js";
import { getCart, getTotal, clearCart } from "./modules/cart.js";
import {
  formatCardNumber,
  formatExpiry,
  isValidCard,
  isValidExpiry,
  isValidCVV,
  detectBrand,
  processPayment,
} from "./modules/payment.js";
import { money } from "./modules/ui.js";

const FREE_SHIPPING_FROM = 50;
const SHIPPING_COST = 4.99;

// Route guards: must be logged in and have items in the cart
if (!currentUser()) window.location.href = "login.html?redirect=checkout";
if (getCart().length === 0) window.location.href = "index.html";

const form = document.getElementById("payment-form");
const nameInput = document.getElementById("card-name");
const numberInput = document.getElementById("card-number");
const expiryInput = document.getElementById("card-expiry");
const cvvInput = document.getElementById("card-cvv");
const payBtn = document.getElementById("pay-btn");
const formError = document.getElementById("form-error");

function getShipping() {
  return getTotal() >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;
}

function renderSummary() {
  const items = getCart();
  document.getElementById("summary-items").innerHTML = items
    .map(
      (i) => `
      <div class="summary-line">
        <span>${i.name} × ${i.qty}</span>
        <span>${money(i.price * i.qty)}</span>
      </div>`,
    )
    .join("");

  const shipping = getShipping();
  document.getElementById("summary-subtotal").textContent = money(getTotal());
  document.getElementById("summary-shipping").textContent =
    shipping === 0 ? "Free" : money(shipping);
  document.getElementById("summary-total").textContent = money(
    getTotal() + shipping,
  );
}

function setError(inputEl, errorId, message) {
  inputEl.classList.toggle("invalid", Boolean(message));
  document.getElementById(errorId).textContent = message;
  return !message;
}

function validate() {
  const okName = setError(
    nameInput,
    "err-name",
    nameInput.value.trim().length < 3 ? "Enter the name on the card" : "",
  );
  const okNumber = setError(
    numberInput,
    "err-number",
    isValidCard(numberInput.value) ? "" : "Invalid card number",
  );
  const okExpiry = setError(
    expiryInput,
    "err-expiry",
    isValidExpiry(expiryInput.value) ? "" : "Invalid or expired date",
  );
  const okCvv = setError(
    cvvInput,
    "err-cvv",
    isValidCVV(cvvInput.value) ? "" : "Invalid CVV",
  );
  return okName && okNumber && okExpiry && okCvv;
}

// Live input formatting
numberInput.addEventListener("input", () => {
  numberInput.value = formatCardNumber(numberInput.value);
  const brand = detectBrand(numberInput.value);
  document.getElementById("card-brand").textContent = brand
    ? `💳 ${brand}`
    : "";
});
expiryInput.addEventListener("input", () => {
  expiryInput.value = formatExpiry(expiryInput.value);
});
cvvInput.addEventListener("input", () => {
  cvvInput.value = cvvInput.value.replace(/\D/g, "");
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.classList.add("hidden");
  if (!validate()) return;

  const total = getTotal() + getShipping();
  const items = getCart();

  payBtn.disabled = true;
  payBtn.textContent = "Processing payment...";

  try {
    const receipt = await processPayment({ number: numberInput.value }, total);

    saveOrder({
      id: receipt.orderId,
      date: receipt.date,
      total: receipt.total,
      items,
      payment: `${receipt.brand} •••• ${receipt.last4}`,
    });
    clearCart();

    document.getElementById("checkout-view").classList.add("hidden");
    document.getElementById("confirmation-view").classList.remove("hidden");
    document.getElementById("order-number").textContent =
      `Order ${receipt.orderId}`;
    document.getElementById("order-detail").textContent =
      `Total paid: ${money(receipt.total)} with ${receipt.brand} ending in ${receipt.last4}`;
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.remove("hidden");
    payBtn.disabled = false;
    payBtn.textContent = "Pay now";
  }
});

renderSummary();
