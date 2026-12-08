const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-slate-400";
const fieldClass =
  "block w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-emerald-300/50 focus:outline-none focus:ring-2 focus:ring-emerald-300/10";

const TransactionForm = () => {
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);
    const transactionData = {
      description: formData.get("description"),
      paymentType: formData.get("paymentType"),
      category: formData.get("category"),
      amount: parseFloat(formData.get("amount")),
      location: formData.get("location"),
      date: formData.get("date"),
    };
    console.log("transactionData", transactionData);
  };

  return (
    <form
      className="flex w-full flex-col gap-4"
      onSubmit={handleSubmit}
    >
      <div>
        <label className={labelClass} htmlFor="description">
          Description
        </label>
        <input
          className={fieldClass}
          id="description"
          name="description"
          type="text"
          required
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
            defaultValue="card"
          >
            <option value="card">Card</option>
            <option value="cash">Cash</option>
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
            defaultValue="expense"
          >
            <option value="saving">Saving</option>
            <option value="expense">Expense</option>
            <option value="investment">Investment</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="amount">
            Amount ($)
          </label>
          <input
            className={fieldClass}
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="0.00"
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="date">
            Date
          </label>
          <input
            type="date"
            name="date"
            id="date"
            className={fieldClass}
            required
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
          placeholder="Where was it?"
        />
      </div>

      <button
        className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
        type="submit"
      >
        Save transaction
      </button>
    </form>
  );
};

export default TransactionForm;
