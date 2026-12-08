import Card from "./Card";

const exampleTransactions = [
  {
    id: "sample-saving",
    category: "saving",
    description: "Monthly savings",
    paymentType: "Transfer",
    amount: "+$1,500.00",
    location: "Bank account",
    date: "Sample · Sep 21",
  },
  {
    id: "sample-expense",
    category: "expense",
    description: "Grocery run",
    paymentType: "Card",
    amount: "-$84.50",
    location: "Market",
    date: "Sample · Sep 19",
  },
  {
    id: "sample-investment",
    category: "investment",
    description: "Index fund",
    paymentType: "Transfer",
    amount: "-$250.00",
    location: "Portfolio",
    date: "Sample · Sep 16",
  },
];

const Cards = () => {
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
        <span className="pb-1 text-xs text-slate-500">Example entries</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {exampleTransactions.map((transaction) => (
          <Card key={transaction.id} transaction={transaction} />
        ))}
      </div>
    </section>
  );
};
export default Cards;