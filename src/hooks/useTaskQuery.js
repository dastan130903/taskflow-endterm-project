import {useCallback,useEffect,useMemo} from 'react';
import {useDispatch,useSelector} from 'react-redux';
import {fetchTasks,selectTasks,selectTaskError,selectTaskStatus} from '../store/tasksSlice.js';
import {revalidateTasksCache} from '../services/tasks.js';
export default function useTaskQuery(query){
 const dispatch=useDispatch();const items=useSelector(selectTasks);const status=useSelector(selectTaskStatus);const error=useSelector(selectTaskError);const total=useSelector(s=>s.tasks.total);const pages=useSelector(s=>s.tasks.totalPages);
 const key=JSON.stringify(query);const stableQuery=useMemo(()=>JSON.parse(key),[key]);
 useEffect(()=>{dispatch(fetchTasks(stableQuery));},[dispatch,stableQuery]);
 const reload=useCallback(()=>{revalidateTasksCache();dispatch(fetchTasks(stableQuery));},[dispatch,stableQuery]);
 return {items,total,pages,loading:status==='loading'||status==='idle',error,reload};
}
