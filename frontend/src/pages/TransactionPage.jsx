import { useQuery } from "@apollo/client/react";
import { Link, useParams } from "react-router-dom";
import TransactionForm from "../components/TransactionForm";
import { GET_TRANSACTION } from "../graphql/queries/transaction.query";

const TransactionPage = () => {
  const { id: transactionId } = useParams();
  const { data, loading, error } = useQuery(GET_TRANSACTION, {
    variables: { transactionId },
    fetchPolicy: "cache-and-network",
  });

  if (loading && !data) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12 text-center text-slate-300">
        Loading transaction...
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12 text-center text-rose-200">
        <p role="alert">Could not load this transaction. {error.message}</p>
        <Link className="mt-4 inline-block text-emerald-200 hover:underline" to="/">
          Return to transactions
        </Link>
      </main>
    );
  }

  if (!data?.transaction) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12 text-center text-slate-300">
        <p>Transaction not found.</p>
        <Link className="mt-4 inline-block text-emerald-200 hover:underline" to="/">
          Return to transactions
        </Link>
      </main>
    );
  }

  return (
    <main className="relative z-10 mx-auto w-full max-w-3xl px-5 pb-16 pt-8 sm:px-8">
      <section className="rounded-3xl border border-white/[0.08] bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-7">
        <div className="mb-6">
          <Link
            to="/"
            className="text-sm text-emerald-200 hover:text-emerald-100"
          >
            &larr; Back to transactions
          </Link>
          <h1 className="mt-4 text-2xl font-semibold text-white">
            Edit transaction
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Update the category, payment details, and other transaction fields.
          </p>
        </div>
        <TransactionForm
          key={data.transaction._id}
          transaction={data.transaction}
        />
      </section>
    </main>
  );
};

export default TransactionPage;
