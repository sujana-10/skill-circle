import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

// What each kind of entry means. Holds move credits aside without changing the total.
const TYPES = {
  SIGNUP_BONUS: { label: "Welcome bonus", group: "earned", sign: "+", icon: "★" },
  TRANSFER_IN: { label: "Earned", group: "earned", sign: "+", icon: "↓" },
  TRANSFER_OUT: { label: "Spent", group: "spent", sign: "−", icon: "↑" },
  RESERVE: { label: "Put on hold", group: "held", sign: "−", icon: "❚❚" },
  RELEASE: { label: "Returned from hold", group: "held", sign: "+", icon: "↺" },
};

const FILTERS = [
  ["all", "All"],
  ["earned", "Earned"],
  ["spent", "Spent"],
  ["held", "Holds"],
];

const monthOf = (t) =>
  new Date(t.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" });

function Credits() {
  const [transactions, setTransactions] = useState([]);
  const [credits, setCredits] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/credits/transactions")
      .then(setTransactions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    apiRequest("/credits")
      .then(setCredits)
      .catch((err) => setError(err.message));
  }, []);

  const shown = transactions.filter((t) => filter === "all" || TYPES[t.type].group === filter);

  // The list arrives newest first, so each month's entries are already together
  const months = [];
  for (const t of shown) {
    const month = monthOf(t);
    if (months.at(-1)?.month !== month) months.push({ month, items: [] });
    months.at(-1).items.push(t);
  }

  return (
    <div className="card ledger-card">
      <aside className="ledger-summary">
        <h1>Credit history</h1>
        {credits && (
          <>
            <p className="ledger-balance">
              <strong>{credits.available}</strong>
              <span>available to spend</span>
            </p>
            <dl>
              <div>
                <dt>On hold</dt>
                <dd>{credits.reserved}</dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>{credits.balance}</dd>
              </div>
            </dl>
          </>
        )}
        <p className="ledger-note">1 credit = 1 hour</p>
      </aside>

      <section className="ledger-main">
        <div className="ledger-filters" role="group" aria-label="Show">
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {error && <p className="error" role="alert">{error}</p>}
        {loading && <p className="muted">Loading...</p>}
        {!loading && !error && shown.length === 0 && (
          <div className="empty">
            <strong>{filter === "all" ? "No transactions yet" : "Nothing here yet"}</strong>
            <p>Credits you earn and spend will be listed here.</p>
          </div>
        )}

        <div className="ledger-list" tabIndex={0} role="region" aria-label="Transactions">
          {months.map(({ month, items }) => (
            <div key={month}>
              <h2>{month}</h2>
              <ul>
                {items.map((t) => {
                  const type = TYPES[t.type];
                  return (
                    <li key={t.id} className={`ledger-${type.group}`}>
                      <span className="ledger-icon" aria-hidden="true">{type.icon}</span>
                      <div>
                        <strong>{type.label}</strong>
                        <p>{t.description}</p>
                        <time dateTime={t.createdAt}>
                          {new Date(t.createdAt).toLocaleString(undefined, {
                            day: "numeric",
                            month: "short",
                            hour: "numeric",
                            minute: "2-digit",
                          })}
                        </time>
                      </div>
                      <span className="ledger-amount">{type.sign}{t.amount}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Credits;
