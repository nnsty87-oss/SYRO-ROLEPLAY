import React, { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, CarFront, ChevronRight, CircleHelp, Crown, Gamepad2, Globe2, LayoutDashboard, LogOut, Menu, MessageSquare, Shield, ShieldCheck, Users, X } from 'lucide-react';

const api = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'A apărut o eroare.');
  return data;
};

function Landing() {
  return <main className="landing">
    <nav className="topnav wrap"><a className="brand" href="#"><span className="brand-mark">S</span><span>SYRO<small>ROLEPLAY</small></span></a><div className="navlinks"><a href="#about">Despre</a><a href="#features">Experiență</a><a href="#community">Comunitate</a></div><a className="nav-cta" href="#community">Intră în comunitate <ArrowUpRight size={16}/></a></nav>
    <section className="hero wrap">
      <div className="hero-copy"><div className="eyebrow"><span/> ROMANIA • HARD ROLEPLAY</div><h1>SCRIE-ȚI<br/><em>PROPRIA</em><br/>POVESTE.</h1><p>Un oraș. Mii de posibilități. O comunitate construită pentru cei care vor mai mult de la roleplay.</p><div className="hero-actions"><a className="button primary" href="#community">DESCOPERĂ SYRO <ChevronRight size={17}/></a><a className="button ghost" href="#about">AFLĂ MAI MULTE</a></div><div className="hero-meta"><span><i/> EXPERIENȚĂ ROLEPLAY</span><span>BUILT FOR THE COMMUNITY</span></div></div>
      <div className="hero-art"><div className="art-glow"/><div className="art-word">SYRO</div><div className="art-line"/><div className="art-label">YOUR STORY STARTS HERE</div><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/></div>
    </section>
    <section className="ticker"><div>SYRO ROLEPLAY <b>✦</b> YOUR STORY YOUR RULES <b>✦</b> ROMANIA HARD ROLEPLAY <b>✦</b> SYRO ROLEPLAY <b>✦</b> YOUR STORY YOUR RULES</div></section>
    <section className="section wrap" id="about"><div className="section-kicker">01 / DESPRE SYRO</div><div className="section-grid"><h2>MAI MULT DECÂT<br/><em>UN JOC.</em></h2><p>SYRO este locul în care fiecare alegere contează. Construim o experiență roleplay atentă la detalii, cu sisteme bine gândite și o comunitate în care fiecare jucător își poate găsi drumul.</p></div></section>
    <section className="feature-section" id="features"><div className="wrap"><div className="section-kicker">02 / EXPERIENȚĂ</div><h2>ORAȘUL ESTE <em>AL TĂU.</em></h2><div className="feature-grid"><Feature icon={<ShieldCheck/>} title="ROLEPLAY SERIOS" text="Reguli clare și scenarii construite pentru experiențe memorabile."/><Feature icon={<Users/>} title="COMUNITATE" text="O comunitate activă, cu oameni și povești diferite."/><Feature icon={<Activity/>} title="SISTEME" text="Funcționalități dezvoltate pentru o experiență fluidă."/><Feature icon={<Crown/>} title="ECHIPĂ DEDICATĂ" text="Staff organizat, suport și transparență." /></div></div></section>
    <section className="community wrap" id="community"><div><div className="section-kicker">03 / COMUNITATE</div><h2>GATA SĂ-ȚI<br/><em>ÎNCEPI POVESTEA?</em></h2><p>Alătură-te comunității SYRO ROLEPLAY.</p></div><a className="button primary large" href="#" onClick={e=>e.preventDefault()}>DISCORD — ADAUGĂ LINKUL TĂU <ArrowUpRight size={18}/></a></section>
    <footer className="footer wrap"><a className="brand" href="#"><span className="brand-mark">S</span><span>SYRO<small>ROLEPLAY</small></span></a><span>© {new Date().getFullYear()} SYRO ROLEPLAY. ALL RIGHTS RESERVED.</span><span>ROMANIA • FIVE M ROLEPLAY</span></footer>
  </main>;
}
function Feature({icon,title,text}) { return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{text}</p></article>; }

function Login({ onLogin }) {
  const [username,setUsername]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setError('');setBusy(true);try{const d=await api('/auth/login',{method:'POST',body:JSON.stringify({username,password})});onLogin(d.staff);}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <div className="login-page"><div className="login-card"><a className="brand" href="/"><span className="brand-mark">S</span><span>SYRO<small>STAFF PORTAL</small></span></a><div className="section-kicker">RESTRICTED ACCESS</div><h1>STAFF<br/><em>LOGIN.</em></h1><p>Autentifică-te pentru a accesa panoul SYRO.</p><form onSubmit={submit}><label>USERNAME<input value={username} onChange={e=>setUsername(e.target.value)} autoComplete="username" required/></label><label>PAROLĂ<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" required/></label>{error&&<div className="error">{error}</div>}<button className="button primary full" disabled={busy}>{busy?'SE VERIFICĂ...':'INTRĂ ÎN CONT'} <ChevronRight size={17}/></button></form><a className="back-link" href="/">← ÎNAPOI LA WEBSITE</a></div></div>;
}

function Panel({staff,onLogout}) {
  const [tab,setTab]=useState('dashboard'); const [data,setData]=useState(null); const [logs,setLogs]=useState([]); const [members,setMembers]=useState([]); const [search,setSearch]=useState(''); const [error,setError]=useState('');
  async function load(){try{setError('');if(tab==='dashboard')setData(await api('/dashboard'));if(tab==='logs')setLogs((await api('/logs?limit=100&search='+encodeURIComponent(search))).logs);if(tab==='staff')setMembers((await api('/staff')).staff);}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[tab]);
  async function logout(){await api('/auth/logout',{method:'POST'});onLogout();}
  const nav=[['dashboard','Dashboard',LayoutDashboard],['logs','Server Logs',Activity],['staff','Staff Team',Users]];
  return <div className="panel-shell"><aside className="sidebar"><a className="brand" href="#"><span className="brand-mark">S</span><span>SYRO<small>CONTROL CENTER</small></span></a><div className="side-label">MENIU PRINCIPAL</div>{nav.map(([id,label,Icon])=><button key={id} className={'side-link '+(tab===id?'active':'')} onClick={()=>setTab(id)}><Icon size={18}/>{label}</button>)}<div className="sidebar-bottom"><div className="staff-mini"><div className="avatar">{staff.displayName?.[0]||'S'}</div><div><b>{staff.displayName}</b><small>{staff.role.toUpperCase()}</small></div></div><button className="side-link" onClick={logout}><LogOut size={18}/> Deconectare</button></div></aside>
    <main className="panel-main"><header className="panel-top"><div><div className="section-kicker">SYRO / CONTROL CENTER</div><h1>{nav.find(n=>n[0]===tab)?.[1]}</h1></div><div className="online-pill"><i/> PANEL SECURE</div></header>
      {error&&<div className="error">{error}</div>}
      {tab==='dashboard'&&<>{data&&<><div className="stats-grid"><Stat title="TOTAL LOGS" value={data.stats.logs} icon={<Activity/>}/><Stat title="STAFF ACTIV" value={data.stats.staff} icon={<Users/>}/><Stat title="EVENIMENTE AZI" value={data.stats.today} icon={<Shield/>}/></div><div className="panel-card"><div className="card-heading"><div><span className="section-kicker">ACTIVITATE RECENTĂ</span><h2>Ultimele evenimente</h2></div><button className="text-button" onClick={()=>setTab('logs')}>VEZI TOATE <ArrowUpRight size={15}/></button></div><LogTable logs={data.recent}/></div></>}</>}
      {tab==='logs'&&<div className="panel-card"><div className="card-heading"><div><span className="section-kicker">AUDIT TRAIL</span><h2>Jurnalul serverului</h2></div><input className="search" placeholder="Caută în loguri..." value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()}/></div><LogTable logs={logs}/></div>}
      {tab==='staff'&&<div className="panel-card"><div className="card-heading"><div><span className="section-kicker">TEAM MANAGEMENT</span><h2>Membrii staff</h2></div></div><div className="table-wrap"><table><thead><tr><th>MEMBRU</th><th>ROL</th><th>STATUS</th><th>ULTIMA AUTENTIFICARE</th></tr></thead><tbody>{members.map(m=><tr key={m.id}><td><b>{m.display_name}</b><small>@{m.username}</small></td><td><span className="role-tag">{m.role}</span></td><td>{m.active?'ACTIV':'INACTIV'}</td><td>{m.last_login_at?new Date(m.last_login_at).toLocaleString('ro-RO'):'—'}</td></tr>)}</tbody></table></div></div>}
    </main></div>;
}
function Stat({title,value,icon}){return <div className="stat-card"><div className="stat-top"><span>{title}</span><i>{icon}</i></div><strong>{value}</strong><small>SYRO ROLEPLAY</small></div>;}
function LogTable({logs=[]}){return <div className="table-wrap"><table><thead><tr><th>ACȚIUNE</th><th>ACTOR</th><th>JUCĂTOR</th><th>DETALII</th><th>DATA</th></tr></thead><tbody>{logs.length?logs.map(l=><tr key={l.id}><td><span className="role-tag">{l.category} / {l.action}</span></td><td>{l.actor_name}</td><td>{l.target_name||'—'}</td><td>{l.details||'—'}</td><td>{new Date(l.created_at).toLocaleString('ro-RO')}</td></tr>):<tr><td colSpan="5" className="empty">Nu există loguri încă.</td></tr>}</tbody></table></div>;}

export default function App(){
  const [staff,setStaff]=useState(null); const [checked,setChecked]=useState(false);
  useEffect(()=>{api('/auth/me').then(d=>setStaff(d.staff)).catch(()=>{}).finally(()=>setChecked(true));},[]);
  const path=window.location.pathname;
  if(path==='/staff') return !checked?<div className="loading">SYRO / LOADING</div>:staff?<Panel staff={staff} onLogout={()=>setStaff(null)}/>:<Login onLogin={setStaff}/>;
  return <Landing/>;
}
