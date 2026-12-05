import { login, register, currentUser } from "./modules/auth.js";

const params = new URLSearchParams(window.location.search);
const redirect =
  params.get("redirect") === "checkout" ? "checkout.html" : "index.html";

if (currentUser()) window.location.href = redirect;

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const errorBox = document.getElementById("form-error");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.toggle("hidden", !message);
}

function switchTab(toRegister) {
  loginForm.classList.toggle("hidden", toRegister);
  registerForm.classList.toggle("hidden", !toRegister);
  tabLogin.classList.toggle("active", !toRegister);
  tabRegister.classList.toggle("active", toRegister);
  showError("");
}

tabLogin.addEventListener("click", () => switchTab(false));
tabRegister.addEventListener("click", () => switchTab(true));

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await login({
      email: document.getElementById("login-email").value,
      password: document.getElementById("login-password").value,
    });
    window.location.href = redirect;
  } catch (err) {
    showError(err.message);
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await register({
      name: document.getElementById("reg-name").value,
      email: document.getElementById("reg-email").value,
      password: document.getElementById("reg-password").value,
    });
    window.location.href = redirect;
  } catch (err) {
    showError(err.message);
  }
});
