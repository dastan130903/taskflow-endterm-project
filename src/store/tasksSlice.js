import {createSlice,createAsyncThunk,createSelector} from '@reduxjs/toolkit';
import * as api from '../services/tasks.js';
const initialState={items:[],total:0,page:1,totalPages:1,status:'idle',error:null,queryKey:'',requestId:null, mutationStatus:'idle',analytics:[],analyticsStatus:'idle',analyticsError:null};
export const fetchTasks=createAsyncThunk('tasks/list',async(query,{rejectWithValue})=>{
 try {return await api.getItemsList(query);}catch(e){return rejectWithValue(e.message);}
});
export const fetchAnalytics=createAsyncThunk('tasks/analytics',async(_,{rejectWithValue})=>{
 try{return (await api.getAnalytics()).data;}catch(e){return rejectWithValue(e.message);}
});
export const addTask=createAsyncThunk('tasks/add',async(input,{dispatch,rejectWithValue})=>{
 try {const created=await api.createItem(input);dispatch(invalidateTasks());return created;}catch(e){return rejectWithValue(e.message);}
});
export const editTask=createAsyncThunk('tasks/edit',async({id,changes},{dispatch,rejectWithValue})=>{
 try{const task=await api.updateItem(id,changes);dispatch(invalidateTasks());return task;}catch(e){return rejectWithValue(e.message);}
});
export const removeTask=createAsyncThunk('tasks/remove',async(id,{dispatch,rejectWithValue})=>{
 try{const result=await api.deleteItem(id);dispatch(invalidateTasks());return result;}catch(e){return rejectWithValue(e.message);}
});
const slice=createSlice({name:'tasks',initialState,reducers:{invalidateTasks(state){state.queryKey='';state.status='idle';state.analyticsStatus='idle';},resetTasks(){return initialState;}},extraReducers(builder){
 builder.addCase(fetchTasks.pending,(s,a)=>{s.status='loading';s.error=null;s.requestId=a.meta.requestId;});
 builder.addCase(fetchTasks.fulfilled,(s,a)=>{if(s.requestId!==a.meta.requestId)return;s.items=a.payload.data;s.total=a.payload.total;s.page=a.payload.page;s.totalPages=a.payload.totalPages;s.queryKey=JSON.stringify(a.meta.arg);s.status='succeeded';s.requestId=null;});
 builder.addCase(fetchTasks.rejected,(s,a)=>{if(s.requestId!==a.meta.requestId)return;s.error=a.payload||a.error.message;s.status='failed';s.requestId=null;});
 builder.addCase(fetchAnalytics.pending,s=>{s.analyticsStatus='loading';s.analyticsError=null;});
 builder.addCase(fetchAnalytics.fulfilled,(s,a)=>{s.analytics=a.payload;s.analyticsStatus='succeeded';});
 builder.addCase(fetchAnalytics.rejected,(s,a)=>{s.analyticsStatus='failed';s.analyticsError=a.payload||a.error.message;});
 for (const op of [addTask,editTask,removeTask]) {
  builder.addCase(op.pending,s=>{s.mutationStatus='loading';});
  builder.addCase(op.fulfilled,s=>{s.mutationStatus='succeeded';});
  builder.addCase(op.rejected,s=>{s.mutationStatus='failed';});
 }
}});
export const {invalidateTasks,resetTasks}=slice.actions;export default slice.reducer;
export const selectTasks=s=>s.tasks.items;export const selectTaskStatus=s=>s.tasks.status;export const selectTaskError=s=>s.tasks.error;
export const selectTaskStatistics=createSelector([s=>s.tasks.analytics],items=>({total:items.length,completed:items.filter(i=>i.completed).length,high:items.filter(i=>i.priority==='High').length,hours:items.reduce((sum,i)=>sum+Number(i.estimate||0),0)}));
export const selectAllCategories=createSelector([s=>s.tasks.analytics],items=>['All',...new Set(items.map(i=>i.category))]);
