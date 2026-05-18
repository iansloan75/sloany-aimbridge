import Icon from './Icon.jsx';
import { StatusDot } from './Board.jsx';
import { TAGS, LIST_META, SOURCE_META } from '../constants.js';

export default function Detail({ task, onClose, onUpdate, onComplete, onDelete }) {
  if (!task) return null;
  const meta = LIST_META[task.list];

  const setField = (k, v) => onUpdate({ ...task, [k]: v });

  const toggleSub = (sid) =>
    setField('subtasks', task.subtasks.map(s => s.id === sid ? { ...s, done: !s.done } : s));
  const updateSubTitle = (sid, title) =>
    setField('subtasks', task.subtasks.map(s => s.id === sid ? { ...s, title } : s));
  const deleteSub = (sid) =>
    setField('subtasks', task.subtasks.filter(s => s.id !== sid));
  const addSub = () =>
    setField('subtasks', [...task.subtasks, { id: `s-${Date.now()}`, title: '', done: false }]);

  const cycleStatus = () => {
    const order = ['not-started', 'in-progress', 'done', 'blocked'];
    const i = order.indexOf(task.status);
    const next = order[(i + 1) % order.length];
    if (next === 'done') onComplete(task);
    else setField('status', next);
  };

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="detail" role="dialog" aria-label="Task detail">
        <div className="detail-head">
          <span className="breadcrumb">{meta.label} · {meta.horizon}</span>
          <div className="spacer" />
          <button className="btn-ghost btn" onClick={() => onDelete(task)}>Delete</button>
          <button className="btn-ghost btn" onClick={onClose}><Icon name="x" size={14} /></button>
        </div>

        <div className="detail-body">
          <input
            className="detail-title"
            value={task.title}
            onChange={(e) => setField('title', e.target.value)}
          />

          <div className="detail-row">
            <span className="label">Status</span>
            <div className="detail-field">
              <StatusDot status={task.status} onClick={cycleStatus} />
              <span style={{ fontSize: 13, textTransform: 'capitalize' }}>
                {task.status.replace('-', ' ')}
              </span>
              <button className="pill-select" onClick={cycleStatus}>Cycle</button>
            </div>
          </div>

          <div className="detail-row">
            <span className="label">Horizon</span>
            <div className="detail-field">
              {['daily', 'weekly', 'monthly', 'quarterly'].map(l => (
                <button
                  key={l}
                  className="pill-select"
                  style={task.list === l ? { background: 'var(--fg)', color: 'var(--bg)', borderColor: 'var(--fg)' } : {}}
                  onClick={() => setField('list', l)}
                >
                  {LIST_META[l].label}
                </button>
              ))}
            </div>
          </div>

          <div className="detail-row">
            <span className="label">Due</span>
            <div className="detail-field">
              <input
                value={task.due || ''}
                onChange={(e) => setField('due', e.target.value)}
                placeholder="e.g. today, Fri, May 28"
                style={{
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 6, padding: '5px 10px', fontSize: 13, color: 'var(--fg)', width: 180
                }}
              />
              <button
                className="pill-select"
                onClick={() => setField('recurring', task.recurring ? null : 'Every week')}
              >
                <Icon name="repeat" size={11} /> {task.recurring ? `Recurring: ${task.recurring}` : 'Make recurring'}
              </button>
            </div>
          </div>

          <div className="detail-row">
            <span className="label">Tags</span>
            <div className="detail-field">
              {Object.keys(TAGS).map(tid => {
                const on = task.tags.includes(tid);
                const color = TAGS[tid].color;
                return (
                  <button
                    key={tid}
                    className="pill-select"
                    style={on
                      ? { background: `color-mix(in oklch, ${color} 18%, transparent)`, borderColor: color, color }
                      : {}}
                    onClick={() => setField('tags', on ? task.tags.filter(x => x !== tid) : [...task.tags, tid])}
                  >
                    {TAGS[tid].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="detail-row">
            <span className="label">Source</span>
            <div className="detail-field">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, padding: '2px 8px', border: '1px solid var(--border)', borderRadius: 999, color: 'var(--fg-2)' }}>
                {SOURCE_META[task.source]?.label || 'Manual'}
              </span>
            </div>
          </div>

          <div className="section-title">Notes</div>
          <textarea
            value={task.description}
            placeholder="Add notes, context, links…"
            onChange={(e) => setField('description', e.target.value)}
          />

          <div className="section-title">
            Subtasks {task.subtasks.length > 0 && (
              <span style={{ marginLeft: 6, color: 'var(--fg-3)' }}>
                {task.subtasks.filter(s => s.done).length}/{task.subtasks.length}
              </span>
            )}
          </div>
          <div className="subtask-list">
            {task.subtasks.map(s => (
              <div key={s.id} className={`subtask ${s.done ? 'done' : ''}`}>
                <input type="checkbox" checked={s.done} onChange={() => toggleSub(s.id)} />
                <input
                  type="text"
                  value={s.title}
                  onChange={(e) => updateSubTitle(s.id, e.target.value)}
                  placeholder="Subtask…"
                />
                <button className="icon-btn" onClick={() => deleteSub(s.id)} title="Remove">
                  <Icon name="x" size={12} />
                </button>
              </div>
            ))}
            <button className="add-subtask" onClick={addSub}>
              <Icon name="plus" size={12} /> Add subtask
            </button>
          </div>

          <div className="section-title">Activity</div>
          <div style={{ fontSize: 12.5, color: 'var(--fg-3)', lineHeight: 1.7 }}>
            <div>· Created · {task.source === 'manual' ? 'added manually' : `from ${SOURCE_META[task.source]?.label || task.source}`}</div>
            {task.status === 'in-progress' && <div>· Status changed to In progress</div>}
            {task.status === 'blocked' && <div>· Flagged blocked — {task.blockReason || 'no reason'}</div>}
          </div>
        </div>
      </aside>
    </>
  );
}
