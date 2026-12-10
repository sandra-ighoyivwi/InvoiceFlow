export const STORAGE_KEY = "invoiceflow-invoice-v1";

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createInvoiceNumber() {
  const year = new Date().getFullYear();
  const suffix = String(Date.now()).slice(-6);
  return `INV-${year}-${suffix}`;
}

export function createItem() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    description: "",
    quantity: "1",
    unitPrice: "",
  };
}

export function createInitialInvoice() {
  const issueDate = new Date();
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + 14);

  return {
    business: { name: "", email: "", phone: "", address: "" },
    client: { name: "", email: "", address: "" },
    number: createInvoiceNumber(),
    issueDate: localDateString(issueDate),
    dueDate: localDateString(dueDate),
    currency: "NGN",
    items: [createItem()],
    discount: "0",
    taxRate: "",
    paymentInstructions: "",
    notes: "",
  };
}

function numericValue(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateTotals(invoice) {
  const lineAmounts = invoice.items.map((item) =>
    roundMoney(numericValue(item.quantity) * numericValue(item.unitPrice)),
  );
  const subtotal = roundMoney(
    lineAmounts.reduce((sum, amount) => sum + amount, 0),
  );
  const discountRate = Math.min(100, numericValue(invoice.discount));
  const discount = roundMoney((subtotal * discountRate) / 100);
  const taxableAmount = Math.max(0, subtotal - discount);
  const taxRate = Math.min(100, numericValue(invoice.taxRate));
  const tax = roundMoney((taxableAmount * taxRate) / 100);
  const total = roundMoney(taxableAmount + tax);

  return { lineAmounts, subtotal, discount, tax, total };
}

export function formatCurrency(value, currency) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericValue(value));
}

export function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}
