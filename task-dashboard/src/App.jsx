import { useState, useCallback } from "react";

const INITIAL_TASKS = [
  { id: "T-001", title: "Design system audit", description: "Review all UI components for consistency", status: "todo", priority: "high", assignee: "Priya S.", dueDate: "2026-06-15", tags: ["design", "ui"] },
  { id: "T-002", title: "API rate limiting", description: "Implement token bucket algorithm for endpoints", status: "inprogress", priority: "critical", assignee: "Marcus T.", dueDate: "2026-06-12", tags: ["backend", "security"] },
  { id: "T-003", title: "User onboarding flow", description: "Create guided setup wizard for new accounts", status: "inprogress", priority: "medium", assignee: "Leila K.", dueDate: "2026-06-18", tags: ["frontend", "ux"] },
  { id: "T-004", title: "Database indexing", description: "Optimize slow queries on the reports table", status: "done", priority: "high", assignee: "Marcus T.", dueDate: "2026-06-10", tags: ["backend", "db"] },
  { id: "T-005", title: "Write unit tests", description: "Coverage for auth and payment modules", status: "todo", priority: "medium", assignee: "Priya S.", dueDate: "2026-06-20", tags: ["testing"] },
  { id: "T-006", title: "Deploy staging env", description: "Set up CI/CD pipeline for staging branch", status: "todo", priority: "low", assignee: "Dev Ops", dueDate: "2026-06-25", tags: ["devops"] },
  { id: "T-007", title: "Fix mobile nav bug", description: "Hamburger menu unresponsive on iOS 17", status: "done", priority: "critical", assignee: "Leila K.", dueDate: "2026-06-09", tags: ["frontend", "bug"] },
  { id: "T-008", title: "Analytics dashboard", description: "Build user retention and churn charts", status: "inprogress", priority: "low", assignee: "Priya S.", dueDate: "2026-06-30", tags: ["frontend", "data"] },
];

const COLUMNS = [
  { id: "todo", label: "To Do", color: "#94A3B8" },
  { id: "inprogress", label: "In Progress", color: "#3B82F6" },
  { id: "done", label: "Done", color: "#10B981" },
];

const PRIORITY_CONFIG = {
  critical: { color: "#EF4444", bg: "#FEF2F2", label: "Critical" },
  high:     { color: "#F59E0B", bg: "#FFFBEB", label: "High" },
  medium:   { color: "#3B82F6", bg: "#EFF6FF", label: "Medium" },
  low:      { color: "#6B7280", bg: "#F9FAFB", label: "Low" },
};

const MEMBERS = ["Priya S.", "Marcus T.", "Leila K.", "Dev Ops", "Unassigned"];

function genId(tasks) {
  const nums = tasks.map(t => parseInt(t.id.split("-")[1])).filter(Boolean);
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `T-${String(next).padStart(3, "0")}`;
}

function Avatar({ name, size = 28 }) {
  const initials = name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  const colors = ["#6366F1","#8B5CF6","#EC4899","#14B8A6","#F59E0B","#3B82F6"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: color,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 700, color: "#fff", flexShrink: 0,
      fontFamily: "Inter, sans-serif", letterSpacing: "0.02em"
    }}>{initials}</div>
  );
}

function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.low;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600,
      background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}22`,
      letterSpacing: "0.04em", textTransform: "uppercase", fontFamily: "Inter, sans-serif"
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.color, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
}

function Tag({ label }) {
  return (
    <span style={{
      padding: "2px 7px", borderRadius: 4, fontSize: 11, fontWeight: 500,
      background: "#1E2A45", color: "#94A3B8", fontFamily: "monospace", letterSpacing: "0.02em"
    }}>{label}</span>
  );
}

function TaskCard({ task, onEdit, onDelete, onMove }) {
  const [hovered, setHovered] = useState(false);
  const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "done";

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "#253352" : "#1E2A45",
        border: `1px solid ${hovered ? "#3B4F72" : "#263352"}`,
        borderRadius: 10, padding: "14px 15px", cursor: "pointer",
        transition: "all 0.15s ease", position: "relative",
        boxShadow: hovered ? "0 4px 20px rgba(0,0,0,0.3)" : "none",
        transform: hovered ? "translateY(-1px)" : "none",
      }}
      onClick={() => onEdit(task)}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <span style={{ fontFamily: "monospace", fontSize: 11, color: "#4A6FA5", fontWeight: 600 }}>{task.id}</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center", opacity: hovered ? 1 : 0, transition: "opacity 0.15s" }}>
          {task.status !== "done" && (
            <button onClick={e => { e.stopPropagation(); onMove(task, "done"); }}
              style={{ background: "#10B98122", border: "none", borderRadius: 4, padding: "2px 7px", color: "#10B981", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>✓</button>
          )}
          <button onClick={e => { e.stopPropagation(); onDelete(task.id); }}
            style={{ background: "#EF444422", border: "none", borderRadius: 4, padding: "2px 7px", color: "#EF4444", fontSize: 11, cursor: "pointer" }}>✕</button>
        </div>
      </div>

      <p style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 600, color: task.status === "done" ? "#4A6FA5" : "#E2E8F0",
        textDecoration: task.status === "done" ? "line-through" : "none", lineHeight: 1.4, fontFamily: "Inter, sans-serif" }}>
        {task.title}
      </p>

      {task.description && (
        <p style={{ margin: "0 0 10px", fontSize: 12, color: "#64748B", lineHeight: 1.5, fontFamily: "Inter, sans-serif" }}>
          {task.description}
        </p>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 }}>
        {task.tags.map(tag => <Tag key={tag} label={tag} />)}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Avatar name={task.assignee} size={22} />
          <span style={{ fontSize: 12, color: "#64748B", fontFamily: "Inter, sans-serif" }}>{task.assignee}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <PriorityBadge priority={task.priority} />
          <span style={{
            fontSize: 11, color: isOverdue ? "#EF4444" : "#4A6FA5",
            fontFamily: "Inter, sans-serif", fontWeight: isOverdue ? 600 : 400
          }}>
            {isOverdue ? "⚠ " : ""}{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
        </div>
      </div>
    </div>
  );
}

function Modal({ task, onClose, onSave, isNew }) {
  const [form, setForm] = useState(task || {
    title: "", description: "", status: "todo", priority: "medium",
    assignee: "Unassigned", dueDate: new Date().toISOString().split("T")[0], tags: []
  });
  const [tagInput, setTagInput] = useState("");

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) { set("tags", [...form.tags, t]); setTagInput(""); }
  };

  const inputStyle = {
    width: "100%", background: "#0F1629", border: "1px solid #263352",
    borderRadius: 7, padding: "9px 12px", color: "#E2E8F0", fontSize: 14,
    fontFamily: "Inter, sans-serif", outline: "none", boxSizing: "border-box",
  };
  const labelStyle = { display: "block", fontSize: 12, fontWeight: 600, color: "#64748B",
    marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "Inter, sans-serif" };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
      <div style={{ background: "#1A2440", border: "1px solid #263352", borderRadius: 14,
        padding: 28, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#E2E8F0", fontFamily: "Inter, sans-serif" }}>
            {isNew ? "New Task" : `Edit ${form.id}`}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748B",
            fontSize: 20, cursor: "pointer", lineHeight: 1 }}>✕</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Title</label>
            <input style={inputStyle} value={form.title} onChange={e => set("title", e.target.value)}
              placeholder="Task title..." />
          </div>
          <div>
            <label style={labelStyle}>Description</label>
            <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 72 }}
              value={form.description} onChange={e => set("description", e.target.value)}
              placeholder="Optional details..." />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
                {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select style={inputStyle} value={form.priority} onChange={e => set("priority", e.target.value)}>
                {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Assignee</label>
              <select style={inputStyle} value={form.assignee} onChange={e => set("assignee", e.target.value)}>
                {MEMBERS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Due Date</label>
              <input type="date" style={inputStyle} value={form.dueDate} onChange={e => set("dueDate", e.target.value)} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Tags</label>
            <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <input style={{ ...inputStyle, flex: 1 }} value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag())}
                placeholder="Add tag, press Enter..." />
              <button onClick={addTag} style={{ background: "#253352", border: "1px solid #3B4F72",
                borderRadius: 7, padding: "0 14px", color: "#94A3B8", cursor: "pointer", fontSize: 13 }}>+</button>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {form.tags.map(tag => (
                <span key={tag} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px",
                  borderRadius: 5, background: "#0F1629", border: "1px solid #263352", fontSize: 12, color: "#94A3B8" }}>
                  {tag}
                  <span onClick={() => set("tags", form.tags.filter(t => t !== tag))}
                    style={{ cursor: "pointer", color: "#4A6FA5", marginLeft: 2 }}>×</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 22, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "none", border: "1px solid #263352",
            borderRadius: 8, padding: "9px 18px", color: "#64748B", cursor: "pointer",
            fontSize: 14, fontFamily: "Inter, sans-serif" }}>Cancel</button>
          <button onClick={() => form.title && onSave(form)}
            style={{ background: "#3B82F6", border: "none", borderRadius: 8, padding: "9px 22px",
              color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600,
              fontFamily: "Inter, sans-serif", opacity: form.title ? 1 : 0.5 }}>
            {isNew ? "Create Task" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, sub }) {
  return (
    <div style={{ background: "#1E2A45", borderRadius: 10, padding: "16px 20px",
      border: "1px solid #263352", flex: 1, minWidth: 120 }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#4A6FA5", textTransform: "uppercase",
        letterSpacing: "0.08em", marginBottom: 6, fontFamily: "Inter, sans-serif" }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "Inter, sans-serif", lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: "#4A6FA5", marginTop: 4, fontFamily: "Inter, sans-serif" }}>{sub}</div>}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [editTask, setEditTask] = useState(null);
  const [isNewTask, setIsNewTask] = useState(false);
  const [filter, setFilter] = useState({ priority: "all", assignee: "all", search: "" });
  const [activeView, setActiveView] = useState("board");
  const [flash, setFlash] = useState(null);

  const notify = (msg) => { setFlash(msg); setTimeout(() => setFlash(null), 2500); };

  const filteredTasks = tasks.filter(t => {
    if (filter.priority !== "all" && t.priority !== filter.priority) return false;
    if (filter.assignee !== "all" && t.assignee !== filter.assignee) return false;
    if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase()) &&
      !t.tags.join(" ").includes(filter.search.toLowerCase())) return false;
    return true;
  });

  const saveTask = useCallback((form) => {
    if (isNewTask) {
      const newT = { ...form, id: genId(tasks) };
      setTasks(prev => [newT, ...prev]);
      notify(`Task ${newT.id} created`);
    } else {
      setTasks(prev => prev.map(t => t.id === form.id ? form : t));
      notify(`Task ${form.id} updated`);
    }
    setEditTask(null); setIsNewTask(false);
  }, [tasks, isNewTask]);

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    notify(`Task ${id} deleted`);
  };

  const moveTask = (task, newStatus) => {
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    notify(`${task.id} moved to ${COLUMNS.find(c => c.id === newStatus)?.label}`);
  };

  const stats = {
    total: tasks.length,
    done: tasks.filter(t => t.status === "done").length,
    critical: tasks.filter(t => t.priority === "critical" && t.status !== "done").length,
    overdue: tasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== "done").length,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0F1629", color: "#E2E8F0", fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        select option { background: #1E2A45; color: #E2E8F0; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.5); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0F1629; }
        ::-webkit-scrollbar-thumb { background: #263352; border-radius: 3px; }
      `}</style>

      {flash && (
        <div style={{ position: "fixed", top: 20, right: 20, background: "#10B981", color: "#fff",
          padding: "10px 18px", borderRadius: 8, fontSize: 13, fontWeight: 600, zIndex: 2000,
          boxShadow: "0 4px 20px rgba(16,185,129,0.4)", animation: "fadeIn 0.2s ease" }}>
          ✓ {flash}
        </div>
      )}

      {(editTask || isNewTask) && (
        <Modal
          task={isNewTask ? null : editTask}
          isNew={isNewTask}
          onClose={() => { setEditTask(null); setIsNewTask(false); }}
          onSave={saveTask}
        />
      )}

      {/* Header */}
      <div style={{ background: "#141F35", borderBottom: "1px solid #1E2A45", padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between", height: 58 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 30, height: 30, background: "linear-gradient(135deg, #3B82F6, #6366F1)",
            borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>⬡</div>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#E2E8F0", letterSpacing: "-0.01em" }}>TaskFlow</span>
          <span style={{ fontSize: 12, color: "#3B4F72", marginLeft: 4 }}>/ Sprint 14</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", background: "#1E2A45", borderRadius: 7, padding: 3, gap: 2 }}>
            {["board", "list"].map(v => (
              <button key={v} onClick={() => setActiveView(v)}
                style={{ padding: "5px 14px", borderRadius: 5, border: "none", cursor: "pointer",
                  background: activeView === v ? "#263352" : "transparent",
                  color: activeView === v ? "#E2E8F0" : "#4A6FA5",
                  fontSize: 13, fontWeight: 500, fontFamily: "Inter, sans-serif",
                  textTransform: "capitalize" }}>{v}</button>
            ))}
          </div>
          <button onClick={() => { setIsNewTask(true); setEditTask(null); }}
            style={{ background: "#3B82F6", border: "none", borderRadius: 8, padding: "8px 16px",
              color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer",
              fontFamily: "Inter, sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
            + New Task
          </button>
        </div>
      </div>

      <div style={{ padding: "20px 24px" }}>
        {/* Stats */}
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <StatCard label="Total Tasks" value={stats.total} color="#E2E8F0" sub={`${stats.done} completed`} />
          <StatCard label="Done" value={stats.done} color="#10B981" sub={`${Math.round(stats.done / stats.total * 100)}% complete`} />
          <StatCard label="Critical" value={stats.critical} color="#EF4444" sub="open issues" />
          <StatCard label="Overdue" value={stats.overdue} color="#F59E0B" sub="need attention" />
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
            <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
              color: "#4A6FA5", fontSize: 14 }}>⌕</span>
            <input style={{ width: "100%", background: "#1E2A45", border: "1px solid #263352",
              borderRadius: 8, padding: "8px 12px 8px 32px", color: "#E2E8F0", fontSize: 13,
              outline: "none", boxSizing: "border-box", fontFamily: "Inter, sans-serif" }}
              placeholder="Search tasks or tags..."
              value={filter.search} onChange={e => setFilter(f => ({ ...f, search: e.target.value }))} />
          </div>
          {[
            { key: "priority", opts: ["all", "critical", "high", "medium", "low"] },
            { key: "assignee", opts: ["all", ...MEMBERS] },
          ].map(({ key, opts }) => (
            <select key={key} value={filter[key]} onChange={e => setFilter(f => ({ ...f, [key]: e.target.value }))}
              style={{ background: "#1E2A45", border: "1px solid #263352", borderRadius: 8,
                padding: "8px 12px", color: filter[key] !== "all" ? "#3B82F6" : "#94A3B8",
                fontSize: 13, outline: "none", fontFamily: "Inter, sans-serif",
                fontWeight: filter[key] !== "all" ? 600 : 400 }}>
              {opts.map(o => <option key={o} value={o}>{o === "all" ? `All ${key}s` : o}</option>)}
            </select>
          ))}
          {(filter.priority !== "all" || filter.assignee !== "all" || filter.search) && (
            <button onClick={() => setFilter({ priority: "all", assignee: "all", search: "" })}
              style={{ background: "none", border: "1px solid #3B4F72", borderRadius: 8,
                padding: "8px 12px", color: "#4A6FA5", cursor: "pointer", fontSize: 13 }}>
              Clear filters
            </button>
          )}
        </div>

        {/* Board View */}
        {activeView === "board" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {COLUMNS.map(col => {
              const colTasks = filteredTasks.filter(t => t.status === col.id);
              return (
                <div key={col.id} style={{ background: "#141F35", borderRadius: 12,
                  border: "1px solid #1E2A45", overflow: "hidden" }}>
                  <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid #1E2A45",
                    display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#CBD5E1",
                        textTransform: "uppercase", letterSpacing: "0.06em" }}>{col.label}</span>
                    </div>
                    <span style={{ background: "#1E2A45", color: "#64748B", fontSize: 12,
                      fontWeight: 700, padding: "2px 9px", borderRadius: 99 }}>{colTasks.length}</span>
                  </div>
                  <div style={{ padding: "12px 12px", display: "flex", flexDirection: "column", gap: 8, minHeight: 80 }}>
                    {colTasks.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "24px 0", color: "#263352",
                        fontSize: 13, fontStyle: "italic" }}>No tasks here</div>
                    ) : colTasks.map(task => (
                      <TaskCard key={task.id} task={task}
                        onEdit={t => { setEditTask(t); setIsNewTask(false); }}
                        onDelete={deleteTask} onMove={moveTask} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* List View */}
        {activeView === "list" && (
          <div style={{ background: "#141F35", borderRadius: 12, border: "1px solid #1E2A45", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 100px 90px 120px 90px 80px",
              padding: "10px 16px", borderBottom: "1px solid #1E2A45", gap: 8 }}>
              {["ID", "Task", "Status", "Priority", "Assignee", "Due", ""].map(h => (
                <div key={h} style={{ fontSize: 11, fontWeight: 700, color: "#4A6FA5",
                  textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</div>
              ))}
            </div>
            {filteredTasks.length === 0 ? (
              <div style={{ textAlign: "center", padding: 40, color: "#263352", fontSize: 14 }}>
                No tasks match your filters
              </div>
            ) : filteredTasks.map((task, i) => {
              const isOverdue = new Date(task.dueDate) < new Date() && task.status !== "done";
              const col = COLUMNS.find(c => c.id === task.status);
              return (
                <div key={task.id} onClick={() => { setEditTask(task); setIsNewTask(false); }}
                  style={{ display: "grid", gridTemplateColumns: "80px 1fr 100px 90px 120px 90px 80px",
                    padding: "12px 16px", borderBottom: "1px solid #1A2440", cursor: "pointer", gap: 8,
                    alignItems: "center", background: i % 2 === 0 ? "transparent" : "#161F36" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 12, color: "#4A6FA5" }}>{task.id}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: task.status === "done" ? "#4A6FA5" : "#CBD5E1",
                      textDecoration: task.status === "done" ? "line-through" : "none" }}>{task.title}</div>
                    <div style={{ display: "flex", gap: 4, marginTop: 3 }}>
                      {task.tags.slice(0, 2).map(t => <Tag key={t} label={t} />)}
                    </div>
                  </div>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12,
                    color: col?.color, fontWeight: 600 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: col?.color }} />{col?.label}
                  </span>
                  <PriorityBadge priority={task.priority} />
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Avatar name={task.assignee} size={20} />
                    <span style={{ fontSize: 12, color: "#64748B" }}>{task.assignee.split(" ")[0]}</span>
                  </div>
                  <span style={{ fontSize: 12, color: isOverdue ? "#EF4444" : "#4A6FA5", fontWeight: isOverdue ? 600 : 400 }}>
                    {isOverdue ? "⚠ " : ""}{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                  <div style={{ display: "flex", gap: 4 }}>
                    {task.status !== "done" && (
                      <button onClick={e => { e.stopPropagation(); moveTask(task, "done"); }}
                        style={{ background: "#10B98120", border: "none", borderRadius: 4, padding: "3px 7px",
                          color: "#10B981", fontSize: 11, cursor: "pointer", fontWeight: 700 }}>✓</button>
                    )}
                    <button onClick={e => { e.stopPropagation(); deleteTask(task.id); }}
                      style={{ background: "#EF444420", border: "none", borderRadius: 4, padding: "3px 7px",
                        color: "#EF4444", fontSize: 11, cursor: "pointer" }}>✕</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
