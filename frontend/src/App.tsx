import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Boxes,
  CheckCircle2,
  ChevronRight,
  CircleGauge,
  Clock3,
  Command,
  Cpu,
  Database,
  Gauge,
  Layers3,
  ListTodo,
  LogOut,
  Menu,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Timer,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import toast from "react-hot-toast";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppDispatch, useAppSelector } from "./redux/hooks";
import { loadProfile, login, logout } from "./redux/slices/authSlice";
import { actionJob, createJob, fetchJobs } from "./redux/slices/jobsSlice";
import type { Job } from "./redux/slices/jobsSlice";
import { fetchAnalytics, fetchStats } from "./redux/slices/dashboardSlice";

type View = "overview" | "jobs" | "health";

const NAV_ITEMS: Array<{ id: View; label: string; icon: LucideIcon }> = [
  { id: "overview", label: "Control room", icon: CircleGauge },
  { id: "jobs", label: "Job registry", icon: ListTodo },
  { id: "health", label: "System health", icon: Activity },
];

const JOB_TYPES = [
  "API Synchronization",
  "Data Transformation",
  "File Processing",
  "Email Sending",
  "Image Processing",
  "Video Encoding",
  "Report Generation",
  "Custom Tasks",
];

function LoginGate() {
  const dispatch = useAppDispatch();
  const loading = useAppSelector((state) => state.auth.loading);
  const [email, setEmail] = useState("admin@queueplatform.dev");
  const [password, setPassword] = useState("Admin12345!");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    dispatch(login({ email, password }))
      .unwrap()
      .catch(() => toast.error("Unable to reach QueueOS. Check the backend container."));
  };

  return (
    <div className="login-shell">
      <div className="login-grid" />
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <main className="login-layout">
        <motion.section
          className="login-story"
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
        >
          <div className="brand-lockup">
            <div className="brand-mark"><Workflow size={24} /></div>
            <div><strong>QueueOS</strong><span>distributed operations</span></div>
          </div>
          <div className="eyebrow"><Sparkles size={14} /> Mission-critical job orchestration</div>
          <h1>Every job.<br /><em>Under control.</em></h1>
          <p>
            Observe queue pressure, route priority workloads, recover failures, and coordinate workers from one live command surface.
          </p>
          <div className="login-proof">
            <div><strong>5 sec</strong><span>live refresh</span></div>
            <div><strong>4 layers</strong><span>retry strategy</span></div>
            <div><strong>24/7</strong><span>worker telemetry</span></div>
          </div>
        </motion.section>

        <motion.form
          className="login-card"
          onSubmit={submit}
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
        >
          <div className="login-card-top">
            <div className="signal-pulse"><span /></div>
            <span>Control plane online</span>
          </div>
          <h2>Enter the command deck</h2>
          <p>Authenticate with your operations account.</p>
          <label>
            Operator email
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" />
          </label>
          <label>
            Access key
            <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" />
          </label>
          <button className="primary-button login-button" disabled={loading} type="submit">
            {loading ? <RefreshCw className="spin" size={18} /> : <Command size={18} />}
            {loading ? "Establishing link" : "Open control room"}
          </button>
          <div className="security-note"><ShieldCheck size={15} /> JWT-secured session with role controls</div>
        </motion.form>
      </main>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail, tone }: { icon: LucideIcon; label: string; value: string | number; detail: string; tone: string }) {
  return (
    <motion.article className={`metric-card ${tone}`} whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
      <div className="metric-icon"><Icon size={19} /></div>
      <div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div>
      <ArrowUpRight className="metric-arrow" size={16} />
    </motion.article>
  );
}

function CreateJobDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const [name, setName] = useState("Priority data sync");
  const [type, setType] = useState("API Synchronization");
  const [priority, setPriority] = useState("High");
  const [queue, setQueue] = useState("Priority Queue");
  const [busy, setBusy] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    dispatch(createJob({
      name,
      type,
      priority,
      queue,
      payload: { source: "operations-console", requested_at: new Date().toISOString() },
      max_retries: 3,
      retry_delay_seconds: 10,
    }))
      .unwrap()
      .then(() => {
        toast.success("Job accepted by the queue");
        onClose();
      })
      .catch(() => toast.error("The job could not be created"))
      .finally(() => setBusy(false));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={onClose}>
          <motion.form className="dialog-card" onSubmit={submit} initial={{ opacity: 0, scale: 0.96, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} onMouseDown={(event) => event.stopPropagation()}>
            <div className="dialog-header">
              <div><span className="eyebrow"><Zap size={13} /> Dispatch command</span><h2>Create a new job</h2></div>
              <button className="ghost-icon" type="button" onClick={onClose}><X size={18} /></button>
            </div>
            <label>Job name<input value={name} onChange={(event) => setName(event.target.value)} minLength={2} required /></label>
            <div className="form-grid">
              <label>Workload type<select value={type} onChange={(event) => setType(event.target.value)}>{JOB_TYPES.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Priority<select value={priority} onChange={(event) => setPriority(event.target.value)}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
            </div>
            <label>Queue route<select value={queue} onChange={(event) => setQueue(event.target.value)}><option>FIFO</option><option>Priority Queue</option><option>Delayed Queue</option><option>Scheduled Queue</option></select></label>
            <div className="dispatch-preview">
              <Layers3 size={18} /><div><strong>{queue}</strong><span>Automatic retry - 3 attempts - 10 second backoff</span></div>
            </div>
            <div className="dialog-actions"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button><button className="primary-button" disabled={busy} type="submit">{busy ? "Dispatching..." : "Dispatch job"}</button></div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  return <span className={`status-badge status-${key}`}><span />{status}</span>;
}

function JobTable({ jobs, compact = false }: { jobs: Job[]; compact?: boolean }) {
  const dispatch = useAppDispatch();
  const runAction = (job: Job, action: string) => {
    dispatch(actionJob({ id: job.id, action }))
      .unwrap()
      .then(() => toast.success(`${job.name}: ${action} command accepted`))
      .catch(() => toast.error(`${action} is not available for this job`));
  };

  if (!jobs.length) return <div className="empty-state"><Boxes size={28} /><strong>No jobs in this view</strong><span>Dispatch a workload to begin tracking execution.</span></div>;

  return (
    <div className="table-scroll">
      <table className="jobs-table">
        <thead><tr><th>Workload</th><th>Route</th><th>Priority</th><th>Status</th><th>Retries</th>{!compact && <th>Command</th>}</tr></thead>
        <tbody>{jobs.map((job) => (
          <tr key={job.id}>
            <td><div className="job-name"><span className="job-glyph"><Workflow size={15} /></span><div><strong>{job.name}</strong><small>{job.type}</small></div></div></td>
            <td><span className="route-label">{job.queue}</span></td>
            <td><span className={`priority priority-${job.priority.toLowerCase()}`}>{job.priority}</span></td>
            <td><StatusBadge status={job.status} /></td>
            <td><span className="retry-count">{job.retry_count} / 3</span></td>
            {!compact && <td><div className="job-actions">
              {job.status === "Paused" ? <button title="Resume" onClick={() => runAction(job, "resume")}><Play size={15} /></button> : <button title="Pause" onClick={() => runAction(job, "pause")}><Pause size={15} /></button>}
              <button title="Retry" onClick={() => runAction(job, "retry")}><RotateCcw size={15} /></button>
              <button className="danger-action" title="Cancel" onClick={() => runAction(job, "cancel")}><X size={15} /></button>
            </div></td>}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function QueueTopology({ queued = 0, running = 0, failed = 0 }: { queued?: number; running?: number; failed?: number }) {
  return (
    <div className="topology">
      <div className="topology-grid" />
      <div className="topology-line line-one" /><div className="topology-line line-two" /><div className="topology-line line-three" />
      <div className="topology-node source-node"><Zap size={18} /><span>Ingress</span><strong>{queued}</strong></div>
      <div className="topology-node core-node"><Workflow size={26} /><span>Queue core</span><strong>routing</strong><i /></div>
      <div className="topology-node worker-node"><Cpu size={18} /><span>Workers</span><strong>{running}</strong></div>
      <div className="topology-node retry-node"><RotateCcw size={18} /><span>Retry lane</span><strong>{failed}</strong></div>
      <div className="topology-caption"><span><i className="live-dot" /> Live routing map</span><small>Redis broker - priority aware</small></div>
    </div>
  );
}

function Overview({ onCreate, onViewJobs }: { onCreate: () => void; onViewJobs: () => void }) {
  const stats = useAppSelector((state) => state.dashboard.stats);
  const analytics = useAppSelector((state) => state.dashboard.analytics);
  const jobs = useAppSelector((state) => state.jobs.items);
  const chartData = analytics.length ? analytics : [{ time: new Date().toISOString(), queued: stats?.queue_length ?? 0, running: stats?.running_jobs ?? 0, failed: stats?.failed_jobs ?? 0 }];
  const pie = [
    { name: "Completed", value: stats?.completed_jobs ?? 0, color: "#74f7b6" },
    { name: "Running", value: stats?.running_jobs ?? 0, color: "#43d9ff" },
    { name: "Failed", value: stats?.failed_jobs ?? 0, color: "#ff6b7d" },
    { name: "Pending", value: stats?.pending_jobs ?? 0, color: "#ffc857" },
  ];

  return (
    <div className="view-stack">
      <section className="hero-strip">
        <div><span className="eyebrow"><span className="live-dot" /> Operations live</span><h1>Command center</h1><p>Queue posture, worker flow, and recovery signals in real time.</p></div>
        <button className="primary-button" onClick={onCreate}><Plus size={17} /> Dispatch job</button>
      </section>
      <section className="metric-grid">
        <MetricCard icon={Boxes} label="Total workloads" value={stats?.total_jobs ?? 0} detail="all recorded jobs" tone="tone-cyan" />
        <MetricCard icon={Gauge} label="Queue pressure" value={stats?.queue_length ?? 0} detail="waiting for capacity" tone="tone-amber" />
        <MetricCard icon={Cpu} label="Active workers" value={stats?.worker_count ?? 0} detail="heartbeat verified" tone="tone-green" />
        <MetricCard icon={RotateCcw} label="Recovery events" value={stats?.retry_count ?? 0} detail="automatic retries" tone="tone-red" />
      </section>
      <section className="dashboard-grid dashboard-grid-primary">
        <article className="panel topology-panel"><div className="panel-heading"><div><span className="panel-kicker">Orchestration</span><h2>Queue topology</h2></div><span className="panel-meta">auto-routing enabled</span></div><QueueTopology queued={stats?.queue_length} running={stats?.running_jobs} failed={stats?.failed_jobs} /></article>
        <article className="panel throughput-panel"><div className="panel-heading"><div><span className="panel-kicker">Throughput</span><h2>Execution pulse</h2></div><Activity size={18} /></div><div className="chart-height"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="flowFill" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#43d9ff" stopOpacity={0.42} /><stop offset="1" stopColor="#43d9ff" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="rgba(147,174,197,.10)" vertical={false} /><XAxis dataKey="time" hide /><YAxis hide /><Tooltip contentStyle={{ background: "#101a24", border: "1px solid #263744", borderRadius: 12 }} /><Area type="monotone" dataKey="queued" stroke="#43d9ff" strokeWidth={2} fill="url(#flowFill)" /><Area type="monotone" dataKey="running" stroke="#74f7b6" strokeWidth={2} fill="transparent" /></AreaChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="legend-cyan" />Queued</span><span><i className="legend-green" />Running</span></div></article>
      </section>
      <section className="dashboard-grid dashboard-grid-secondary">
        <article className="panel recent-panel"><div className="panel-heading"><div><span className="panel-kicker">Live registry</span><h2>Recent workloads</h2></div><button className="text-button" onClick={onViewJobs}>View registry <ChevronRight size={15} /></button></div><JobTable jobs={jobs.slice(0, 5)} compact /></article>
        <article className="panel status-panel"><div className="panel-heading"><div><span className="panel-kicker">Distribution</span><h2>Job outcomes</h2></div></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" innerRadius={55} outerRadius={78} paddingAngle={5} stroke="none">{pie.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={{ background: "#101a24", border: "1px solid #263744", borderRadius: 12 }} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>{stats?.total_jobs ?? 0}</strong><span>jobs</span></div></div><div className="outcome-list">{pie.map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{item.value}</strong></div>)}</div></article>
      </section>
    </div>
  );
}

function JobsView({ onCreate }: { onCreate: () => void }) {
  const jobs = useAppSelector((state) => state.jobs.items);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const filtered = useMemo(() => jobs.filter((job) => {
    const matchesSearch = `${job.name} ${job.type} ${job.queue}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (status === "All" || job.status === status);
  }), [jobs, search, status]);

  return (
    <div className="view-stack">
      <section className="hero-strip"><div><span className="eyebrow"><ListTodo size={14} /> Workload registry</span><h1>Jobs</h1><p>Search, inspect, and control every asynchronous workload.</p></div><button className="primary-button" onClick={onCreate}><Plus size={17} /> New job</button></section>
      <section className="panel registry-panel">
        <div className="registry-tools"><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by job, type, or queue..." /></div><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Pending</option><option>Queued</option><option>Running</option><option>Retrying</option><option>Completed</option><option>Failed</option><option>Paused</option><option>Cancelled</option></select><span className="result-count">{filtered.length} results</span></div>
        <JobTable jobs={filtered} />
      </section>
    </div>
  );
}

function HealthView() {
  const stats = useAppSelector((state) => state.dashboard.stats);
  const analytics = useAppSelector((state) => state.dashboard.analytics);
  const chartData = analytics.length ? analytics : [{ time: "now", queued: 0, running: 0, failed: 0 }];
  const services = [
    { name: "PostgreSQL", detail: "persistent state", icon: Database, state: stats?.database_status ?? "checking" },
    { name: "Redis broker", detail: "queue transport", icon: Layers3, state: stats?.redis_status ?? "checking" },
    { name: "Celery workers", detail: `${stats?.worker_count ?? 0} active nodes`, icon: Cpu, state: (stats?.worker_count ?? 0) > 0 ? "healthy" : "checking" },
    { name: "API gateway", detail: "authenticated routes", icon: Server, state: "healthy" },
  ];
  return (
    <div className="view-stack">
      <section className="hero-strip"><div><span className="eyebrow"><ShieldCheck size={14} /> Runtime diagnostics</span><h1>System health</h1><p>Infrastructure status and processing efficiency across the stack.</p></div><span className="health-summary"><CheckCircle2 size={17} /> Operational</span></section>
      <section className="service-grid">{services.map(({ name, detail, icon: Icon, state }) => <article className="service-card" key={name}><div className="service-icon"><Icon size={20} /></div><div><strong>{name}</strong><span>{detail}</span></div><StatusBadge status={state === "healthy" ? "Healthy" : state} /></article>)}</section>
      <section className="dashboard-grid dashboard-grid-primary">
        <article className="panel"><div className="panel-heading"><div><span className="panel-kicker">Latency profile</span><h2>Processing performance</h2></div><Timer size={18} /></div><div className="performance-stat"><strong>{Number(stats?.average_processing_time ?? 0).toFixed(2)}s</strong><span>average completion time</span></div><div className="chart-height"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid stroke="rgba(147,174,197,.10)" vertical={false} /><XAxis dataKey="time" hide /><YAxis hide /><Tooltip contentStyle={{ background: "#101a24", border: "1px solid #263744", borderRadius: 12 }} /><Bar dataKey="running" fill="#43d9ff" radius={[5, 5, 0, 0]} /><Bar dataKey="failed" fill="#ff6b7d" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
        <article className="panel diagnostics-panel"><div className="panel-heading"><div><span className="panel-kicker">Guardrails</span><h2>Operational checks</h2></div><ShieldCheck size={18} /></div><div className="check-list"><div><CheckCircle2 /><span><strong>Database persistence</strong><small>Connection pool responding</small></span></div><div><CheckCircle2 /><span><strong>Queue delivery</strong><small>Redis append-only mode enabled</small></span></div><div><CheckCircle2 /><span><strong>Worker heartbeat</strong><small>15-second telemetry interval</small></span></div><div className={(stats?.failed_jobs ?? 0) > 0 ? "warning-check" : ""}>{(stats?.failed_jobs ?? 0) > 0 ? <AlertTriangle /> : <CheckCircle2 />}<span><strong>Failure budget</strong><small>{stats?.failed_jobs ?? 0} workloads need attention</small></span></div></div></article>
      </section>
    </div>
  );
}

function Dashboard() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const stats = useAppSelector((state) => state.dashboard.stats);
  const [view, setView] = useState<View>("overview");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);

  useEffect(() => {
    dispatch(loadProfile());
    const refresh = () => {
      dispatch(fetchStats());
      dispatch(fetchAnalytics());
      dispatch(fetchJobs());
    };
    refresh();
    const timer = window.setInterval(refresh, 5000);
    const socket = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/events`);
    socket.onmessage = (message) => {
      const event = JSON.parse(message.data);
      toast.success(String(event.event ?? "queue event").replace(/_/g, " "));
      refresh();
    };
    return () => { window.clearInterval(timer); socket.close(); };
  }, [dispatch]);

  return (
    <div className="app-shell">
      <aside className={`command-rail ${railOpen ? "rail-open" : ""}`}>
        <div className="rail-brand"><div className="brand-mark"><Workflow size={21} /></div><div><strong>QueueOS</strong><span>control plane</span></div><button className="rail-close" onClick={() => setRailOpen(false)}><X size={18} /></button></div>
        <nav>{NAV_ITEMS.map(({ id, label, icon: Icon }) => <button key={id} className={view === id ? "active" : ""} onClick={() => { setView(id); setRailOpen(false); }}><Icon size={18} /><span>{label}</span>{view === id && <i />}</button>)}</nav>
        <div className="rail-system"><span className="rail-label">System fabric</span><div><i className="live-dot" /><span><strong>Broker connected</strong><small>{stats?.redis_status ?? "checking"}</small></span></div><div><Cpu size={15} /><span><strong>{stats?.worker_count ?? 0} workers</strong><small>heartbeat stream</small></span></div></div>
        <div className="rail-user"><div className="avatar">{user?.full_name?.slice(0, 1) ?? "A"}</div><div><strong>{user?.full_name ?? "Platform Admin"}</strong><span>{user?.role ?? "Admin"}</span></div><button title="Sign out" onClick={() => dispatch(logout())}><LogOut size={17} /></button></div>
      </aside>
      <main className="workspace">
        <header className="topbar"><button className="menu-button" onClick={() => setRailOpen(true)}><Menu size={20} /></button><div className="breadcrumb"><span>QueueOS</span><ChevronRight size={14} /><strong>{NAV_ITEMS.find((item) => item.id === view)?.label}</strong></div><div className="topbar-actions"><div className="sync-indicator"><span className="live-dot" /> Synced now</div><button className="ghost-icon" title="Notifications"><Bell size={18} /><i /></button><button className="operator-chip"><span>{user?.full_name ?? "Operator"}</span><div className="avatar">{user?.full_name?.slice(0, 1) ?? "A"}</div></button></div></header>
        <div className="workspace-content">
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              {view === "overview" && <Overview onCreate={() => setDialogOpen(true)} onViewJobs={() => setView("jobs")} />}
              {view === "jobs" && <JobsView onCreate={() => setDialogOpen(true)} />}
              {view === "health" && <HealthView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <CreateJobDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </div>
  );
}

export function App() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  useEffect(() => { if (localStorage.getItem("accessToken")) dispatch(loadProfile()); }, [dispatch]);
  return user ? <Dashboard /> : <LoginGate />;
}
