import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {
  CREATE_TRANSACTION,
  UPDATE_TRANSACTION,
} from "../graphql/mutations/transaction.mutation";
import {
  GET_CATEGORY_STATISTICS,
  GET_TRANSACTIONS,
} from "../graphql/queries/transaction.query";
import {
  getCategoryLabel,
  toDateInputValue,
  TRANSACTION_CATEGORIES,
} from "../lib/transactionCategories";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-400";
const fieldClass =
  "block w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-300/50 focus:outline-none focus:ring-2 focus:ring-emerald-300/10";

const today = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

const getInitialValues = (transaction) => ({
  description: transaction?.description ?? "",
  paymentType: transaction?.paymentType?.toLowerCase() ?? "cash",
  category: transaction?.category ?? "food_groceries",
  amount:
    transaction?.amount === undefined || transaction?.amount === null
      ? ""
      : String(transaction.amount),
  location:
    transaction?.location === "Unknown" ? "" : (transaction?.location ?? ""),
  date: transaction ? toDateInputValue(transaction.date) : today(),
});

const TransactionForm = ({ transaction }) => {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => getInitialValues(transaction));
  const [createTransaction, { loading: creating }] =
    useMutation(CREATE_TRANSACTION);
  const [updateTransaction, { loading: updating }] =
    useMutation(UPDATE_TRANSACTION);
  const loading = creating || updating;
  const isEditing = Boolean(transaction);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const description = values.description.trim();
    const amount = Number(values.amount);
    const date = new Date(`${values.date}T00:00:00.000Z`);
    if (
      !description ||
      description.length > 200 ||
      !Number.isFinite(amount) ||
      amount < 0 ||
      !values.date ||
      Number.isNaN(date.getTime())
    ) {
      toast.error("Enter a description, valid amount, and date.");
      return;
    }

    const transactionInput = {
      description,
      paymentType: values.paymentType,
      category: values.category,
      amount,
      location: values.location.trim() || "Unknown",
      date: date.toISOString(),
    };

    try {
      if (isEditing) {
        await updateTransaction({
          variables: {
            input: {
              transactionId: transaction._id,
              ...transactionInput,
            },
          },
          refetchQueries: [
            { query: GET_TRANSACTIONS },
            { query: GET_CATEGORY_STATISTICS },
          ],
          awaitRefetchQueries: true,
        });
        toast.success("Transaction updated.");
        navigate("/", { replace: true });
        return;
      }

      await createTransaction({
        variables: { input: transactionInput },
        refetchQueries: [
          { query: GET_TRANSACTIONS },
          { query: GET_CATEGORY_STATISTICS },
        ],
        awaitRefetchQueries: true,
      });
      setValues(getInitialValues());
      toast.success("Transaction created.");
    } catch (error) {
      console.error(
        `Could not ${isEditing ? "update" : "create"} transaction:`,
        error,
      );
      toast.error(
        `Could not ${isEditing ? "update" : "create"} transaction. Please try again.`,
      );
    }
  };

  const optionsByKind = {
    expense: TRANSACTION_CATEGORIES.filter(
      (category) => category.kind === "expense",
    ),
    income: TRANSACTION_CATEGORIES.filter(
      (category) => category.kind === "income",
    ),
    savings: TRANSACTION_CATEGORIES.filter(
      (category) => category.kind === "savings",
    ),
    investment: TRANSACTION_CATEGORIES.filter(
      (category) => category.kind === "investment",
    ),
    other: TRANSACTION_CATEGORIES.filter(
      (category) => category.kind === "other",
    ),
  };
  const legacyCategoryIsMissing = isEditing && !TRANSACTION_CATEGORIES.some(
    (category) => category.value === values.category,
  );

  return (
    <form className="flex w-full flex-col gap-4" onSubmit={handleSubmit}>
      <div>
        <label className={labelClass} htmlFor="description">
          Description
        </label>
        <input
          className={fieldClass}
          id="description"
          name="description"
          type="text"
          maxLength={200}
          required
          value={values.description}
          onChange={handleChange}
          placeholder="Rent, groceries, salary..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="paymentType">
            Payment method
          </label>
          <select
            className={fieldClass}
            id="paymentType"
            name="paymentType"
            value={values.paymentType}
            onChange={handleChange}
            required
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </select>
        </div>

        <div>
          <label className={labelClass} htmlFor="category">
            Category
          </label>
          <select
            className={fieldClass}
            id="category"
            name="category"
            value={values.category}
            onChange={handleChange}
            required
          >
            {legacyCategoryIsMissing && (
              <option value={values.category}>
                {getCategoryLabel(values.category)}
              </option>
            )}
            {Object.entries(optionsByKind).map(([kind, categories]) => (
              <optgroup
                key={kind}
                label={kind[0].toUpperCase() + kind.slice(1)}
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="amount">
            Amount (USD)
          </label>
          <input
            className={fieldClass}
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            value={values.amount}
            onChange={handleChange}
            placeholder="0.00"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="date">
            Transaction date
          </label>
          <input
            className={fieldClass}
            type="date"
            name="date"
            id="date"
            required
            value={values.date}
            onChange={handleChange}
          />
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="location">
          Location <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <input
          className={fieldClass}
          id="location"
          name="location"
          type="text"
          maxLength={120}
          value={values.location}
          onChange={handleChange}
          placeholder="Where was it?"
        />
      </div>

      <button
        className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
        type="submit"
        disabled={loading}
      >
        {loading
          ? isEditing
            ? "Saving changes..."
            : "Creating..."
          : isEditing
            ? "Save changes"
            : "Create transaction"}
      </button>
    </form>
  );
};

export default TransactionForm;
