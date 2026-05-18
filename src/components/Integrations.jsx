import { useState } from 'react';
import Icon from './Icon.jsx';

export default function Integrations({ onClose, onAddToast }) {
  const [tab, setTab] = useState('chat');

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="modal">
        <div className="panel">
          <div className="panel-head">
            <Icon name="bolt" size={16} color="var(--accent)" />
            <h2>Capture from anywhere</h2>
            <div style={{ flex: 1 }} />
            <button className="btn-ghost btn" onClick={onClose}><Icon name="x" size={14} /></button>
          </div>
          <div className="panel-body">
            <div className="int-tabs">
              {[
                ['chat',  'sparkle', 'From Claude chat'],
                ['email', 'mail',    'Email forward'],
                ['teams', 'teams',   'Teams right-click'],
                ['bot',   'bolt',    'Chat command'],
                ['inbox', 'inbox',   'Inbox triage'],
              ].map(([key, icon, label]) => (
                <button key={key} className={`int-tab ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
                  <Icon name={icon} size={11} /> {label}
                </button>
              ))}
            </div>

            {tab === 'chat' && (
              <div className="int-section">
                <h3>Add tasks from any Claude chat — great for mobile</h3>
                <p className="muted">
                  When you're on the go and don't want to open the app, just type{' '}
                  <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 4 }}>@tasks</code>{' '}
                  in your normal Claude chat. The task lands on the board next time you open it.
                </p>

                <div className="section-title" style={{ marginTop: 8 }}>Syntax</div>
                <div className="mock-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  <div style={{ color: 'var(--fg)' }}>@tasks &lt;horizon&gt;: &lt;title&gt; [#tag …] [@due]</div>
                  <div style={{ color: 'var(--fg-3)', fontSize: 11 }}>
                    horizons: daily · weekly · monthly · quarterly (or d / w / m / q / strategic)
                  </div>
                </div>

                <div className="section-title">Examples</div>
                <div className="bot-mock" style={{ marginTop: 4 }}>
                  <div className="bot-line"><span className="prompt" style={{ color: 'var(--fg-3)' }}>You</span><span className="you">@tasks weekly: finalize strategic plan #exec @Fri</span></div>
                  <div className="bot-line"><span className="prompt" style={{ color: 'var(--success)' }}>↳</span><span className="bot">✓ Added to Weekly · tagged Exec · due Fri</span></div>
                  <div className="bot-line" style={{ marginTop: 6 }}><span className="prompt" style={{ color: 'var(--fg-3)' }}>You</span><span className="you">@tasks d: call back Eric about Q3 forecast</span></div>
                  <div className="bot-line"><span className="prompt" style={{ color: 'var(--success)' }}>↳</span><span className="bot">✓ Added to Daily</span></div>
                  <div className="bot-line" style={{ marginTop: 6 }}><span className="prompt" style={{ color: 'var(--fg-3)' }}>You</span><span className="you">@tasks quarterly: launch mentoring program v1 #team #growth @Sep30</span></div>
                  <div className="bot-line"><span className="prompt" style={{ color: 'var(--success)' }}>↳</span><span className="bot">✓ Added to Strategic · tagged Team, Growth · due Sep 30</span></div>
                </div>

                <p className="muted" style={{ marginTop: 12 }}>
                  Tasks added this way show a small{' '}
                  <span style={{ display: 'inline-flex', marginLeft: 4, padding: '1px 6px', border: '1px solid var(--border)', borderRadius: 999, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--fg-2)', alignItems: 'center', gap: 3 }}>
                    <Icon name="sparkle" size={9} /> Claude
                  </span>{' '}
                  badge so you can see what came in while you were away.
                </p>
              </div>
            )}

            {tab === 'email' && (
              <div className="int-section">
                <h3>Forward an email straight to a list</h3>
                <p className="muted">
                  Each horizon has its own dedicated address. Forward (or BCC) any email and the subject becomes the task title — the body lands in notes. Add{' '}
                  <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 4 }}>#tag</code>{' '}
                  in the subject to auto-tag.
                </p>
                {[
                  ['daily',     'daily.sloan@tasks.app'],
                  ['weekly',    'weekly.sloan@tasks.app'],
                  ['monthly',   'monthly.sloan@tasks.app'],
                  ['quarterly', 'strategic.sloan@tasks.app'],
                ].map(([list, addr]) => (
                  <div className="mock-row" key={list}>
                    <span className="horizon-pill" style={{ fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '2px 8px', borderRadius: 999, border: '1px solid var(--border)', color: 'var(--fg-2)', width: 'max-content' }}>
                      {list === 'quarterly' ? 'Strategic' : list.charAt(0).toUpperCase() + list.slice(1)}
                    </span>
                    <span className="addr">{addr}</span>
                    <button className="copy-btn" onClick={() => { navigator.clipboard?.writeText(addr); onAddToast(`Copied ${addr}`); }}>
                      <Icon name="copy" size={11} /> Copy
                    </button>
                  </div>
                ))}

                <div className="section-title">Example forward</div>
                <div className="mock-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6 }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--fg-3)' }}>
                    From: Eric Ettlin &lt;eric@…&gt; → To: weekly.sloan@tasks.app
                  </div>
                  <div style={{ fontSize: 13.5, fontWeight: 500 }}>Subject: Pull together Q3 forecast variance #finance #exec</div>
                  <div style={{ fontSize: 12.5, color: 'var(--fg-2)' }}>
                    Body becomes the task description. Lands in <strong>Weekly</strong> tagged <strong>Finance, Exec</strong>.
                  </div>
                </div>
              </div>
            )}

            {tab === 'teams' && (
              <div className="int-section">
                <h3>Right-click any Teams message</h3>
                <p className="muted">
                  Pick a horizon — the message becomes a task with a link back to the original chat. Works in DMs, channels, and replies.
                </p>
                <div className="teams-mock">
                  <div className="teams-msg">
                    <div className="teams-avatar">EE</div>
                    <div>
                      <div className="teams-bubble">
                        <div className="meta">Eric Ettlin · 8:42 AM</div>
                        Can you pull the revised Q3 topline before my 2pm with the board? Thx.
                      </div>
                      <div className="context-menu">
                        <div className="context-item">Reply</div>
                        <div className="context-item">Save message</div>
                        <div className="context-item">Mark as unread</div>
                        <div className="context-item has-sub" style={{ background: 'var(--surface-2)', color: 'var(--accent)' }}>
                          <Icon name="plus" size={11} /> Send to Tasks
                        </div>
                      </div>
                      <div className="context-sub">
                        <div className="context-item">→ Daily</div>
                        <div className="context-item" style={{ background: 'var(--surface-2)' }}>→ Weekly</div>
                        <div className="context-item">→ Monthly</div>
                        <div className="context-item">→ Strategic</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'bot' && (
              <div className="int-section">
                <h3>Slash command from anywhere</h3>
                <p className="muted">
                  Type{' '}
                  <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 4 }}>/task</code>{' '}
                  in any Teams channel or chat. The bot parses the horizon and tags.
                </p>
                <div className="bot-mock">
                  <div className="bot-line"><span className="prompt">›</span><span className="you">/task weekly Review labor variance with CFO #finance</span></div>
                  <div className="bot-line"><span className="prompt">↳</span><span className="bot">✓ Added to Weekly · tagged Finance · due this Friday</span></div>
                  <div className="bot-line" style={{ marginTop: 4 }}><span className="prompt">›</span><span className="you">/task daily Reply to Eric re: forecast</span></div>
                  <div className="bot-line"><span className="prompt">↳</span><span className="bot">✓ Added to Daily · due today</span></div>
                  <div className="bot-line" style={{ marginTop: 4 }}><span className="prompt">›</span><span className="you">/task strategic Launch mentoring program by Sep 30 #team #growth</span></div>
                  <div className="bot-line"><span className="prompt">↳</span><span className="bot">✓ Added to Strategic · tagged Team, Growth · due Sep 30</span></div>
                </div>
                <p className="muted" style={{ marginTop: 12 }}>
                  Syntax:{' '}
                  <code style={{ fontFamily: 'var(--font-mono)', fontSize: 11, background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 4 }}>/task &lt;horizon&gt; &lt;title&gt; [#tag] [@date]</code>
                </p>
              </div>
            )}

            {tab === 'inbox' && (
              <div className="int-section">
                <h3>Optional triage inbox</h3>
                <p className="muted">
                  You said most items go straight to a horizon — but if you ever want a holding pen for unrouted captures, flip this on. Items land here until you assign them.
                </p>
                <div className="mock-row" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>Inbox column</div>
                    <div style={{ fontSize: 12, color: 'var(--fg-3)' }}>Hidden by default — adds a 5th column to the left</div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--fg-2)' }}>
                    <input type="checkbox" /> Enable
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
