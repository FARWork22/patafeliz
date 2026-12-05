// Simulated payment gateway. Does NOT process real payments.

export function formatCardNumber(value) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function formatExpiry(value) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2
    ? `${digits.slice(0, 2)}/${digits.slice(2)}`
    : digits;
}

// Luhn algorithm: validates card number format
export function isValidCard(number) {
  const clean = number.replace(/\s+/g, "");
  if (!/^\d{13,19}$/.test(clean)) return false;
  let sum = 0;
  let alternate = false;
  for (let i = clean.length - 1; i >= 0; i--) {
    let digit = parseInt(clean[i], 10);
    if (alternate) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function isValidExpiry(value) {
  const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  return new Date(year, month, 0, 23, 59, 59) >= new Date();
}

export function isValidCVV(cvv) {
  return /^\d{3,4}$/.test(cvv);
}

export function detectBrand(number) {
  const n = number.replace(/\s+/g, "");
  if (/^4/.test(n)) return "Visa";
  if (/^5[1-5]/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "American Express";
  return "";
}

export function processPayment(card, total) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const clean = card.number.replace(/\s+/g, "");
      if (clean === "4000000000000002") {
        reject(new Error("Payment declined by the bank (simulation)"));
        return;
      }
      resolve({
        orderId: "PF-" + Date.now().toString().slice(-8),
        total,
        brand: detectBrand(card.number) || "Card",
        last4: clean.slice(-4),
        date: new Date().toISOString(),
      });
    }, 2000);
  });
}
