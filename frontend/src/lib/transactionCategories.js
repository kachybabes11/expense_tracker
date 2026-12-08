export const TRANSACTION_CATEGORIES = [
  { value: "food_groceries", label: "Food & Groceries", kind: "expense" },
  { value: "transportation", label: "Transportation", kind: "expense" },
  { value: "housing_rent", label: "Housing & Rent", kind: "expense" },
  { value: "utilities_bills", label: "Utilities & Bills", kind: "expense" },
  { value: "shopping", label: "Shopping", kind: "expense" },
  { value: "healthcare_medical", label: "Healthcare & Medical", kind: "expense" },
  { value: "education", label: "Education", kind: "expense" },
  { value: "entertainment", label: "Entertainment", kind: "expense" },
  { value: "travel_accommodation", label: "Travel & Accommodation", kind: "expense" },
  { value: "salary_wages", label: "Salary & Wages", kind: "income" },
  { value: "business_income", label: "Business Income", kind: "income" },
  { value: "freelance_income", label: "Freelance Income", kind: "income" },
  { value: "investment_income", label: "Investment Income", kind: "income" },
  { value: "gifts_donations", label: "Gifts & Donations", kind: "other" },
  { value: "savings", label: "Savings", kind: "savings" },
  { value: "investments", label: "Investments", kind: "investment" },
  { value: "loan_repayment", label: "Loan Repayment", kind: "expense" },
  { value: "loan_received", label: "Loan Received", kind: "income" },
  { value: "insurance", label: "Insurance", kind: "expense" },
  { value: "taxes", label: "Taxes", kind: "expense" },
  { value: "bank_charges_fees", label: "Bank Charges & Fees", kind: "expense" },
  { value: "personal_care_beauty", label: "Personal Care & Beauty", kind: "expense" },
  { value: "family_childcare", label: "Family & Childcare", kind: "expense" },
  { value: "business_expenses", label: "Business Expenses", kind: "expense" },
  { value: "subscriptions_memberships", label: "Subscriptions & Memberships", kind: "expense" },
  { value: "sports_fitness", label: "Sports & Fitness", kind: "expense" },
  { value: "electronics_gadgets", label: "Electronics & Gadgets", kind: "expense" },
  { value: "vehicle_maintenance", label: "Vehicle Maintenance", kind: "expense" },
  { value: "religious_contributions", label: "Religious Contributions", kind: "other" },
  { value: "miscellaneous", label: "Miscellaneous", kind: "other" },
];

const categoryMap = new Map(
  TRANSACTION_CATEGORIES.map((category) => [category.value, category]),
);

const legacyCategories = {
  saving: { label: "Savings", kind: "savings" },
  expense: { label: "Expense (legacy)", kind: "expense" },
  investment: { label: "Investments", kind: "investment" },
};

const currencyFormatter = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

export const getCategoryLabel = (value) =>
  categoryMap.get(value)?.label ??
  legacyCategories[value]?.label ??
  (value
    ? value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Uncategorized");

export const getCategoryKind = (value) =>
  categoryMap.get(value)?.kind ?? legacyCategories[value]?.kind ?? "other";

export const getCategoryTone = (value) => {
  switch (getCategoryKind(value)) {
    case "income":
      return "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-200";
    case "savings":
    case "investment":
      return "border-blue-300/20 bg-blue-300/[0.08] text-blue-200";
    case "expense":
      return "border-rose-300/20 bg-rose-300/[0.08] text-rose-200";
    default:
      return "border-slate-300/20 bg-slate-300/[0.08] text-slate-200";
  }
};

export const getCategoryChartColor = (value) => {
  const index = TRANSACTION_CATEGORIES.findIndex(
    (category) => category.value === value,
  );
  const hue = ((index < 0 ? 210 : index * 137.508) % 360).toFixed(1);
  return `hsl(${hue} 72% 62%)`;
};

export const formatCurrency = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? currencyFormatter.format(amount) : "—";
};

export const formatTransactionDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(date);
};

export const toDateInputValue = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};
