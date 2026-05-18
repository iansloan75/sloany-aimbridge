// Shared bits: Icon, Tag, StatusDot, formatters

const Icon = ({ name, size = 14, color = "currentColor", stroke = 1.6 }) => {
  const s = size;
  const paths = {
    plus:    <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    search:  <><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    x:       <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    inbox:   <><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></>,
    mail:    <><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></>,
    teams:   <><rect x="3" y="6" width="12" height="12" rx="2"/><rect x="14" y="9" width="7" height="9" rx="1.5"/></>,
    calendar:<><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
    clock:   <><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></>,
    repeat:  <><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></>,
    chevron: <><polyline points="9 6 15 12 9 18"/></>,
    more:    <><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>,
    archive: <><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M4 9v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9"/><line x1="10" y1="13" x2="14" y2="13"/></>,
    layers:  <><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></>,
    grid:    <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
    send:    <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
    copy:    <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    check:   <><polyline points="20 6 9 17 4 12"/></>,
    sparkle: <><path d="M12 3l1.6 4.6L18 9l-4.4 1.4L12 15l-1.6-4.6L6 9l4.4-1.4z"/><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z"/></>,
    flag:    <><path d="M4 21V4h13l-2 5 2 5H4"/><line x1="4" y1="22" x2="4" y2="2"/></>,
    cog:     <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    bolt:    <><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></>,
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

const Tag = ({ id }) => {
  const t = window.TAGS[id];
  if (!t) return null;
  return (
    <span className="tag" style={{ "--tag-color": t.color }}>
      {t.label}
    </span>
  );
};

const StatusDot = ({ status, onClick }) => (
  <button
    className={`status-dot ${status}`}
    onClick={onClick}
    title={status.replace("-", " ")}
    aria-label={`Status: ${status}`}
  />
);

const LIST_META = {
  daily:     { label: "Daily",     horizon: "Today",       sub: "What I'll touch today",        next: "weekly"    },
  weekly:    { label: "Weekly",    horizon: "This week",   sub: "Closes by Friday",             next: "monthly"   },
  monthly:   { label: "Monthly",   horizon: "This month",  sub: "Lands by month end",           next: "quarterly" },
  quarterly: { label: "Strategic", horizon: "Quarterly",   sub: "Big bets — 90-day horizon",    next: null        },
};

const SOURCE_META = {
  manual: { label: "Manual",  icon: "plus" },
  email:  { label: "Email",   icon: "mail" },
  teams:  { label: "Teams",   icon: "teams" },
  chat:   { label: "Claude",  icon: "sparkle" },
};

const formatDue = (due) => {
  if (!due) return null;
  return due;
};

Object.assign(window, { Icon, Tag, StatusDot, LIST_META, SOURCE_META, formatDue });
