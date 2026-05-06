import { useState, useEffect } from "react";

const CLAUDE_MODEL = "claude-sonnet-4-20250514";

async function callClaude(systemPrompt, userMessage) {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: "user", content: userMessage }],
      }),
    });
    const data = await res.json();
    const text = data.content?.find((b) => b.type === "text")?.text || "{}";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

const uid = () => Math.random().toString(36).slice(2, 10);
const todayStr = () => new Date().toISOString().slice(0, 10);
const isOverdue = (due, status) => status !== "done" && due < todayStr();

const SEED_USERS = [
  { id: "u1", name: "Alex Rivera", email: "alex@demo.com", password: "demo123", role: "admin", avatar: "AR" },
  { id: "u2", name: "Sam Chen", email: "sam@demo.com", password: "demo123", role: "member", avatar: "SC" },
  { id: "u3", name: "Jordan Kim", email: "jordan@demo.com", password: "demo123", role: "member", avatar: "JK" },
];
const SEED_PROJECTS = [
  { id: "p1", name: "Website Redesign", description: "Revamp the company website with modern UX", color: "#6366f1", memberIds: ["u1","u2","u3"], createdBy: "u1", createdAt: "2025-04-01" },
  { id: "p2", name: "Mobile App v2", description: "Build iOS and Android apps from scratch", color: "#ec4899", memberIds: ["u1","u3"], createdBy: "u1", createdAt: "2025-04-10" },
  { id: "p3", name: "API Integration", description: "Connect third-party payment and analytics", color: "#14b8a6", memberIds: ["u1","u2"], createdBy: "u1", createdAt: "2025-04-20" },
];
const SEED_TASKS = [
  { id: "t1", projectId: "p1", title: "Design system audit", description: "Review current design tokens", status: "done", priority: "high", assigneeId: "u2", dueDate: "2025-04-15", createdBy: "u1", createdAt: "2025-04-01" },
  { id: "t2", projectId: "p1", title: "New homepage layout", description: "Create wireframes and prototypes", status: "in-progress", priority: "high", assigneeId: "u3", dueDate: "2025-05-10", createdBy: "u1", createdAt: "2025-04-02" },
  { id: "t3", projectId: "p1", title: "Component library setup", description: "Initialize Storybook", status: "todo", priority: "medium", assigneeId: "u2", dueDate: "2025-05-20", createdBy: "u1", createdAt: "2025-04-03" },
  { id: "t4", projectId: "p2", title: "Auth flow screens", description: "Design login/signup screens", status: "in-progress", priority: "high", assigneeId: "u3", dueDate: "2025-04-30", createdBy: "u1", createdAt: "2025-04-10" },
  { id: "t5", projectId: "p2", title: "Push notifications", description: "Integrate FCM for Android, APNs for iOS", status: "todo", priority: "medium", assigneeId: "u1", dueDate: "2025-06-01", createdBy: "u1", createdAt: "2025-04-11" },
  { id: "t6", projectId: "p3", title: "Stripe webhooks", description: "Implement payment lifecycle events", status: "done", priority: "critical", assigneeId: "u2", dueDate: "2025-04-25", createdBy: "u1", createdAt: "2025-04-20" },
  { id: "t7", projectId: "p3", title: "Analytics dashboard", description: "Connect Mixpanel events to backend", status: "todo", priority: "low", assigneeId: "u1", dueDate: "2025-04-28", createdBy: "u1", createdAt: "2025-04-21" },
  { id: "t8", projectId: "p1", title: "SEO metadata", description: "Add og tags and structured data", status: "todo", priority: "low", assigneeId: "u2", dueDate: "2025-04-20", createdBy: "u1", createdAt: "2025-04-05" },
];

const STATUS = { todo: { label: "To Do", color: "#94a3b8", bg: "#f1f5f9" }, "in-progress": { label: "In Progress", color: "#6366f1", bg: "#eef2ff" }, done: { label: "Done", color: "#22c55e", bg: "#f0fdf4" } };
const PRIORITY = { low: "#64748b", medium: "#f59e0b", high: "#ef4444", critical: "#7c3aed" };
const AVATAR_COLORS = ["#4f46e5","#ec4899","#14b8a6","#f59e0b","#22c55e","#ef4444"];
const ac = (id) => AVATAR_COLORS[Math.abs((id?.charCodeAt(0) || 0) % AVATAR_COLORS.length)];

const S = {
  app: { fontFamily:"'DM Sans',system-ui,sans-serif", minHeight:"100vh", background:"#f8fafc", color:"#0f172a", display:"flex", flexDirection:"column" },
  topbar: { background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"0 24px", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 },
  logo: { fontWeight:800, fontSize:18, letterSpacing:"-0.5px", color:"#4f46e5", display:"flex", alignItems:"center", gap:8 },
  body: { display:"flex", flex:1, minHeight:"calc(100vh - 56px)" },
  sidebar: { width:240, background:"#fff", borderRight:"1px solid #e2e8f0", padding:"16px 10px", flexShrink:0, overflowY:"auto" },
  main: { flex:1, padding:28, overflowY:"auto" },
  sideLabel: { fontSize:11, fontWeight:700, letterSpacing:"0.08em", color:"#94a3b8", textTransform:"uppercase", padding:"6px 10px", marginTop:12 },
  sideBtn: (a) => ({ display:"flex", alignItems:"center", gap:10, padding:"7px 10px", borderRadius:8, cursor:"pointer", background:a?"#eef2ff":"transparent", color:a?"#4f46e5":"#475569", fontSize:14, fontWeight:a?600:400, marginBottom:2, border:"none", width:"100%", textAlign:"left" }),
  card: { background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", padding:"20px 24px", marginBottom:16 },
  h1: { fontSize:22, fontWeight:800, marginBottom:4, letterSpacing:"-0.5px" },
  h2: { fontSize:15, fontWeight:700, marginBottom:12 },
  badge: (c,bg) => ({ display:"inline-flex", alignItems:"center", padding:"2px 8px", borderRadius:20, fontSize:12, fontWeight:600, color:c, background:bg }),
  btn: (v="primary") => ({ padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer", fontWeight:600, fontSize:14, ...(v==="primary"?{background:"#4f46e5",color:"#fff"}:v==="secondary"?{background:"#f1f5f9",color:"#475569"}:v==="danger"?{background:"#fef2f2",color:"#dc2626"}:{background:"transparent",color:"#64748b",padding:"6px 10px"}) }),
  input: { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #e2e8f0", fontSize:14, outline:"none", background:"#fff", boxSizing:"border-box", color:"#0f172a", marginBottom:12, display:"block" },
  select: { width:"100%", padding:"9px 12px", borderRadius:8, border:"1px solid #e2e8f0", fontSize:14, outline:"none", background:"#fff", boxSizing:"border-box", color:"#0f172a", marginBottom:12, display:"block" },
  label: { display:"block", fontSize:13, fontWeight:600, color:"#475569", marginBottom:4 },
  row: { display:"flex", alignItems:"center", gap:12 },
  avatar: (c="#4f46e5") => ({ width:32, height:32, borderRadius:"50%", background:c+"22", color:c, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, flexShrink:0 }),
  tag: (c) => ({ padding:"2px 8px", borderRadius:4, fontSize:11, fontWeight:700, background:c+"18", color:c }),
  dot: (c) => ({ width:8, height:8, borderRadius:"50%", background:c, flexShrink:0 }),
  modal: { position:"fixed", inset:0, background:"rgba(15,23,42,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:20 },
  modalBox: { background:"#fff", borderRadius:16, padding:28, width:"100%", maxWidth:500, maxHeight:"90vh", overflowY:"auto" },
  stat: { background:"#fff", borderRadius:12, border:"1px solid #e2e8f0", padding:"16px 20px", flex:1, minWidth:120 },
  divider: { border:"none", borderTop:"1px solid #e2e8f0", margin:"14px 0" },
};

// ── Auth ──────────────────────────────────────────────────────────────────
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"member" });
  const [err, setErr] = useState("");
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("tf_users")||"null")||SEED_USERS);
  const set = (k) => (e) => setForm(f=>({...f,[k]:e.target.value}));

  function login() {
    const u = users.find(u=>u.email===form.email&&u.password===form.password);
    if (!u) return setErr("Invalid email or password.");
    onLogin(u);
  }
  function signup() {
    if (!form.name||!form.email||!form.password) return setErr("All fields required.");
    if (users.find(u=>u.email===form.email)) return setErr("Email already registered.");
    const u = { id:uid(), name:form.name, email:form.email, password:form.password, role:form.role, avatar:form.name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase() };
    const next = [...users,u];
    localStorage.setItem("tf_users",JSON.stringify(next));
    setUsers(next);
    onLogin(u);
  }

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#eef2ff 0%,#faf5ff 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{width:"100%",maxWidth:400}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{width:56,height:56,borderRadius:14,background:"#4f46e5",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px",fontSize:26}}>🗂️</div>
          <div style={{fontWeight:800,fontSize:26,letterSpacing:"-1px"}}>TaskFlow</div>
          <div style={{color:"#64748b",fontSize:14,marginTop:4}}>Project management, simplified</div>
        </div>
        <div style={{background:"#fff",borderRadius:16,border:"1px solid #e2e8f0",padding:28}}>
          <div style={{display:"flex",background:"#f1f5f9",borderRadius:8,padding:3,marginBottom:20}}>
            {["login","signup"].map(m=>(
              <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{flex:1,padding:"7px 0",borderRadius:6,border:"none",cursor:"pointer",fontWeight:600,fontSize:14,background:mode===m?"#fff":"transparent",color:mode===m?"#4f46e5":"#64748b"}}>
                {m==="login"?"Log In":"Sign Up"}
              </button>
            ))}
          </div>
          {mode==="signup"&&<><label style={S.label}>Full Name</label><input style={S.input} placeholder="Alex Rivera" value={form.name} onChange={set("name")}/></>}
          <label style={S.label}>Email</label>
          <input style={S.input} placeholder="alex@demo.com" value={form.email} onChange={set("email")} type="email"/>
          <label style={S.label}>Password</label>
          <input style={S.input} placeholder="••••••••" value={form.password} onChange={set("password")} type="password"/>
          {mode==="signup"&&<><label style={S.label}>Role</label><select style={S.select} value={form.role} onChange={set("role")}><option value="member">Member</option><option value="admin">Admin</option></select></>}
          {err&&<div style={{color:"#dc2626",fontSize:13,marginBottom:12,background:"#fef2f2",padding:"8px 12px",borderRadius:6}}>{err}</div>}
          <button style={{...S.btn("primary"),width:"100%",padding:"10px 0",marginTop:4}} onClick={mode==="login"?login:signup}>
            {mode==="login"?"Log In":"Create Account"}
          </button>
          {mode==="login"&&<div style={{marginTop:14,padding:12,background:"#f8fafc",borderRadius:8,fontSize:12,color:"#64748b",lineHeight:1.9}}>
            <strong>Demo:</strong><br/>Admin: alex@demo.com / demo123<br/>Member: sam@demo.com / demo123
          </div>}
        </div>
      </div>
    </div>
  );
}

// ── Task Modal ────────────────────────────────────────────────────────────
function TaskModal({ task, projects, users, currentUser, onSave, onClose, defaultProjectId }) {
  const isAdmin = currentUser.role==="admin";
  const [form, setForm] = useState(task?{...task}:{ title:"",description:"",status:"todo",priority:"medium",assigneeId:currentUser.id,dueDate:todayStr(),projectId:defaultProjectId||projects[0]?.id||"" });
  const [aiLoading, setAiLoading] = useState(false);
  const set = (k)=>(e)=>setForm(f=>({...f,[k]:e.target.value}));

  async function aiSuggest() {
    if (!form.title) return;
    setAiLoading(true);
    const proj = projects.find(p=>p.id===form.projectId);
    const r = await callClaude("Return ONLY JSON: {description:string,priority:'low'|'medium'|'high'|'critical'}. No markdown.",`Task: "${form.title}" in project "${proj?.name}". Suggest description and priority.`);
    if (r) setForm(f=>({...f,description:r.description||f.description,priority:r.priority||f.priority}));
    setAiLoading(false);
  }

  function save() {
    if (!form.title||!form.projectId) return;
    onSave({...form,id:task?.id||uid(),createdBy:task?.createdBy||currentUser.id,createdAt:task?.createdAt||todayStr()});
    onClose();
  }

  const myProjects = isAdmin?projects:projects.filter(p=>p.memberIds.includes(currentUser.id));
  const proj = projects.find(p=>p.id===form.projectId);
  const members = proj?users.filter(u=>proj.memberIds.includes(u.id)):users;

  return (
    <div style={S.modal} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={S.modalBox}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:18}}>{task?"Edit Task":"New Task"}</div>
          <button style={S.btn("ghost")} onClick={onClose}>✕</button>
        </div>
        <label style={S.label}>Title *</label>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <input style={{...S.input,marginBottom:0,flex:1}} placeholder="Task title..." value={form.title} onChange={set("title")}/>
          <button style={{...S.btn("secondary"),whiteSpace:"nowrap",padding:"9px 12px"}} onClick={aiSuggest} disabled={aiLoading}>{aiLoading?"⏳":"✨ AI"}</button>
        </div>
        <label style={S.label}>Description</label>
        <textarea style={{...S.input,minHeight:72,resize:"vertical",fontFamily:"inherit"}} placeholder="What needs to be done?" value={form.description} onChange={set("description")}/>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label style={S.label}>Project *</label><select style={S.select} value={form.projectId} onChange={set("projectId")} disabled={!!task&&!isAdmin}>{myProjects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div><label style={S.label}>Assignee</label><select style={S.select} value={form.assigneeId} onChange={set("assigneeId")} disabled={!isAdmin}>{members.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
          <div><label style={S.label}>Status</label><select style={S.select} value={form.status} onChange={set("status")}>{Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></div>
          <div><label style={S.label}>Priority</label><select style={S.select} value={form.priority} onChange={set("priority")}>{Object.keys(PRIORITY).map(k=><option key={k} value={k}>{k.charAt(0).toUpperCase()+k.slice(1)}</option>)}</select></div>
          <div><label style={S.label}>Due Date</label><input style={S.input} type="date" value={form.dueDate} onChange={set("dueDate")}/></div>
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:8}}>
          <button style={S.btn("secondary")} onClick={onClose}>Cancel</button>
          <button style={S.btn("primary")} onClick={save}>Save Task</button>
        </div>
      </div>
    </div>
  );
}

// ── Project Modal ─────────────────────────────────────────────────────────
function ProjectModal({ project, users, currentUser, onSave, onClose }) {
  const COLORS = ["#4f46e5","#ec4899","#14b8a6","#f59e0b","#22c55e","#ef4444","#f97316","#8b5cf6"];
  const [form, setForm] = useState(project?{...project}:{name:"",description:"",color:COLORS[0],memberIds:[currentUser.id]});
  const [aiLoading, setAiLoading] = useState(false);
  const set = (k)=>(e)=>setForm(f=>({...f,[k]:e.target.value}));

  function toggleMember(id) { setForm(f=>({...f,memberIds:f.memberIds.includes(id)?f.memberIds.filter(m=>m!==id):[...f.memberIds,id]})); }

  async function aiDesc() {
    if (!form.name) return;
    setAiLoading(true);
    const r = await callClaude("Return ONLY JSON: {description:string}. Max 1 sentence.",`Project: "${form.name}"`);
    if (r?.description) setForm(f=>({...f,description:r.description}));
    setAiLoading(false);
  }

  function save() {
    if (!form.name) return;
    onSave({...form,id:project?.id||uid(),createdBy:project?.createdBy||currentUser.id,createdAt:project?.createdAt||todayStr()});
    onClose();
  }

  return (
    <div style={S.modal} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={S.modalBox}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div style={{fontWeight:700,fontSize:18}}>{project?"Edit Project":"New Project"}</div>
          <button style={S.btn("ghost")} onClick={onClose}>✕</button>
        </div>
        <label style={S.label}>Project Name *</label>
        <input style={S.input} placeholder="e.g. Website Redesign" value={form.name} onChange={set("name")}/>
        <label style={S.label}>Description</label>
        <div style={{display:"flex",gap:8,marginBottom:12}}>
          <textarea style={{...S.input,marginBottom:0,flex:1,minHeight:68,resize:"vertical",fontFamily:"inherit"}} placeholder="Project goals..." value={form.description} onChange={set("description")}/>
          <button style={{...S.btn("secondary"),padding:"9px 12px",alignSelf:"flex-start"}} onClick={aiDesc} disabled={aiLoading}>{aiLoading?"⏳":"✨"}</button>
        </div>
        <label style={S.label}>Color</label>
        <div style={{display:"flex",gap:8,marginBottom:16}}>
          {COLORS.map(c=><div key={c} onClick={()=>setForm(f=>({...f,color:c}))} style={{width:24,height:24,borderRadius:"50%",background:c,cursor:"pointer",outline:form.color===c?`3px solid ${c}`:"none",outlineOffset:2}}/>)}
        </div>
        <label style={S.label}>Team Members</label>
        <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:200,overflowY:"auto",marginBottom:16}}>
          {users.map(u=>(
            <label key={u.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",borderRadius:8,cursor:"pointer",background:form.memberIds.includes(u.id)?"#eef2ff":"#f8fafc",border:"1px solid #e2e8f0"}}>
              <input type="checkbox" checked={form.memberIds.includes(u.id)} onChange={()=>toggleMember(u.id)} disabled={u.id===currentUser.id}/>
              <div style={S.avatar(ac(u.id))}>{u.avatar}</div>
              <div><div style={{fontSize:14,fontWeight:500}}>{u.name}</div><div style={{fontSize:12,color:"#94a3b8"}}>{u.role}</div></div>
            </label>
          ))}
        </div>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button style={S.btn("secondary")} onClick={onClose}>Cancel</button>
          <button style={S.btn("primary")} onClick={save}>Save Project</button>
        </div>
      </div>
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────
function ProgressBar({ pct, color }) {
  return (
    <div style={{height:6,borderRadius:3,background:"#e2e8f0",overflow:"hidden",marginTop:8}}>
      <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:3,transition:"width 0.4s ease"}}/>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────
function Dashboard({ tasks, projects, users, currentUser, onNewTask }) {
  const isAdmin = currentUser.role==="admin";
  const myProjIds = projects.filter(p=>p.memberIds.includes(currentUser.id)).map(p=>p.id);
  const visible = isAdmin?tasks:tasks.filter(t=>myProjIds.includes(t.projectId));
  const stats = { total:visible.length, todo:visible.filter(t=>t.status==="todo").length, ip:visible.filter(t=>t.status==="in-progress").length, done:visible.filter(t=>t.status==="done").length, overdue:visible.filter(t=>isOverdue(t.dueDate,t.status)).length };
  const recent = [...visible].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,7);
  const overdues = visible.filter(t=>isOverdue(t.dueDate,t.status)).slice(0,5);
  const visibleProjects = isAdmin?projects:projects.filter(p=>p.memberIds.includes(currentUser.id));

  return (
    <div>
      <div style={{marginBottom:24}}>
        <div style={S.h1}>Good morning, {currentUser.name.split(" ")[0]} 👋</div>
        <div style={{color:"#64748b",fontSize:14}}>Here's your project overview for today.</div>
      </div>
      <div style={{display:"flex",gap:12,marginBottom:24,flexWrap:"wrap"}}>
        {[{l:"Total Tasks",v:stats.total,e:"📋",c:"#4f46e5"},{l:"In Progress",v:stats.ip,e:"🔄",c:"#6366f1"},{l:"Completed",v:stats.done,e:"✅",c:"#22c55e"},{l:"Overdue",v:stats.overdue,e:"⚠️",c:"#ef4444"}].map(s=>(
          <div key={s.l} style={S.stat}>
            <div style={{fontSize:22,marginBottom:6}}>{s.e}</div>
            <div style={{fontSize:28,fontWeight:800,color:s.c,letterSpacing:"-1px"}}>{s.v}</div>
            <div style={{fontSize:12,color:"#64748b",marginTop:2}}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
        <div style={S.card}>
          <div style={S.h2}>Project Progress</div>
          {visibleProjects.map(p=>{
            const pt=tasks.filter(t=>t.projectId===p.id);
            const pct=pt.length?Math.round(pt.filter(t=>t.status==="done").length/pt.length*100):0;
            return (
              <div key={p.id} style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}><div style={S.dot(p.color)}/><span style={{fontSize:13,fontWeight:500}}>{p.name}</span></div>
                  <span style={{fontSize:12,color:"#94a3b8"}}>{pct}%</span>
                </div>
                <ProgressBar pct={pct} color={p.color}/>
              </div>
            );
          })}
          {visibleProjects.length===0&&<div style={{color:"#94a3b8",fontSize:14}}>No projects yet.</div>}
        </div>
        {stats.overdue>0?(
          <div style={{...S.card,borderColor:"#fecaca"}}>
            <div style={{...S.h2,color:"#dc2626"}}>⚠️ Overdue Tasks</div>
            {overdues.map(t=>{
              const a=users.find(u=>u.id===t.assigneeId);
              return (
                <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #fef2f2"}}>
                  <div style={{...S.avatar(ac(a?.id)),width:26,height:26,fontSize:10}}>{a?.avatar}</div>
                  <div style={{flex:1}}><div style={{fontSize:13,fontWeight:500}}>{t.title}</div><div style={{fontSize:11,color:"#ef4444"}}>Due {t.dueDate}</div></div>
                  <span style={S.tag(PRIORITY[t.priority])}>{t.priority}</span>
                </div>
              );
            })}
          </div>
        ):(
          <div style={{...S.card,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:8}}>
            <div style={{fontSize:40}}>🎉</div>
            <div style={{fontWeight:700,color:"#22c55e"}}>No overdue tasks!</div>
            <div style={{fontSize:13,color:"#64748b"}}>Everything is on track</div>
          </div>
        )}
      </div>
      <div style={S.card}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <div style={S.h2}>Recent Tasks</div>
          <button style={S.btn("primary")} onClick={onNewTask}>+ New Task</button>
        </div>
        {recent.map(t=>{
          const proj=projects.find(p=>p.id===t.projectId);
          const a=users.find(u=>u.id===t.assigneeId);
          const od=isOverdue(t.dueDate,t.status);
          const sm=STATUS[t.status];
          return (
            <div key={t.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:"1px solid #f1f5f9"}}>
              <div style={S.dot(proj?.color)}/>
              <div style={{flex:1}}><div style={{fontSize:14,fontWeight:500}}>{t.title}</div><div style={{fontSize:12,color:"#94a3b8"}}>{proj?.name}</div></div>
              <span style={S.badge(sm.color,sm.bg)}>{sm.label}</span>
              <span style={S.tag(PRIORITY[t.priority])}>{t.priority}</span>
              <div style={{...S.avatar(ac(a?.id)),width:26,height:26,fontSize:10}}>{a?.avatar}</div>
              <div style={{fontSize:12,color:od?"#ef4444":"#94a3b8",minWidth:72,textAlign:"right"}}>{t.dueDate}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Tasks View ────────────────────────────────────────────────────────────
function TasksView({ tasks, projects, users, currentUser, onNewTask, onEdit, onDelete }) {
  const isAdmin = currentUser.role==="admin";
  const [f, setF] = useState({status:"",priority:"",projectId:"",search:""});
  const myProjIds = projects.filter(p=>p.memberIds.includes(currentUser.id)).map(p=>p.id);
  let vis = isAdmin?tasks:tasks.filter(t=>myProjIds.includes(t.projectId));
  if (f.status) vis=vis.filter(t=>t.status===f.status);
  if (f.priority) vis=vis.filter(t=>t.priority===f.priority);
  if (f.projectId) vis=vis.filter(t=>t.projectId===f.projectId);
  if (f.search) vis=vis.filter(t=>t.title.toLowerCase().includes(f.search.toLowerCase()));
  const sf = (k)=>(e)=>setF(x=>({...x,[k]:e.target.value}));
  const myProjects = isAdmin?projects:projects.filter(p=>p.memberIds.includes(currentUser.id));

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div><div style={S.h1}>Tasks</div><div style={{color:"#64748b",fontSize:14}}>{vis.length} tasks</div></div>
        <button style={S.btn("primary")} onClick={onNewTask}>+ New Task</button>
      </div>
      <div style={{display:"flex",gap:10,marginBottom:20,flexWrap:"wrap"}}>
        <input style={{...S.input,marginBottom:0,maxWidth:220}} placeholder="🔍 Search..." value={f.search} onChange={sf("search")}/>
        <select style={{...S.select,marginBottom:0,maxWidth:150}} value={f.status} onChange={sf("status")}><option value="">All Status</option>{Object.entries(STATUS).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select>
        <select style={{...S.select,marginBottom:0,maxWidth:150}} value={f.priority} onChange={sf("priority")}><option value="">All Priority</option>{Object.keys(PRIORITY).map(k=><option key={k} value={k}>{k.charAt(0).toUpperCase()+k.slice(1)}</option>)}</select>
        <select style={{...S.select,marginBottom:0,maxWidth:200}} value={f.projectId} onChange={sf("projectId")}><option value="">All Projects</option>{myProjects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
        {Object.entries(STATUS).map(([status,meta])=>{
          const col=vis.filter(t=>t.status===status);
          return (
            <div key={status} style={{background:"#f8fafc",borderRadius:12,padding:14}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                <div style={{width:10,height:10,borderRadius:"50%",background:meta.color}}/>
                <span style={{fontWeight:700,fontSize:13}}>{meta.label}</span>
                <span style={{fontSize:12,color:"#94a3b8",marginLeft:"auto"}}>{col.length}</span>
              </div>
              {col.map(t=>{
                const proj=projects.find(p=>p.id===t.projectId);
                const a=users.find(u=>u.id===t.assigneeId);
                const od=isOverdue(t.dueDate,t.status);
                const canEdit=isAdmin||t.assigneeId===currentUser.id||t.createdBy===currentUser.id;
                return (
                  <div key={t.id} style={{background:"#fff",borderRadius:10,border:`1px solid ${od?"#fecaca":"#e2e8f0"}`,padding:12,marginBottom:10}}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:6}}>
                      <div style={{fontSize:13,fontWeight:600,lineHeight:1.4,flex:1}}>{t.title}</div>
                      {canEdit&&<div style={{display:"flex",gap:2,marginLeft:4}}>
                        <button style={{...S.btn("ghost"),padding:"2px 6px",fontSize:12}} onClick={()=>onEdit(t)}>✏️</button>
                        {isAdmin&&<button style={{...S.btn("ghost"),padding:"2px 6px",fontSize:12}} onClick={()=>onDelete(t.id)}>🗑️</button>}
                      </div>}
                    </div>
                    {t.description&&<div style={{fontSize:12,color:"#64748b",marginBottom:8,lineHeight:1.5}}>{t.description.slice(0,80)}{t.description.length>80?"…":""}</div>}
                    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
                      <div style={{...S.dot(proj?.color),width:6,height:6}}/><span style={{fontSize:11,color:"#94a3b8"}}>{proj?.name}</span>
                      <span style={S.tag(PRIORITY[t.priority])}>{t.priority}</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginTop:8}}>
                      <div style={{...S.avatar(ac(a?.id)),width:24,height:24,fontSize:10}}>{a?.avatar}</div>
                      <span style={{fontSize:11,color:od?"#ef4444":"#94a3b8"}}>{od?"⚠️ ":""}{t.dueDate}</span>
                    </div>
                  </div>
                );
              })}
              {col.length===0&&<div style={{textAlign:"center",fontSize:13,color:"#cbd5e1",padding:"20px 0"}}>No tasks</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Projects View ─────────────────────────────────────────────────────────
function ProjectsView({ projects, tasks, users, currentUser, onNewProject, onEdit, onDelete, onSelect }) {
  const isAdmin=currentUser.role==="admin";
  const mine=isAdmin?projects:projects.filter(p=>p.memberIds.includes(currentUser.id));
  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24}}>
        <div><div style={S.h1}>Projects</div><div style={{color:"#64748b",fontSize:14}}>{mine.length} project{mine.length!==1?"s":""}</div></div>
        {isAdmin&&<button style={S.btn("primary")} onClick={onNewProject}>+ New Project</button>}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {mine.map(p=>{
          const pt=tasks.filter(t=>t.projectId===p.id);
          const pct=pt.length?Math.round(pt.filter(t=>t.status==="done").length/pt.length*100):0;
          const members=users.filter(u=>p.memberIds.includes(u.id));
          return (
            <div key={p.id} style={{...S.card,cursor:"pointer",transition:"box-shadow 0.15s"}} onClick={()=>onSelect(p.id)} onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.08)"} onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{width:40,height:40,borderRadius:10,background:p.color+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,marginBottom:12}}>🗂️</div>
                {isAdmin&&<div style={{display:"flex",gap:4}} onClick={e=>e.stopPropagation()}>
                  <button style={{...S.btn("ghost"),padding:"4px 8px"}} onClick={e=>{e.stopPropagation();onEdit(p);}}>✏️</button>
                  <button style={{...S.btn("ghost"),padding:"4px 8px"}} onClick={e=>{e.stopPropagation();onDelete(p.id);}}>🗑️</button>
                </div>}
              </div>
              <div style={{fontWeight:700,fontSize:15,marginBottom:4}}>{p.name}</div>
              <div style={{fontSize:13,color:"#64748b",marginBottom:12,lineHeight:1.5}}>{p.description||"No description"}</div>
              <ProgressBar pct={pct} color={p.color}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:12}}>
                <div style={{display:"flex"}}>
                  {members.slice(0,4).map((u,i)=>(
                    <div key={u.id} style={{...S.avatar(ac(u.id)),width:26,height:26,fontSize:10,marginLeft:i>0?-8:0,border:"2px solid #fff"}}>{u.avatar}</div>
                  ))}
                  {members.length>4&&<div style={{...S.avatar("#94a3b8"),width:26,height:26,fontSize:10,marginLeft:-8,border:"2px solid #fff"}}>+{members.length-4}</div>}
                </div>
                <div style={{fontSize:12,color:"#94a3b8"}}>{pt.filter(t=>t.status==="done").length}/{pt.length} done</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Project Detail ────────────────────────────────────────────────────────
function ProjectDetail({ project, tasks, users, currentUser, onBack, onNewTask, onEditTask, onDeleteTask }) {
  const isAdmin=currentUser.role==="admin";
  const pt=tasks.filter(t=>t.projectId===project.id);
  const members=users.filter(u=>project.memberIds.includes(u.id));
  const [insight, setInsight]=useState("");
  const [loading, setLoading]=useState(false);
  const done=pt.filter(t=>t.status==="done").length;
  const pct=pt.length?Math.round(done/pt.length*100):0;

  async function getInsight() {
    setLoading(true); setInsight("");
    const r=await callClaude("Return ONLY JSON: {insight:string}. 2-3 actionable sentences.",`Project: "${project.name}". Tasks: ${JSON.stringify(pt.map(t=>({title:t.title,status:t.status,priority:t.priority,dueDate:t.dueDate})))}`);
    if (r?.insight) setInsight(r.insight);
    setLoading(false);
  }

  return (
    <div>
      <button style={{...S.btn("ghost"),marginBottom:16}} onClick={onBack}>← Back to Projects</button>
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:48,height:48,borderRadius:12,background:project.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🗂️</div>
          <div>
            <div style={{fontWeight:800,fontSize:22,letterSpacing:"-0.5px"}}>{project.name}</div>
            <div style={{fontSize:14,color:"#64748b"}}>{project.description}</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button style={S.btn("secondary")} onClick={getInsight} disabled={loading}>{loading?"⏳ Analyzing…":"✨ AI Insight"}</button>
          <button style={S.btn("primary")} onClick={onNewTask}>+ Add Task</button>
        </div>
      </div>
      {insight&&<div style={{background:"#eef2ff",borderRadius:10,padding:"12px 16px",marginBottom:20,border:"1px solid #c7d2fe",fontSize:14,color:"#3730a3",lineHeight:1.6}}><strong>✨ AI Insight:</strong> {insight}</div>}
      <div style={{display:"flex",gap:12,marginBottom:20}}>
        <div style={{...S.stat,display:"flex",alignItems:"center",gap:12}}>
          <div><div style={{fontSize:24,fontWeight:800,color:"#4f46e5"}}>{pct}%</div><div style={{fontSize:12,color:"#64748b"}}>Complete</div></div>
          <div style={{flex:1}}><ProgressBar pct={pct} color={project.color}/></div>
        </div>
        {[{l:"Total",v:pt.length},{l:"In Progress",v:pt.filter(t=>t.status==="in-progress").length},{l:"Overdue",v:pt.filter(t=>isOverdue(t.dueDate,t.status)).length}].map(s=>(
          <div key={s.l} style={S.stat}><div style={{fontSize:22,fontWeight:800,color:s.l==="Overdue"&&s.v>0?"#ef4444":"#0f172a"}}>{s.v}</div><div style={{fontSize:12,color:"#64748b"}}>{s.l}</div></div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:20}}>
        <div style={S.card}>
          <div style={S.h2}>Tasks ({pt.length})</div>
          {pt.map(t=>{
            const a=users.find(u=>u.id===t.assigneeId);
            const od=isOverdue(t.dueDate,t.status);
            const sm=STATUS[t.status];
            const canEdit=isAdmin||t.assigneeId===currentUser.id||t.createdBy===currentUser.id;
            return (
              <div key={t.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:"1px solid #f1f5f9"}}>
                <div style={{flex:1}}><div style={{fontSize:14,fontWeight:500}}>{t.title}</div><div style={{fontSize:12,color:od?"#ef4444":"#94a3b8"}}>{od?"⚠️ ":""}Due {t.dueDate}</div></div>
                <span style={S.badge(sm.color,sm.bg)}>{sm.label}</span>
                <span style={S.tag(PRIORITY[t.priority])}>{t.priority}</span>
                <div style={{...S.avatar(ac(a?.id)),width:26,height:26,fontSize:10}}>{a?.avatar}</div>
                {canEdit&&<button style={{...S.btn("ghost"),padding:"4px 8px"}} onClick={()=>onEditTask(t)}>✏️</button>}
                {isAdmin&&<button style={{...S.btn("ghost"),padding:"4px 8px"}} onClick={()=>onDeleteTask(t.id)}>🗑️</button>}
              </div>
            );
          })}
          {pt.length===0&&<div style={{color:"#94a3b8",fontSize:14,textAlign:"center",padding:"24px 0"}}>No tasks yet.</div>}
        </div>
        <div style={S.card}>
          <div style={S.h2}>Team ({members.length})</div>
          {members.map(u=>(
            <div key={u.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
              <div style={S.avatar(ac(u.id))}>{u.avatar}</div>
              <div><div style={{fontSize:13,fontWeight:500}}>{u.name}</div><div style={{fontSize:11,color:"#94a3b8"}}>{u.role} · {pt.filter(t=>t.assigneeId===u.id).length} tasks</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Team View ─────────────────────────────────────────────────────────────
function TeamView({ users, tasks, projects }) {
  return (
    <div>
      <div style={{marginBottom:24}}><div style={S.h1}>Team</div><div style={{color:"#64748b",fontSize:14}}>{users.length} members</div></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:16}}>
        {users.map(u=>{
          const mt=tasks.filter(t=>t.assigneeId===u.id);
          const done=mt.filter(t=>t.status==="done").length;
          const od=mt.filter(t=>isOverdue(t.dueDate,t.status)).length;
          const mp=projects.filter(p=>p.memberIds.includes(u.id));
          return (
            <div key={u.id} style={S.card}>
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
                <div style={{...S.avatar(ac(u.id)),width:44,height:44,fontSize:15}}>{u.avatar}</div>
                <div style={{flex:1}}><div style={{fontWeight:700,fontSize:15}}>{u.name}</div><div style={{fontSize:12,color:"#94a3b8"}}>{u.email}</div></div>
                <span style={S.badge(u.role==="admin"?"#4f46e5":"#64748b",u.role==="admin"?"#eef2ff":"#f1f5f9")}>{u.role}</span>
              </div>
              <hr style={S.divider}/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,textAlign:"center"}}>
                {[{v:mt.length,l:"Tasks"},{v:done,l:"Done"},{v:od,l:"Overdue"}].map(s=>(
                  <div key={s.l}><div style={{fontWeight:800,fontSize:20,color:s.l==="Overdue"&&s.v>0?"#ef4444":"#0f172a"}}>{s.v}</div><div style={{fontSize:11,color:"#94a3b8"}}>{s.l}</div></div>
                ))}
              </div>
              {mp.length>0&&<div style={{marginTop:12,display:"flex",flexWrap:"wrap",gap:4}}>{mp.map(p=><span key={p.id} style={{...S.tag(p.color),display:"flex",alignItems:"center",gap:4}}><span style={{...S.dot(p.color),width:6,height:6}}/>{p.name}</span>)}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Root App ──────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(()=>JSON.parse(localStorage.getItem("tf_session")||"null"));
  const [users, setUsers]       = useState(()=>JSON.parse(localStorage.getItem("tf_users")||"null")||SEED_USERS);
  const [projects, setProjects] = useState(()=>JSON.parse(localStorage.getItem("tf_projects")||"null")||SEED_PROJECTS);
  const [tasks, setTasks]       = useState(()=>JSON.parse(localStorage.getItem("tf_tasks")||"null")||SEED_TASKS);
  const [view, setView]         = useState("dashboard");
  const [selProjId, setSelProjId] = useState(null);
  const [modal, setModal]       = useState(null);

  useEffect(()=>{ localStorage.setItem("tf_users",JSON.stringify(users)); },[users]);
  useEffect(()=>{ localStorage.setItem("tf_projects",JSON.stringify(projects)); },[projects]);
  useEffect(()=>{ localStorage.setItem("tf_tasks",JSON.stringify(tasks)); },[tasks]);

  function login(u) { setCurrentUser(u); localStorage.setItem("tf_session",JSON.stringify(u)); }
  function logout() { setCurrentUser(null); localStorage.removeItem("tf_session"); }

  function saveTask(t) { setTasks(prev=>prev.find(x=>x.id===t.id)?prev.map(x=>x.id===t.id?t:x):[...prev,t]); }
  function deleteTask(id) { if(window.confirm("Delete this task?")) setTasks(prev=>prev.filter(t=>t.id!==id)); }
  function saveProject(p) { setProjects(prev=>prev.find(x=>x.id===p.id)?prev.map(x=>x.id===p.id?p:x):[...prev,p]); }
  function deleteProject(id) { if(window.confirm("Delete project and all its tasks?")){ setProjects(prev=>prev.filter(p=>p.id!==id)); setTasks(prev=>prev.filter(t=>t.projectId!==id)); } }

  if (!currentUser) return <AuthScreen onLogin={login}/>;

  const isAdmin=currentUser.role==="admin";
  const selProj=projects.find(p=>p.id===selProjId);
  const navItems=[
    {k:"dashboard",l:"Dashboard",e:"📊"},
    {k:"tasks",l:"Tasks",e:"✅"},
    {k:"projects",l:"Projects",e:"🗂️"},
    ...(isAdmin?[{k:"team",l:"Team",e:"👥"}]:[]),
  ];
  const sideProjects=isAdmin?projects:projects.filter(p=>p.memberIds.includes(currentUser.id));

  return (
    <div style={S.app}>
      <div style={S.topbar}>
        <div style={S.logo}><span>🗂️</span> TaskFlow</div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{...S.avatar(ac(currentUser.id)),width:30,height:30,fontSize:11}}>{currentUser.avatar}</div>
          <span style={{fontSize:14,fontWeight:500}}>{currentUser.name}</span>
          <span style={S.badge(isAdmin?"#4f46e5":"#64748b",isAdmin?"#eef2ff":"#f1f5f9")}>{currentUser.role}</span>
          <button style={S.btn("ghost")} onClick={logout}>Sign Out</button>
        </div>
      </div>
      <div style={S.body}>
        <div style={S.sidebar}>
          <div style={S.sideLabel}>Navigation</div>
          {navItems.map(n=>(
            <button key={n.k} style={S.sideBtn(view===n.k&&!selProjId)} onClick={()=>{setView(n.k);setSelProjId(null);}}>
              <span>{n.e}</span>{n.l}
            </button>
          ))}
          <div style={S.sideLabel}>Projects</div>
          {sideProjects.map(p=>(
            <button key={p.id} style={S.sideBtn(selProjId===p.id)} onClick={()=>{setSelProjId(p.id);setView("projects");}}>
              <div style={S.dot(p.color)}/><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</span>
            </button>
          ))}
          {isAdmin&&<button style={{...S.sideBtn(false),color:"#94a3b8",fontSize:13}} onClick={()=>{setView("projects");setSelProjId(null);setModal({type:"project"});}}>+ New Project</button>}
        </div>
        <div style={S.main}>
          {view==="dashboard"&&<Dashboard tasks={tasks} projects={projects} users={users} currentUser={currentUser} onNewTask={()=>setModal({type:"task"})}/>}
          {view==="tasks"&&<TasksView tasks={tasks} projects={projects} users={users} currentUser={currentUser} onNewTask={()=>setModal({type:"task"})} onEdit={t=>setModal({type:"task",data:t})} onDelete={deleteTask}/>}
          {view==="projects"&&!selProjId&&<ProjectsView projects={projects} tasks={tasks} users={users} currentUser={currentUser} onNewProject={()=>setModal({type:"project"})} onEdit={p=>setModal({type:"project",data:p})} onDelete={deleteProject} onSelect={id=>setSelProjId(id)}/>}
          {view==="projects"&&selProj&&<ProjectDetail project={selProj} tasks={tasks} users={users} currentUser={currentUser} onBack={()=>setSelProjId(null)} onNewTask={()=>setModal({type:"task",defaultProjectId:selProjId})} onEditTask={t=>setModal({type:"task",data:t})} onDeleteTask={deleteTask}/>}
          {view==="team"&&isAdmin&&<TeamView users={users} tasks={tasks} projects={projects}/>}
        </div>
      </div>
      {modal?.type==="task"&&<TaskModal task={modal.data} projects={projects} users={users} currentUser={currentUser} onSave={saveTask} onClose={()=>setModal(null)} defaultProjectId={modal.defaultProjectId}/>}
      {modal?.type==="project"&&isAdmin&&<ProjectModal project={modal.data} users={users} currentUser={currentUser} onSave={saveProject} onClose={()=>setModal(null)}/>}
    </div>
  );
}
