// Board view — 4 columns, drag/drop, cards, quick-add bar

const STATUS_CYCLE = ["not-started", "in-progress", "done", "blocked"];

function Card({ task, onOpen, onDragStart, onDragEnd, onStatusToggle }) {
  const completed = task.subtasks.filter(s => s.done).length;
  const total = task.subtasks.length;
  const pct = total ? (completed / total) * 100 : 0;
  const srcMeta = window.SOURCE_META[task.source] || window.SOURCE_META.manual;

  return (
    <div
      className={`card ${task.status === "done" ? "done" : ""}`}
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(task)}
      data-cc-anchor={`task-${task.id}`}
    >
      <div className="card-row1">
        <StatusDot
          status={task.status}
          onClick={(e) => { e.stopPropagation(); onStatusToggle(task); }}
        />
        <div className="card-title">{task.title}</div>
      </div>

      {total > 0 && (
        <div className="subtask-bar">
          <div className="subtask-track"><div className="subtask-fill" style={{ width: `${pct}%` }} /></div>
          <span className="subtask-count">{completed}/{total}</span>
        </div>
      )}

      <div className="card-meta">
        {task.due && (
          <span className={`due ${task.due === "today" ? "today" : ""}`}>
            <Icon name="calendar" size={11} /> {task.due}
          </span>
        )}
        {task.recurring && (
          <span className="recurring"><Icon name="repeat" size={11} /> recurring</span>
        )}
        {task.rolloverCount > 0 && (
          <span className="rollover-chip" title={`Rolled over ${task.rolloverCount}×`}>
            <Icon name="repeat" size={10} /> ×{task.rolloverCount}
          </span>
        )}
        {task.source !== "manual" && (
          <span className="src-tag"><Icon name={srcMeta.icon} size={10} /> {srcMeta.label}</span>
        )}
        {task.status === "blocked" && task.blockReason && (
          <span style={{ color: "var(--danger)" }}>blocked — {task.blockReason}</span>
        )}
      </div>

      {task.tags.length > 0 && (
        <div className="card-tags">
          {task.tags.map(t => <Tag key={t} id={t} />)}
        </div>
      )}
    </div>
  );
}

function Column({ list, tasks, onOpen, onDragStart, onDragEnd, onDrop, onStatusToggle, onAdd, dragOverList, isRollupTarget }) {
  const meta = window.LIST_META[list];
  const visible = tasks.filter(t => t.list === list);
  const isDragOver = dragOverList === list;

  return (
    <div className={`column ${isRollupTarget ? "rollup" : ""}`} data-list={list}>
      <div className="column-head">
        <div className="column-title">
          <h3>{meta.label}</h3>
          <span className="horizon">{meta.horizon}</span>
        </div>
        <div className="column-sub">{meta.sub} · {visible.length} open</div>
        <div className="column-actions">
          <button className="icon-btn" title="More"><Icon name="more" size={14} /></button>
        </div>
      </div>

      <div
        className={`column-body ${isDragOver ? "drag-over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); onDragOver(list); }}
        onDragLeave={() => onDragOver(null)}
        onDrop={(e) => { e.preventDefault(); onDrop(list); }}
      >
        {visible.length === 0 && (
          <div className="column-empty">Nothing here yet — quick-add or drag a card in.</div>
        )}
        {visible.map(t => (
          <Card
            key={t.id} task={t}
            onOpen={onOpen}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onStatusToggle={onStatusToggle}
          />
        ))}
      </div>

      <button className="col-add" onClick={() => onAdd(list)}>
        <Icon name="plus" size={12} /> Add a {meta.label.toLowerCase()} task
      </button>
    </div>
  );
}

// onDragOver lives at App level; we get it via prop:
let onDragOver = () => {};
function Board({ tasks, onOpen, onMove, onStatusToggle, onAdd, dragOverList, setDragOverList, draggingTask, setDraggingTask, search }) {
  onDragOver = setDragOverList;
  const lists = ["daily", "weekly", "monthly", "quarterly"];

  const handleDragStart = (e, task) => {
    setDraggingTask(task);
    e.dataTransfer.effectAllowed = "move";
    // styling
    setTimeout(() => {
      const el = e.target;
      if (el && el.classList) el.classList.add("dragging");
    }, 0);
  };
  const handleDragEnd = (e) => {
    if (e?.target?.classList) e.target.classList.remove("dragging");
    setDraggingTask(null);
    setDragOverList(null);
  };
  const handleDrop = (list) => {
    if (draggingTask && draggingTask.list !== list) {
      onMove(draggingTask, list);
    }
    setDragOverList(null);
  };

  // Filter by search
  const filtered = search.trim()
    ? tasks.filter(t =>
        t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description || "").toLowerCase().includes(search.toLowerCase())
      )
    : tasks;

  // Roll-up hint: when dragging, highlight the "next horizon" column
  const rollupTarget = draggingTask ? window.LIST_META[draggingTask.list].next : null;

  return (
    <div className="board">
      {lists.map(list => (
        <Column
          key={list} list={list}
          tasks={filtered}
          onOpen={onOpen}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDrop={handleDrop}
          onStatusToggle={onStatusToggle}
          onAdd={onAdd}
          dragOverList={dragOverList}
          isRollupTarget={rollupTarget === list}
        />
      ))}
    </div>
  );
}

Object.assign(window, { Board, Card, Column });
