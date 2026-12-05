// Simulated authentication using localStorage.
// NOTE: Real apps must NEVER store credentials client-side. Portfolio demo only.

const USERS_KEY = "patafeliz_users";
const SESSION_KEY = "patafeliz_session";

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function register({ name, email, password }) {
  const users = getUsers();
  const cleanEmail = email.trim().toLowerCase();

  if (!name.trim()) throw new Error("Name is required");
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail))
    throw new Error("Invalid email address");
  if (password.length < 6)
    throw new Error("Password must be at least 6 characters");
  if (users.some((u) => u.email === cleanEmail))
    throw new Error("This email is already registered");

  users.push({
    id: crypto.randomUUID(),
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
    orders: [],
  });
  saveUsers(users);
  return login({ email: cleanEmail, password });
}

export async function login({ email, password }) {
  const hash = await hashPassword(password);
  const user = getUsers().find(
    (u) => u.email === email.trim().toLowerCase() && u.passwordHash === hash,
  );
  if (!user) throw new Error("Incorrect email or password");

  const session = { id: user.id, name: user.name, email: user.email };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY));
}

export function saveOrder(order) {
  const session = currentUser();
  if (!session) return;
  const users = getUsers();
  const user = users.find((u) => u.id === session.id);
  if (user) {
    user.orders.push(order);
    saveUsers(users);
  }
}
