import {useEffect,useMemo,useState} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {useDispatch} from 'react-redux';
import {addTask} from '../store/tasksSlice.js';
import useTaskQuery from '../hooks/useTaskQuery.js';
import useDebounce from '../hooks/useDebounce.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskForm from '../components/TaskForm.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
const STATUS=['All','Todo','In progress','Done'];const PRIORITY=['All','Low','Medium','High'];const CATEGORY=['All','Development','Design','Testing','Content','Other'];
const ASSIGNEE=['All','Aruzhan','Dastan','Dana','Timur','Ali','Aigerim'];const COMPLETED=['All','true','false'];
export default function Items(){
 const [params,setParams]=useSearchParams();const navigate=useNavigate();const dispatch=useDispatch();
 const query=useMemo(()=>({q:params.get('q')||'',status:params.get('status')||'All',priority:params.get('priority')||'All',category:params.get('category')||'All',assignee:params.get('assignee')||'All',completed:params.get('completed')||'All',project:params.get('project')||'All',sort:params.get('sort')||'id',order:params.get('order')||'desc',page:Math.max(1,Number(params.get('page'))||1),pageSize:Math.max(1,Number(params.get('size'))||9)}),[params]);
 const {items,total,pages,loading,error,reload}=useTaskQuery(query);
 const [search,setSearch]=useState(query.q);const debounced=useDebounce(search,350);
 const [creating,setCreating]=useState(false);const [busy,setBusy]=useState(false);const [actionError,setActionError]=useState('');
 const [projects,setProjects]=useState([]);
 useEffect(()=>{import('../services/service.js').then(api=>api.getProjects()).then(setProjects).catch(()=>{});},[]);
 function change(key,value){setParams(old=>{const next=new URLSearchParams(old);if(!value||value==='All'||((key==='page'||key==='size')&&Number(value)===1)||(key==='sort'&&value==='id'))next.delete(key);else next.set(key,String(value));if(key!=='page')next.delete('page');return next;});}
 useEffect(()=>{if(debounced!==query.q)change('q',debounced);},[debounced,query.q]);
 useEffect(()=>setSearch(query.q),[query.q]);
 async function create(form){setBusy(true);setActionError('');try{const task=await dispatch(addTask(form)).unwrap();setCreating(false);navigate(`/items/${task.id}`);}catch(e){setActionError(typeof e==='string'?e:e.message)}finally{setBusy(false)}}
 return <>
 <div className="page-heading"><div><div className="eyebrow">WORKSPACE / API SEARCH</div><h1>Task library<span className="heading-dot">.</span></h1><p>{total} matching tasks · API-side query filtering and pagination</p></div><button className="button primary" onClick={()=>setCreating(v=>!v)}>＋ New task</button></div>
 {creating&&<section className="panel form-panel"><h2>Create a task</h2>{actionError&&<div className="notice error">{actionError}</div>}<TaskForm onSave={create} onCancel={()=>setCreating(false)} submitting={busy}/></section>}
 <section className="panel task-list-panel"><div className="panel-head"><h2>Explore tasks</h2><button className="button outline" onClick={reload}>↻ Refresh</button></div>
 <div className="filters-grid"><label>Search<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name or description"/></label>
 {[["status","Status",STATUS],["priority","Priority",PRIORITY],["category","Category",CATEGORY],["assignee","Assignee",ASSIGNEE],["completed","Completed",COMPLETED]].map(([key,title,values])=><label key={key}>{title}<select value={query[key]} onChange={e=>change(key,e.target.value)}>{values.map(v=><option key={v} value={v}>{v}</option>)}</select></label>)}
 <label>Project<select value={query.project} onChange={e=>change('project',e.target.value)}><option value="All">All</option><option value="None">Unassigned</option>{projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 <label>Sort<select value={query.sort} onChange={e=>change('sort',e.target.value)}>{[['id','Date / ID'],['name','Name'],['priority','Priority'],['estimate','Estimate']].map(([value,label])=><option value={value} key={value}>{label}</option>)}</select></label>
 <label>Order<select value={query.order} onChange={e=>change('order',e.target.value)}><option value="desc">Descending</option><option value="asc">Ascending</option></select></label>
 <label>Page size<select value={query.pageSize} onChange={e=>change('size',e.target.value)}>{[6,9,12,24].map(n=><option key={n}>{n}</option>)}</select></label></div>
 <StatusMessage loading={loading} error={error} retry={reload} empty={!items.length}>
 <div className="card-grid">{items.map(item=><TaskCard key={item.id} task={item}/>)}</div>
 <div className="pagination"><span>Page {query.page} of {pages} · {total} total</span><div><button className="button outline" disabled={query.page<=1} onClick={()=>change('page',query.page-1)}>← Previous</button><button className="button outline" disabled={query.page>=pages} onClick={()=>change('page',query.page+1)}>Next →</button></div></div></StatusMessage>
 </section></>
}
