import { products, categories } from "../data/products.js";
import { addItem } from "./cart.js";
import { money, showToast } from "./ui.js";

let activeCategory = "all";

function stars(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

function cardTemplate(p) {
  return `
    <article class="card">
      <div class="card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
      </div>
      <div class="card-body">
        <span class="card-category">${p.category}</span>
        <h3 class="card-title">${p.name}</h3>
        <div class="stars">${stars(p.rating)}</div>
        <p class="card-desc">${p.description}</p>
        <div class="card-footer">
          <span class="price">${money(p.price)}</span>
          <button class="btn add-btn" data-id="${p.id}">Add</button>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  const list =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category === activeCategory);
  document.getElementById("product-grid").innerHTML = list
    .map(cardTemplate)
    .join("");
}

function renderFilters() {
  const box = document.getElementById("filters");
  box.innerHTML = categories
    .map(
      (c) =>
        `<button class="filter-btn ${c.key === activeCategory ? "active" : ""}" data-cat="${c.key}">${c.label}</button>`,
    )
    .join("");
}

export function initProducts() {
  renderFilters();
  renderProducts();

  document.getElementById("filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderFilters();
    renderProducts();
  });

  document.getElementById("product-grid").addEventListener("click", (e) => {
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    const product = products.find((p) => p.id === Number(btn.dataset.id));
    addItem(product);
    showToast(`${product.name} added to cart 🐾`, "success");
  });
}
