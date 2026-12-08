import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useQuery } from "@apollo/client/react";
import Cards from "../components/Cards";
import TransactionForm from "../components/TransactionForm";
import BackgroundBeams from "../components/ui/BackgroundBeams";
import Spotlight from "../components/ui/Spotlight";
import { FiArrowDownRight, FiArrowUpRight, FiPlus } from "react-icons/fi";
import { GET_CATEGORY_STATISTICS } from "../graphql/queries/transaction.query";
import {
  formatCurrency,
  getCategoryChartColor,
  getCategoryLabel,
} from "../lib/transactionCategories";

ChartJS.register(ArcElement, Tooltip, Legend);

const HomePage = () => {
  const {
    data: statisticsData,
    loading: statisticsLoading,
    error: statisticsError,
  } = useQuery(GET_CATEGORY_STATISTICS, {
    fetchPolicy: "cache-and-network",
  });
  const categories = statisticsData?.categoryStatistics ?? [];
  const totalEntries = categories.reduce(
    (total, category) => total + category.count,
    0,
  );
  const totalAmount = categories.reduce(
    (total, category) => total + category.totalAmount,
    0,
  );
  const chartData = {
    labels: categories.map((category) => getCategoryLabel(category.category)),
    datasets: [
      {
        label: "Amount",
        data: categories.map((category) => category.totalAmount),
        backgroundColor: categories.map((category) =>
          getCategoryChartColor(category.category),
        ),
        borderColor: "#0f172a",
        borderWidth: 5,
        borderRadius: 8,
        spacing: 4,
        cutout: "76%",
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#020617",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) =>
            `${context.label}: ${formatCurrency(context.parsed)}`,
        },
      },
    },
  };

  return (
    <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-7 px-5 pb-16 pt-8 sm:px-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-white/[0.08] bg-slate-900/60 px-6 py-9 shadow-2xl shadow-black/20 sm:px-10 sm:py-12">
        <Spotlight />
        <BackgroundBeams />
        <div className="relative z-10 max-w-2xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Your money, in focus
          </p>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
            Spend with clarity.
            <span className="block bg-gradient-to-r from-emerald-200 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
              Save with purpose.
            </span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
            Keep your spending, savings, and investments together in one calm,
            clear view.
          </p>
          <a
            href="#new-transaction"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            <FiPlus aria-hidden="true" />
            Add a transaction
          </a>
        </div>
        <div className="relative z-10 mt-9 flex flex-wrap gap-2 text-xs text-slate-300 sm:absolute sm:bottom-8 sm:right-9 sm:mt-0">
          <span className="rounded-full border border-white/10 bg-slate-950/50 px-3 py-1.5">
            {categories.length} active categories
          </span>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <article className="rounded-3xl border border-white/[0.08] bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-300">
                Money overview
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                Activity by category
              </h2>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
              All transactions
            </span>
          </div>

          <div className="mt-7 grid items-center gap-7 sm:grid-cols-[minmax(0,1fr)_0.8fr]">
            {statisticsLoading && categories.length === 0 ? (
              <p className="text-sm text-slate-400" role="status">
                Loading category summary...
              </p>
            ) : statisticsError ? (
              <p className="text-sm text-rose-200" role="alert">
                Could not load category summary. {statisticsError.message}
              </p>
            ) : categories.length === 0 ? (
              <p className="text-sm text-slate-400">
                Category totals will appear after you add transactions.
              </p>
            ) : (
              <>
                <div className="relative mx-auto h-56 w-56 sm:h-60 sm:w-60">
                  <Doughnut data={chartData} options={chartOptions} />
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold tracking-tight text-white">
                      {formatCurrency(totalAmount)}
                    </span>
                    <span className="mt-1 text-xs text-slate-400">
                      {totalEntries}{" "}
                      {totalEntries === 1 ? "transaction" : "transactions"}
                    </span>
                  </div>
                </div>
                <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                  {categories.map((category) => (
                    <div
                      key={category.category}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: getCategoryChartColor(
                              category.category,
                            ),
                          }}
                        />
                        <span className="truncate text-sm text-slate-300">
                          {getCategoryLabel(category.category)}
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-medium text-white">
                          {formatCurrency(category.totalAmount)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {category.count}{" "}
                          {category.count === 1 ? "entry" : "entries"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </article>

        <article
          id="new-transaction"
          className="scroll-mt-6 rounded-3xl border border-white/[0.08] bg-slate-900/60 p-5 shadow-xl shadow-black/10 sm:p-7"
        >
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-300">
                Keep your ledger up to date
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                New transaction
              </h2>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-300/15 bg-emerald-300/[0.08] text-emerald-200">
              <FiArrowUpRight aria-hidden="true" />
            </span>
          </div>
          <TransactionForm />
        </article>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <article className="rounded-3xl border border-white/[0.08] bg-slate-900/50 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/[0.08] text-emerald-200">
              <FiArrowUpRight aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm text-slate-400">Build your safety net</p>
              <h3 className="font-medium text-white">Savings at your pace</h3>
            </div>
          </div>
        </article>
        <article className="rounded-3xl border border-white/[0.08] bg-slate-900/50 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-300/[0.08] text-rose-200">
              <FiArrowDownRight aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm text-slate-400">Stay ahead of spending</p>
              <h3 className="font-medium text-white">Small steps, more control</h3>
            </div>
          </div>
        </article>
      </section>

      <Cards />
    </main>
  );
};
export default HomePage;
