import {useCallback,useEffect,useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
import {readFavorites,writeFavorites} from '../services/personalization.js';
export default function useFavorites(){const {user}=useAuth();const [ids,setIds]=useState([]);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{let active=true;setLoading(true);setError('');readFavorites(user).then(value=>{if(active)setIds(value)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[user?.uid]);
 const toggle=useCallback(async(id)=>{const next=ids.includes(id)?ids.filter(i=>i!==id):[...ids,id];setIds(next);setError('');try{await writeFavorites(user,next);}catch(e){setIds(ids);setError(e.message);throw e}},[ids,user]);
 return {ids,loading,error,toggle};}
