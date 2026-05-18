// Completed archive view + wrap-up email generator (for Eric Ettlin + YE review)

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function inRange(iso, range) {
  const now = new Date("2026-05-17T12:00:00"); // anchor "today"
  const d = new Date(iso + "T00:00:00");
  const days = (now - d) / 86400000;
  if (range === "week")    return days <= 7;
  if (range === "month")   return days <= 31;
  if (range === "quarter") return days <= 92;
  if (range === "year")    return days <= 365;
  return true;
}

function tagCountMap(items) {
  const m = {};
  items.forEach(i => i.tags.forEach(t => { m[t] = (m[t] || 0) + 1; }));
  return m;
}

function buildEmail(range, items) {
  const rangeLabel = { week: "Weekly", month: "Monthly", quarter: "Quarterly", year: "Year-end" }[range];
  const greeting = range === "year" ? "Hi Eric," : "Hi Eric,";
  const byList = { daily: [], weekly: [], monthly: [], quarterly: [] };
  items.forEach(i => byList[i.list].push(i));

  let body = `Subject: ${rangeLabel} wrap-up — Captain Sloan\n\n${greeting}\n\nA quick rundown of what closed this ${range === "year" ? "year" : range}:\n\n`;
  const section = (label, arr) => {
    if (!arr.length) return "";
    const lines = arr.map(a => `  • ${a.title}`).join("\n");
    return `${label} (${arr.length})\n${lines}\n\n`;
  };
  if (range === "year") {
    body += section("Strategic wins",         byList.quarterly);
    body += section("Monthly milestones",     byList.monthly);
    body += section("Weekly execution",       byList.weekly);
    body += `Total items completed: ${items.length}. Happy to walk through any of these.\n\nBest,\nCaptain Sloan`;
  } else {
    body += section("Strategic",              byList.quarterly);
    body += section("Monthly",                byList.monthly);
    body += section("Weekly",                 byList.weekly);
    body += section("Day-to-day",             byList.daily);
    body += `Total: ${items.length} items closed.\n\nLet me know if you want to drill into anything.\n\nBest,\nCaptain Sloan`;
  }
  return body;
}

function Archive({ completed, onBack, onAddToast }) {
  const [range, setRange] = React.useState("week");
  const [showEmail, setShowEmail] = React.useState(false);

  const items = completed.filter(c => inRange(c.completedAt, range));
  const counts = {
    week:    completed.filter(c => inRange(c.completedAt, "week")).length,
    month:   completed.filter(c => inRange(c.completedAt, "month")).length,
    quarter: completed.filter(c => inRange(c.completedAt, "quarter")).length,
    year:    completed.filter(c => inRange(c.completedAt, "year")).length,
  };
  const byHorizon = { daily: 0, weekly: 0, monthly: 0, quarterly: 0 };
  items.forEach(i => byHorizon[i.list]++);
  const tagCounts = tagCountMap(items);
  const maxTag = Math.max(1, ...Object.values(tagCounts));

  const emailText = buildEmail(range, items);

  return (
    <div className="archive">
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
        <button className="btn btn-ghost" onClick={onBack}>← Back to board</button>
      </div>
      <h2>Completed work</h2>
      <p className="lede">
        Everything closed across the four horizons. Use the range tabs to slice by week, month, quarter, or year — then generate a wrap-up email to Eric or pull material for your year-end review.
      </p>

      <div className="archive-grid">
        <div>
          <div className="archive-side">
            <div className="range-tabs">
              {[
                ["week", "Week"],
                ["month", "Month"],
                ["quarter", "Quarter"],
                ["year", "Year"],
              ].map(([k, l]) => (
                <button key={k} className={`range-tab ${range === k ? "active" : ""}`} onClick={() => setRange(k)}>
                  {l}
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, marginTop: 2, opacity: 0.7 }}>
                    {counts[k]}
                  </div>
                </button>
              ))}
            </div>

            <div className="summary-num">
              {items.length}<span className="unit">items closed</span>
            </div>

            <div className="summary-grid">
              <div className="summary-cell">
                <div className="lbl">Daily</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{byHorizon.daily}</div>
              </div>
              <div className="summary-cell">
                <div className="lbl">Weekly</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{byHorizon.weekly}</div>
              </div>
              <div className="summary-cell">
                <div className="lbl">Monthly</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{byHorizon.monthly}</div>
              </div>
              <div className="summary-cell">
                <div className="lbl">Strategic</div>
                <div style={{ fontSize: 18, fontWeight: 600 }}>{byHorizon.quarterly}</div>
              </div>
            </div>

            <div className="lbl" style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", textTransform: "uppercase", letterSpacing: 0.08 + "em" }}>By tag</div>
            <div className="tag-counts">
              {Object.entries(tagCounts).sort((a,b) => b[1]-a[1]).map(([tid, n]) => {
                const c = window.TAGS[tid].color;
                return (
                  <div className="tag-count-row" key={tid}>
                    <span className="tag" style={{ "--tag-color": c }}>{window.TAGS[tid].label}</span>
                    <div className="bar"><div style={{ width: `${(n/maxTag)*100}%`, background: c }} /></div>
                    <span className="n">{n}</span>
                  </div>
                );
              })}
              {Object.keys(tagCounts).length === 0 && (
                <div style={{ fontSize: 12, color: "var(--fg-3)" }}>No items in range.</div>
              )}
            </div>

            <div className="wrapup-card">
              <h3>
                {range === "year" ? "Year-end review brief" : `${range[0].toUpperCase() + range.slice(1)}ly wrap-up`}
              </h3>
              <p>
                {range === "year"
                  ? "Pulls completed work across all horizons. Use as the spine of your self-review."
                  : <>Auto-drafted email to <strong>Eric Ettlin</strong>. Edit before sending.</>}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary" onClick={() => setShowEmail(s => !s)}>
                  <Icon name="sparkle" size={12} /> {showEmail ? "Hide draft" : "Generate draft"}
                </button>
                <button className="btn" onClick={() => { navigator.clipboard?.writeText(emailText); onAddToast("Copied draft to clipboard"); }}>
                  <Icon name="copy" size={12} /> Copy
                </button>
              </div>
            </div>
          </div>
        </div>

        <div>
          {showEmail && (
            <div className="wrapup-card" style={{ marginBottom: 16, marginTop: 0 }}>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 10, gap: 10 }}>
                <Icon name="mail" size={14} color="var(--fg-2)" />
                <strong style={{ fontSize: 13 }}>Draft email — to Eric Ettlin</strong>
                <div style={{ flex: 1 }} />
                <button className="btn btn-primary" onClick={() => onAddToast("Email sent to Eric Ettlin")}>
                  <Icon name="send" size={12} /> Send
                </button>
              </div>
              <div className="email-preview">{emailText}</div>
            </div>
          )}

          <div className="completed-list">
            {items.length === 0 && (
              <div className="column-empty">Nothing closed in this range yet.</div>
            )}
            {items.sort((a,b) => b.completedAt.localeCompare(a.completedAt)).map(i => (
              <div className="completed-row" key={i.id}>
                <span className="date">{formatDate(i.completedAt)}</span>
                <span className="horizon-pill">{window.LIST_META[i.list].label}</span>
                <span className="title">{i.title}</span>
                <span className="tag-mini">
                  {i.tags.map(t => (
                    <span key={t} style={{ marginLeft: 6, color: window.TAGS[t].color }}>·{window.TAGS[t].label}</span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Archive });
