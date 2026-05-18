// Static snapshot of the board, used inside design_canvas artboards for style comparison.
// Same CSS as the main app — relies on data-aesthetic on the wrapper to switch palettes.

const PREVIEW_TASKS = {
  daily: [
    { id: "p-d1", title: "Review overnight ops report",       status: "in-progress", due: "today", tags: ["ops"],            sub: [3,4], rolloverCount: 1 },
    { id: "p-d2", title: "Reply to Eric on Q3 forecast",       status: "not-started", due: "today", tags: ["exec","finance"], src: "teams" },
    { id: "p-d3", title: "Prep 1:1 notes for Leann",           status: "not-started", due: "today", tags: ["team"],           sub: [0,2] },
    { id: "p-d4", title: "Approve PR comms draft",             status: "not-started", due: "today", tags: ["growth"],         src: "email" },
  ],
  weekly: [
    { id: "p-w1", title: "Weekly roundtable agenda",           status: "in-progress", due: "Fri", tags: ["team","ops"],       sub: [2,3] },
    { id: "p-w2", title: "Send weekly wrap-up to Eric",        status: "not-started", due: "Fri", tags: ["exec","review"],    recurring: true },
    { id: "p-w3", title: "Review open critical roles",         status: "not-started", due: "Thu", tags: ["team"],             rolloverCount: 2 },
  ],
  monthly: [
    { id: "p-m1", title: "May P&L review with CFO",            status: "not-started", due: "May 28", tags: ["finance","exec"], sub: [0,3] },
    { id: "p-m2", title: "Mentoring program — May kickoff",    status: "in-progress", due: "May 30", tags: ["team","growth"] },
    { id: "p-m3", title: "Send Eric the monthly wrap-up",      status: "not-started", due: "last day", tags: ["exec","review"], recurring: true },
  ],
  quarterly: [
    { id: "p-q1", title: "Q3 strategic plan — finalize",       status: "in-progress", due: "Jul 8", tags: ["exec","growth"], sub: [1,4] },
    { id: "p-q2", title: "Launch Mentoring Program v1",        status: "not-started", due: "Sep 30", tags: ["team","growth"] },
    { id: "p-q3", title: "Begin year-end review prep",         status: "not-started", due: "Aug 1", tags: ["personal","review"] },
  ],
};

const PREVIEW_SRC = {
  teams: { label: "Teams", icon: "teams" },
  email: { label: "Email", icon: "mail" },
};

function PreviewCard({ t }) {
  return (
    <div className={`card ${t.status === "done" ? "done" : ""}`}>
      <div className="card-row1">
        <span className={`status-dot ${t.status}`} />
        <div className="card-title">{t.title}</div>
      </div>
      {t.sub && (
        <div className="subtask-bar">
          <div className="subtask-track"><div className="subtask-fill" style={{ width: `${(t.sub[0] / t.sub[1]) * 100}%` }} /></div>
          <span className="subtask-count">{t.sub[0]}/{t.sub[1]}</span>
        </div>
      )}
      <div className="card-meta">
        {t.due && <span className={`due ${t.due === "today" ? "today" : ""}`}>
          <window.Icon name="calendar" size={11} /> {t.due}
        </span>}
        {t.recurring && <span className="recurring"><window.Icon name="repeat" size={11} /> recurring</span>}
        {t.rolloverCount > 0 && (
          <span className="rollover-chip"><window.Icon name="repeat" size={10} /> ×{t.rolloverCount}</span>
        )}
        {t.src && (
          <span className="src-tag"><window.Icon name={PREVIEW_SRC[t.src].icon} size={10} /> {PREVIEW_SRC[t.src].label}</span>
        )}
      </div>
      {t.tags && t.tags.length > 0 && (
        <div className="card-tags">
          {t.tags.map(id => <window.Tag key={id} id={id} />)}
        </div>
      )}
    </div>
  );
}

function PreviewColumn({ list, tasks }) {
  const meta = window.LIST_META[list];
  return (
    <div className="column" data-list={list} style={{ maxHeight: "none" }}>
      <div className="column-head">
        <div className="column-title">
          <h3>{meta.label}</h3>
          <span className="horizon">{meta.horizon}</span>
        </div>
        <div className="column-sub">{meta.sub} · {tasks.length} open</div>
      </div>
      <div className="column-body" style={{ overflow: "visible" }}>
        {tasks.map(t => <PreviewCard key={t.id} t={t} />)}
      </div>
      <button className="col-add">
        <window.Icon name="plus" size={12} /> Add a {meta.label.toLowerCase()} task
      </button>
    </div>
  );
}

function BoardPreview() {
  return (
    <div style={{
      background: "var(--bg)", color: "var(--fg)",
      fontFamily: "var(--font-sans)", fontSize: 14,
      width: "100%", height: "100%",
      display: "flex", flexDirection: "column",
    }}>
      {/* Top bar */}
      <div className="topbar">
        <div className="brand">
          <div className="brand-mark">CS</div>
          <span>Captain Sloan / Tasks</span>
        </div>
        <div className="spacer" />
        <div className="search">
          <window.Icon name="search" size={13} color="var(--fg-3)" />
          <input placeholder="Search across all four lists…" readOnly />
          <kbd>⌘K</kbd>
        </div>
        <button className="btn btn-primary"><window.Icon name="grid" size={12} /> Board</button>
        <button className="btn"><window.Icon name="archive" size={12} /> Completed <span style={{ marginLeft: 4, fontFamily: "var(--font-mono)", fontSize: 10, opacity: 0.6 }}>15</span></button>
        <button className="btn"><window.Icon name="bolt" size={12} /> Capture</button>
      </div>

      {/* Quick add */}
      <div className="quickadd">
        <span className="qa-hint">Quick add</span>
        <div className="qa-input">
          <window.Icon name="plus" size={13} color="var(--fg-3)" />
          <input placeholder="Type a task and hit Enter — try “weekly: Review forecast #finance @Fri”" readOnly />
          <span className="qa-list-pick"><window.Icon name="layers" size={10} /> → Daily</span>
        </div>
        <button className="btn btn-primary">Add</button>
      </div>

      {/* Roll-over banner */}
      <div className="rollover-banner">
        <span className="ico"><window.Icon name="repeat" size={14} /></span>
        <div className="copy">
          <strong>3 tasks rolled over</strong> overnight — 2 daily to Mon, 1 weekly to next week.
          <div className="sub">Incomplete daily items move to the next working day; weekly items roll forward each Friday.</div>
        </div>
        <div className="actions"><button className="btn">Dismiss</button></div>
      </div>

      {/* Board */}
      <div className="board-wrap" style={{ flex: 1 }}>
        <div className="view-tabs">
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "var(--fg-3)", marginRight: 10, textTransform: "uppercase", letterSpacing: "0.08em" }}>Horizons</span>
          {["daily","weekly","monthly","quarterly"].map(l => (
            <span key={l} className="view-tab">
              {window.LIST_META[l].label}
              <span className="count">{PREVIEW_TASKS[l].length}</span>
            </span>
          ))}
        </div>
        <div className="board">
          {["daily","weekly","monthly","quarterly"].map(l => (
            <PreviewColumn key={l} list={l} tasks={PREVIEW_TASKS[l]} />
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { BoardPreview });
