import {useCallback,useEffect,useState} from 'react';
import {getProjects,createProject,updateProject,deleteProject,assignTask} from '../services/service.js';
import {invalidateTasksCache} from '../services/cache.js';
export default function useProjects(){const [projects,setProjects]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{setProjects(await getProjects());}catch(e){setError(e.message)}finally{setLoading(false)}},[]);
 useEffect(()=>{refresh()},[refresh]);
 const run=useCallback(async(action)=>{setBusy(true);setError('');try{const result=await action();invalidateTasksCache();await refresh();return result;}catch(e){setError(e.message);throw e;}finally{setBusy(false)}},[refresh]);
 return {projects,loading,error,busy,refresh,create:input=>run(()=>createProject(input)),update:(id,changes)=>run(()=>updateProject(id,changes)),remove:id=>run(()=>deleteProject(id)),assign:(taskId,projectId)=>run(()=>assignTask({taskId,projectId}))};}
