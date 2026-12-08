const Spotlight = () => (
  <div
    aria-hidden="true"
    className="dashboard-spotlight pointer-events-none absolute -top-48 left-1/3 h-[34rem] w-[34rem] rounded-full blur-3xl"
    style={{
      background:
        "radial-gradient(circle, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0) 68%)",
    }}
  />
);

export default Spotlight;
