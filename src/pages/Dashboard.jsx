import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {useDispatch,useSelector} from 'react-redux';
import {fetchAnalytics,selectTaskStatistics,selectAllCategories} from '../store/tasksSlice.js';
import {setDashboardCategory,selectDashboardCategory} from '../store/preferencesSlice.js';
import {revalidateTasksCache} from '../services/tasks.js';
import StatusMessage from '../components/StatusMessage.jsx';
function Breakdown({title,values,total}) {return <article className="panel breakdown"><h2>{title}</h2>{values.map(([k,v])=><div className="bar-line" key={k}><div className="bar-caption"><span>{k}</span><strong>{v}</strong></div><div className="bar-track"><span style={{width:`${total?100*v/total:0}%`}}/></div></div>)}</article>}
export default function Dashboard(){const dispatch=useDispatch();const items=useSelector(s=>s.tasks.analytics);const status=useSelector(s=>s.tasks.analyticsStatus);const error=useSelector(s=>s.tasks.analyticsError);const stats=useSelector(selectTaskStatistics);const categories=useSelector(selectAllCategories);const category=useSelector(selectDashboardCategory);
 useEffect(()=>{dispatch(fetchAnalytics());},[dispatch]);const reload=()=>{revalidateTasksCache();dispatch(fetchAnalytics());};
 const group=useMemo(()=>category==='All'?items:items.filter(i=>i.category===category),[items,category]);
 const completed=group.filter(i=>i.completed).length;const high=group.filter(i=>i.priority==='High').length;const hours=group.reduce((a,t)=>a+Number(t.estimate||0),0);
 const count=key=>[...new Set(group.map(t=>t[key]))].sort().map(v=>[v,group.filter(t=>t[key]===v).length]);
 return <><div className="page-heading"><div><div className="eyebrow">WORKSPACE / LIVE SUMMARY</div><h1>Dashboard<span className="heading-dot">.</span></h1><p>Calculated from every stored task, not just the current list page.</p></div><button className="button outline" onClick={reload}>↻ Refresh</button></div>
 <StatusMessage loading={status==='loading'||status==='idle'} error={error} retry={reload}><div className="dashboard-toolbar"><label>Category<select value={category} onChange={e=>dispatch(setDashboardCategory(e.target.value))}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><Link to="/items">Open filtered task list →</Link></div>
 <section className="stats stat-grid">{[['Total tasks',group.length],['Completed',completed],['High priority',high],['Estimated hours',`${hours}h`]].map(([k,v])=><div className="stat" key={k}><span>{k}</span><strong>{v}</strong></div>)}</section>
 <div className="breakdowns"><Breakdown title="By status" values={count('status')} total={group.length}/><Breakdown title="By priority" values={count('priority')} total={group.length}/><Breakdown title="By category" values={count('category')} total={group.length}/></div>
 <section className="panel recent-panel"><div className="panel-head"><h2>Recent tasks</h2><Link to="/items">All tasks →</Link></div><div className="recent-links">{[...group].sort((a,b)=>b.id-a.id).slice(0,6).map(t=><Link key={t.id} to={`/items/${t.id}`}><span>{t.name}</span><span>{t.status} ↗</span></Link>)}</div></section>
 </StatusMessage></>}
