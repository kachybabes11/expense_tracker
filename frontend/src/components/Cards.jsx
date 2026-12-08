import { useQuery } from "@apollo/client/react";
import { GET_TRANSACTIONS } from "../graphql/queries/transaction.query";
import Card from "./Card";

const Cards = () => {
  const { loading, error, data } = useQuery(GET_TRANSACTIONS, {
    fetchPolicy: "cache-and-network",
  });
  const transactions = data?.transactions ?? [];

  return (
    <section className="w-full" aria-labelledby="recent-activity-title">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">Your ledger</p>
          <h2
            id="recent-activity-title"
            className="mt-1 text-2xl font-semibold tracking-tight text-white"
          >
            Recent activity
          </h2>
        </div>
        <span className="pb-1 text-xs text-slate-500">
          {transactions.length} {transactions.length === 1 ? "transaction" : "transactions"}
        </span>
      </div>

      {error && (
        <p className="rounded-xl border border-rose-300/20 bg-rose-300/[0.06] p-4 text-sm text-rose-200" role="alert">
          Could not load transactions. {error.message}
        </p>
      )}

      {loading && transactions.length === 0 && !error && (
        <p className="text-sm text-slate-400" role="status">
          Loading transactions...
        </p>
      )}

      {!loading && !error && transactions.length === 0 && (
        <p className="rounded-xl border border-white/[0.08] bg-slate-900/40 p-5 text-sm text-slate-400">
          No transactions yet. Add one above to get started.
        </p>
      )}

      {transactions.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {transactions.map((transaction) => (
            <Card key={transaction._id} transaction={transaction} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Cards;
