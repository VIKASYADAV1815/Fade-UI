export function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function formatCardNumber(value: string) {
  const digits = digitsOnly(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function formatCvv(value: string) {
  return digitsOnly(value).slice(0, 3);
}

export function formatZip(value: string) {
  return digitsOnly(value).slice(0, 6);
}

export function displayCardNumber(cardNumber: string) {
  const digits = digitsOnly(cardNumber);
  if (!digits) return "•••• •••• •••• ••••";
  return formatCardNumber(digits).padEnd(19, "•");
}

export function detectCardNetwork(
  cardNumber: string
): "VISA" | "MASTERCARD" | "AMEX" {
  const digits = digitsOnly(cardNumber);
  if (digits.startsWith("5") || digits.startsWith("2")) return "MASTERCARD";
  if (digits.startsWith("3")) return "AMEX";
  return "VISA";
}

export function validateExpiry(value: string): string | null {
  const digits = digitsOnly(value);
  if (digits.length < 4) return "Enter MM/YY";
  const month = parseInt(digits.slice(0, 2), 10);
  const year = 2000 + parseInt(digits.slice(2, 4), 10);
  if (month < 1 || month > 12) return "Invalid month";
  const now = new Date();
  const expEnd = new Date(year, month, 0, 23, 59, 59);
  if (expEnd < now) return "Card expired";
  return null;
}

export function validateCardNumber(value: string): string | null {
  const digits = digitsOnly(value);
  if (digits.length < 16) return "Enter all 16 digits";
  return null;
}

export function validateCvv(value: string): string | null {
  const digits = digitsOnly(value);
  if (digits.length < 3) return "Enter 3-digit CVV";
  return null;
}
