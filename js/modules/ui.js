import { logout, currentUser } from "./auth.js";
import { getCart, getCount, getTotal, changeQty, removeItem } from "./cart.js";

export function money(value) {
  return `$${value.toFixed(2)}`;
}

export function showToast(message, type = "") {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }
  toast.className = `toast ${type}`;
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => toast.classList.remove("show"), 2500);
}

export function renderAuthArea() {
  const area = document.getElementById("auth-area");
  if (!area) return;
  const user = currentUser();
  area.innerHTML = user
    ? `<span class="user-chip">👤 ${user.name.split(" ")[0]}</span>
       <button class="btn btn-outline" id="logout-btn">Log out</button>`
    : `<a href="login.html" class="btn btn-outline">Log in</a>`;

  document.getElementById("logout-btn")?.addEventListener("click", () => {
    logout();
    showToast("You have logged out");
    renderAuthArea();
  });
}

export function renderCart() {
  const container = document.getElementById("cart-items");
  const cart = getCart();
  if (!container) return;

  container.innerHTML = cart.length
    ? cart
        .map(
          (i) => `
      <div class="cart-item">
        <img src="${i.image}" alt="${i.name}">
        <div class="cart-item-info">
          <strong>${i.name}</strong><br>${money(i.price)}
          <div class="qty">
            <button data-action="dec" data-id="${i.id}">−</button>
            <span>${i.qty}</span>
            <button data-action="inc" data-id="${i.id}">+</button>
          </div>
        </div>
        <button class="remove-btn" data-action="remove" data-id="${i.id}" aria-label="Remove">✕</button>
      </div>`,
        )
        .join("")
    : '<p class="cart-empty">Your cart is empty 🐾</p>';

  document.getElementById("cart-total").textContent = money(getTotal());
  document.getElementById("cart-count").textContent = getCount();
  document.getElementById("checkout-btn").disabled = cart.length === 0;
}

export function initCartEvents() {
  const cartEl = document.getElementById("cart");
  const overlay = document.getElementById("overlay");
  const toggle = () => {
    cartEl.classList.toggle("open");
    overlay.classList.toggle("open");
  };

  document.getElementById("cart-toggle").addEventListener("click", toggle);
  document.getElementById("cart-close").addEventListener("click", toggle);
  overlay.addEventListener("click", toggle);

  document.getElementById("cart-items").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    if (btn.dataset.action === "inc") changeQty(id, 1);
    if (btn.dataset.action === "dec") changeQty(id, -1);
    if (btn.dataset.action === "remove") removeItem(id);
  });

  document.getElementById("checkout-btn").addEventListener("click", () => {
    window.location.href = currentUser()
      ? "checkout.html"
      : "login.html?redirect=checkout";
  });

  document.addEventListener("cart:updated", renderCart);
  renderCart();
}
