import { useMutation } from "@apollo/client/react";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { BsCardText } from "react-icons/bs";
import { FaLocationDot, FaSackDollar } from "react-icons/fa6";
import { FaTrash } from "react-icons/fa";
import { HiPencilAlt } from "react-icons/hi";
import { MdOutlinePayments } from "react-icons/md";
import { DELETE_TRANSACTION } from "../graphql/mutations/transaction.mutation";
import {
  GET_CATEGORY_STATISTICS,
  GET_TRANSACTIONS,
} from "../graphql/queries/transaction.query";
import {
  formatCurrency,
  formatTransactionDate,
  getCategoryKind,
  getCategoryLabel,
  getCategoryTone,
} from "../lib/transactionCategories";

const Card = ({ transaction }) => {
  const [deleteTransaction, { loading: deleting }] = useMutation(
    DELETE_TRANSACTION,
    {
      refetchQueries: [
        { query: GET_TRANSACTIONS },
        { query: GET_CATEGORY_STATISTICS },
      ],
      awaitRefetchQueries: true,
    },
  );
  const description =
    transaction.description?.trim() || "Untitled transaction";
  const categoryLabel = getCategoryLabel(transaction.category);
  const isIncome = getCategoryKind(transaction.category) === "income";
  const paymentType = transaction.paymentType
    ? `${transaction.paymentType[0].toUpperCase()}${transaction.paymentType.slice(1)}`
    : "Not specified";

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${description}"? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteTransaction({
        variables: { transactionId: transaction._id },
      });
      toast.success("Transaction deleted.");
    } catch (error) {
      console.error("Could not delete transaction:", error);
      toast.error("Could not delete transaction. Please try again.");
    }
  };

  return (
    <article className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5 transition hover:-translate-y-0.5 hover:border-white/15">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getCategoryTone(transaction.category)}`}
          >
            {categoryLabel}
          </span>
          <div className="flex items-center gap-1 text-slate-500">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              aria-label={`Delete ${description}`}
              className="rounded-lg p-2 transition hover:bg-white/[0.06] hover:text-rose-300 disabled:cursor-wait disabled:opacity-50"
            >
              <FaTrash aria-hidden="true" size={13} />
            </button>
            <Link
              to={`/transaction/${transaction._id}`}
              aria-label={`Edit ${description}`}
              className="rounded-lg p-2 transition hover:bg-white/[0.06] hover:text-white"
            >
              <HiPencilAlt aria-hidden="true" size={17} />
            </Link>
          </div>
        </div>

        <div>
          <h3 className="flex items-center gap-2 text-base font-semibold text-white">
            <BsCardText className="text-slate-500" aria-hidden="true" />
            {description}
          </h3>
          <div className="mt-3 space-y-2 text-sm text-slate-400">
            <p className="flex items-center gap-2">
              <MdOutlinePayments aria-hidden="true" />
              {paymentType}
            </p>
            <p className="flex items-center gap-2">
              <FaLocationDot aria-hidden="true" />
              {transaction.location?.trim() || "Location not specified"}
            </p>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="space-y-1">
            <p className="text-xs text-slate-300">
              Transaction date: {formatTransactionDate(transaction.date)}
            </p>
            <p className="text-xs text-slate-500">
              Added: {formatTransactionDate(transaction.createdAt)}
            </p>
            {transaction.updatedAt !== transaction.createdAt && (
              <p className="text-xs text-slate-500">
                Updated: {formatTransactionDate(transaction.updatedAt)}
              </p>
            )}
          </div>
          <p
            className={`flex shrink-0 items-center gap-2 text-lg font-semibold ${isIncome ? "text-emerald-200" : "text-white"}`}
          >
            <FaSackDollar
              className={isIncome ? "text-emerald-300" : "text-slate-500"}
              size={15}
              aria-hidden="true"
            />
            {formatCurrency(transaction.amount)}
          </p>
        </div>
      </div>
    </article>
  );
};

export default Card;
