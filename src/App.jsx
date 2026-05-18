import { useState, useEffect, useRef, useCallback } from 'react';
import Board from './components/Board.jsx';
import Detail from './components/Detail.jsx';
import Archive from './components/Archive.jsx';
import Integrations from './components/Integrations.jsx';
import { TweaksPanel, TweakSection, TweakRadio, TweakToggle, TweakText, TweakButton } from './components/TweaksPanel.jsx';
import Icon from './components/Icon.jsx';
import { useTweaks, usePersistedTasks, usePersistedCompleted } from './hooks.js';
import { TAGS, LIST_META, SEED_TASKS, SEED_COMPLETED } from './constants.js';
import { CHAT_INBOX } from './chat-inbox.js';

const DEFAULT_TWEAKS = {
  aesthetic:       'daylight-tinted',
  density:         'comfortable',
  showRollupHint:  true,
  autoRollover:    true,
  ownerName:       'Captain Sloan',
  bossName:        'Eric Ettlin',
};

function nextWorkingDayLabel() {
  const now = new Date();
  let d = new Date(now);
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

function parseQuickAdd(raw) {
  const m = raw.match(/^(daily|weekly|monthly|quarterly|strategic|d|w|m|q)[:\s]+(.+)$/i);
  let list = 'daily';
  let rest = raw;
  if (m) {
    const head = m[1].toLowerCase();
    list = head[0] === 's' ? 'quarterly' : ({ d: 'daily', w: 'weekly', m: 'monthly', q: 'quarterly' }[head[0]] || head);
    rest = m[2];
  }
  const tags = [...rest.matchAll(/#(\w+)/g)].map(x => x[1].toLowerCase()).filter(t => TAGS[t]);
  const dueMatch = rest.match(/@(\S+)/);
  const due = dueMatch ? dueMatch[1] : null;
  const title = rest.replace(/#\w+/g, '').replace(/@\S+/g, '').trim();
  return { list, title, tags, due };
}

function buildInitialTasks() {
  const chatItems = (CHAT_INBOX || []).map(c => ({
    id: c.id || `ci-${Math.random().toString(36).slice(2, 8)}`,
    list: c.list,
    title: c.title,
    description: c.addedAt ? `Added via @tasks (${c.addedAt}).` : 'Added via @tasks from Claude chat.',
    status: 'not-started',
    due: c.due || null,
    tags: [...(c.tags || [])],
    source: 'chat',
    subtasks: [],
  }));
  return [
    ...chatItems,
    ...SEED_TASKS.map(x => ({ ...x, subtasks: [...(x.subtasks || [])], tags: [...x.tags] })),
  ];
}

export default function App() {
  const [t, setTweak] = useTweaks(DEFAULT_TWEAKS);
  const [showTweaks, setShowTweaks] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-aesthetic', t.aesthetic);
    document.documentElement.setAttribute('data-density', t.density);
  }, [t.aesthetic, t.density]);

  // On first load: seed data + chat inbox. Subsequent loads: stored tasks + any new chat items.
  const [tasks, setTasks] = usePersistedTasks(() => {
    try {
      const stored = localStorage.getItem('captain-sloan-tasks');
      if (stored) {
        const existing = JSON.parse(stored);
        const existingIds = new Set(existing.map(x => x.id));
        const newChatItems = (CHAT_INBOX || [])
          .filter(c => !existingIds.has(c.id))
          .map(c => ({
            id: c.id,
            list: c.list,
            title: c.title,
            description: c.addedAt ? `Added via @tasks (${c.addedAt}).` : 'Added via @tasks.',
            status: 'not-started',
            due: c.due || null,
            tags: [...(c.tags || [])],
            source: 'chat',
            subtasks: [],
          }));
        return [...newChatItems, ...existing];
      }
    } catch {}
    return buildInitialTasks();
  });

  const [completed, setCompleted] = usePersistedCompleted(() => {
    try {
      const stored = localStorage.getItem('captain-sloan-completed');
      if (stored) return JSON.parse(stored);
    } catch {}
    return SEED_COMPLETED.map(x => ({ ...x, tags: [...x.tags] }));
  });

  const [openTask, setOpenTask] = useState(null);
  const [view, setView] = useState('board');
  const [quickAddText, setQuickAddText] = useState('');
  const [quickAddList, setQuickAddList] = useState('daily');
  const [search, setSearch] = useState('');
  const [showInt, setShowInt] = useState(false);
  const [draggingTask, setDraggingTask] = useState(null);
  const [dragOverList, setDragOverList] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [rolloverBanner, setRolloverBanner] = useState(null);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const searchRef = useRef(null);

  const addToast = useCallback((msg) => {
    const id = Date.now() + Math.random();
    setToasts(ts => [...ts, { id, msg }]);
    setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), 2400);
  }, []);

  const runRollover = useCallback((silent = false) => {
    setTasks(prev => {
      const snapshot = prev.map(x => ({ ...x }));
      let dailyN = 0, weeklyN = 0;
      const next = prev.map(task => {
        if (task.status === 'done') return task;
        if (task.list === 'daily') {
          dailyN++;
          return { ...task, due: nextWorkingDayLabel(), rolloverCount: (task.rolloverCount || 0) + 1 };
        }
        if (task.list === 'weekly') {
          weeklyN++;
          return { ...task, due: 'next wk', rolloverCount: (task.rolloverCount || 0) + 1 };
        }
        return task;
      });
      if (!silent && (dailyN + weeklyN > 0)) {
        setUndoSnapshot(snapshot);
        setRolloverBanner({ daily: dailyN, weekly: weeklyN });
      }
      return next;
    });
  }, [setTasks]);

  const undoRollover = () => {
    if (undoSnapshot) setTasks(undoSnapshot);
    setUndoSnapshot(null);
    setRolloverBanner(null);
    addToast('Roll-over undone');
  };

  useEffect(() => {
    if (!t.autoRollover) return;
    const rolled = tasks.filter(x => (x.rolloverCount || 0) > 0 && (x.list === 'daily' || x.list === 'weekly'));
    if (rolled.length > 0 && !rolloverBanner) {
      const d = rolled.filter(x => x.list === 'daily').length;
      const w = rolled.filter(x => x.list === 'weekly').length;
      setRolloverBanner({ daily: d, weekly: w, initial: true });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setOpenTask(null);
        setShowInt(false);
        setShowTweaks(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const onMove = (task, toList) => {
    setTasks(prev => prev.map(x => x.id === task.id ? { ...x, list: toList } : x));
    addToast(`Moved "${task.title.slice(0, 40)}${task.title.length > 40 ? '…' : ''}" → ${LIST_META[toList].label}`);
  };

  const onStatusToggle = (task) => {
    const order = ['not-started', 'in-progress', 'done', 'blocked'];
    const i = order.indexOf(task.status);
    const next = order[(i + 1) % order.length];
    if (next === 'done') onComplete(task);
    else setTasks(prev => prev.map(x => x.id === task.id ? { ...x, status: next } : x));
  };

  const onComplete = (task) => {
    setTasks(prev => prev.filter(x => x.id !== task.id));
    setCompleted(prev => [{
      id: `c-${Date.now()}`,
      list: task.list,
      title: task.title,
      tags: task.tags,
      completedAt: new Date().toISOString().slice(0, 10),
    }, ...prev]);
    if (openTask?.id === task.id) setOpenTask(null);
    addToast(`Completed: ${task.title.slice(0, 40)}${task.title.length > 40 ? '…' : ''}`);
  };

  const onUpdate = (updated) => {
    setTasks(prev => prev.map(x => x.id === updated.id ? updated : x));
    setOpenTask(updated);
  };

  const onDelete = (task) => {
    setTasks(prev => prev.filter(x => x.id !== task.id));
    setOpenTask(null);
    addToast(`Deleted "${task.title.slice(0, 30)}…"`);
  };

  const onAdd = (list) => {
    const newTask = {
      id: `t-${Date.now()}`,
      list,
      title: 'New task',
      description: '',
      status: 'not-started',
      due: null,
      tags: [],
      source: 'manual',
      subtasks: [],
    };
    setTasks(prev => [newTask, ...prev]);
    setOpenTask(newTask);
  };

  const handleQuickAdd = () => {
    if (!quickAddText.trim()) return;
    const parsed = parseQuickAdd(quickAddText);
    const list = quickAddText.match(/^(daily|weekly|monthly|quarterly|d|w|m|q|strategic)[:\s]/i)
      ? parsed.list
      : quickAddList;
    const newTask = {
      id: `t-${Date.now()}`,
      list,
      title: parsed.title || 'New task',
      description: '',
      status: 'not-started',
      due: parsed.due,
      tags: parsed.tags,
      source: 'manual',
      subtasks: [],
    };
    setTasks(prev => [newTask, ...prev]);
    setQuickAddText('');
    addToast(`Added to ${LIST_META[list].label}`);
  };

  const counts = ['daily', 'weekly', 'monthly', 'quarterly'].reduce((acc, l) => {
    acc[l] = tasks.filter(x => x.list === l).length;
    return acc;
  }, {});

  const rolloverTotal = (rolloverBanner?.daily || 0) + (rolloverBanner?.weekly || 0);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">CS</div>
          <span>Captain Sloan / Tasks</span>
        </div>

        <div className="spacer" />

        <div className="search">
          <Icon name="search" size={13} color="var(--fg-3)" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search across all four lists…"
          />
          <kbd>⌘K</kbd>
        </div>

        <button className={`btn ${view === 'board' ? 'btn-primary' : ''}`} onClick={() => setView('board')}>
          <Icon name="grid" size={12} /> Board
        </button>
        <button className={`btn ${view === 'archive' ? 'btn-primary' : ''}`} onClick={() => setView('archive')}>
          <Icon name="archive" size={12} /> Completed
          <span style={{ marginLeft: 4, fontFamily: 'var(--font-mono)', fontSize: 10, opacity: 0.6 }}>{completed.length}</span>
        </button>
        <button className="btn" onClick={() => setShowInt(true)}>
          <Icon name="bolt" size={12} /> Capture
        </button>
        <button className={`btn ${showTweaks ? 'btn-primary' : ''}`} onClick={() => setShowTweaks(s => !s)}>
          <Icon name="cog" size={12} /> Tweaks
        </button>
      </header>

      {view === 'board' && (
        <>
          {rolloverBanner && (
            <div className="rollover-banner" role="status">
              <span className="ico"><Icon name="repeat" size={14} /></span>
              <div className="copy">
                <strong>
                  {rolloverTotal} task{rolloverTotal === 1 ? '' : 's'} rolled over
                </strong>{' '}
                {rolloverBanner.initial ? 'overnight' : 'just now'} —{' '}
                {rolloverBanner.daily > 0 && <>{rolloverBanner.daily} daily to {nextWorkingDayLabel()}</>}
                {rolloverBanner.daily > 0 && rolloverBanner.weekly > 0 && ', '}
                {rolloverBanner.weekly > 0 && <>{rolloverBanner.weekly} weekly to next week</>}.
                <div className="sub">Incomplete daily items move to the next working day; weekly items roll forward each Friday.</div>
              </div>
              <div className="actions">
                {!rolloverBanner.initial && (
                  <button className="btn btn-ghost" onClick={undoRollover}>Undo</button>
                )}
                <button className="btn" onClick={() => setRolloverBanner(null)}>Dismiss</button>
              </div>
            </div>
          )}

          <div className="quickadd">
            <span className="qa-hint">Quick add</span>
            <div className="qa-input">
              <Icon name="plus" size={13} color="var(--fg-3)" />
              <input
                value={quickAddText}
                onChange={(e) => setQuickAddText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleQuickAdd(); }}
                placeholder={'Type a task and hit Enter — try "weekly: Review forecast #finance @Fri"'}
              />
              <span className="qa-list-pick" title="Default list (override with prefix daily:/weekly:/monthly:/quarterly:)">
                <Icon name="layers" size={10} /> → {LIST_META[quickAddList].label}
              </span>
            </div>
            <select
              value={quickAddList}
              onChange={(e) => setQuickAddList(e.target.value)}
              style={{
                background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--fg)',
                fontFamily: 'var(--font-mono)', fontSize: 11, padding: '7px 10px', borderRadius: 8,
                textTransform: 'uppercase', letterSpacing: '0.06em',
              }}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Strategic</option>
            </select>
            <button className="btn btn-primary" onClick={handleQuickAdd}>Add</button>
          </div>

          <div className="board-wrap">
            <div className="view-tabs">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: 'var(--fg-3)', marginRight: 10, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Horizons
              </span>
              {['daily', 'weekly', 'monthly', 'quarterly'].map(l => (
                <span key={l} className="view-tab">
                  {LIST_META[l].label}
                  <span className="count">{counts[l]}</span>
                </span>
              ))}
              <div style={{ flex: 1 }} />
              {draggingTask && t.showRollupHint && LIST_META[draggingTask.list].next && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>
                  Drop on {LIST_META[LIST_META[draggingTask.list].next].label} to roll up →
                </span>
              )}
            </div>

            <Board
              tasks={tasks}
              onOpen={setOpenTask}
              onMove={onMove}
              onStatusToggle={onStatusToggle}
              onAdd={onAdd}
              dragOverList={dragOverList}
              setDragOverList={setDragOverList}
              draggingTask={draggingTask}
              setDraggingTask={setDraggingTask}
              search={search}
            />
          </div>
        </>
      )}

      {view === 'archive' && (
        <Archive
          completed={completed}
          onBack={() => setView('board')}
          onAddToast={addToast}
          ownerName={t.ownerName}
          bossName={t.bossName}
        />
      )}

      {openTask && (
        <Detail
          task={openTask}
          onClose={() => setOpenTask(null)}
          onUpdate={onUpdate}
          onComplete={onComplete}
          onDelete={onDelete}
        />
      )}

      {showInt && (
        <Integrations
          onClose={() => setShowInt(false)}
          onAddToast={addToast}
        />
      )}

      <div className="toasts">
        {toasts.map(toast => (
          <div className="toast" key={toast.id}>
            <Icon name="check" size={12} color="var(--success)" />
            {toast.msg}
          </div>
        ))}
      </div>

      <TweaksPanel title="Tweaks" open={showTweaks} onClose={() => setShowTweaks(false)}>
        <TweakSection label="Look & feel">
          <TweakRadio
            label="Aesthetic"
            value={t.aesthetic}
            options={[
              { label: 'Workshop',  value: 'workshop'        },
              { label: 'Daylight',  value: 'daylight'        },
              { label: 'Tinted',    value: 'daylight-tinted' },
              { label: 'Notebook',  value: 'notebook'        },
            ]}
            onChange={(v) => setTweak('aesthetic', v)}
          />
          <TweakRadio
            label="Density"
            value={t.density}
            options={[
              { label: 'Comfy',   value: 'comfortable' },
              { label: 'Compact', value: 'compact'     },
            ]}
            onChange={(v) => setTweak('density', v)}
          />
        </TweakSection>
        <TweakSection label="Behavior">
          <TweakToggle
            label="Roll-up hint when dragging"
            value={t.showRollupHint}
            onChange={(v) => setTweak('showRollupHint', v)}
          />
          <TweakToggle
            label="Auto roll-over (daily + weekly)"
            value={t.autoRollover}
            onChange={(v) => setTweak('autoRollover', v)}
          />
          <TweakButton label="Run roll-over now" onClick={() => runRollover(false)} />
        </TweakSection>
        <TweakSection label="Personal">
          <TweakText label="Owner"      value={t.ownerName} onChange={(v) => setTweak('ownerName', v)} />
          <TweakText label="Reports to" value={t.bossName}  onChange={(v) => setTweak('bossName',  v)} />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}
