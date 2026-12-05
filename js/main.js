import { initProducts } from "./modules/products.js";
import { initCartEvents, renderAuthArea, showToast } from "./modules/ui.js";

initProducts();
initCartEvents();
renderAuthArea();

document.getElementById("contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  showToast("Thanks! Message sent (demo) 🐾", "success");
  e.target.reset();
});
