import { FaLocationDot, FaSackDollar } from "react-icons/fa6";
import { BsCardText } from "react-icons/bs";
import { MdOutlinePayments } from "react-icons/md";
import { FaTrash } from "react-icons/fa";
import { HiPencilAlt } from "react-icons/hi";
import { Link } from "react-router-dom";

const categoryStyles = {
  saving: "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-200",
  expense: "border-rose-300/20 bg-rose-300/[0.08] text-rose-200",
  investment: "border-blue-300/20 bg-blue-300/[0.08] text-blue-200",
};

const Card = ({ transaction }) => {
  const { id, category, description, paymentType, amount, location, date } =
    transaction;
  const cardType = category;
  const categoryLabel = cardType[0].toUpperCase() + cardType.slice(1);
  const categoryStyle = categoryStyles[cardType] ?? categoryStyles.expense;

  return (
    <article className="rounded-2xl border border-white/[0.08] bg-slate-900/60 p-5 transition hover:-translate-y-0.5 hover:border-white/15">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${categoryStyle}`}
          >
            {categoryLabel}
          </span>
          <div className="flex items-center gap-1 text-slate-500">
            <button
              type="button"
              aria-label={`Delete example ${categoryLabel.toLowerCase()} transaction`}
              className="rounded-lg p-2 transition hover:bg-white/[0.06] hover:text-rose-300"
            >
              <FaTrash aria-hidden="true" size={13} />
            </button>
            <Link
              to={`/transaction/${id}`}
              aria-label={`Edit example ${categoryLabel.toLowerCase()} transaction`}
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
              {location}
            </p>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-white/[0.08] pt-4">
          <p className="text-xs text-slate-500">{date}</p>
          <p className="flex items-center gap-2 text-lg font-semibold text-white">
            <FaSackDollar className="text-slate-500" size={15} aria-hidden="true" />
            {amount}
          </p>
        </div>
      </div>
    </article>
  );
};
export default Card;
