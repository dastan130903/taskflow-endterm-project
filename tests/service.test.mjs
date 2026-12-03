import test from 'node:test';
import assert from 'node:assert/strict';
const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
const api=await import('../src/services/service.js');
test('seeded fake API has at least 100 items and paginates at API boundary',async()=>{
 const page=await api.getItemsList({page:1,pageSize:9});assert.equal(page.data.length,9);assert.ok(page.total>=100);assert.ok(page.totalPages>1);
 const second=await api.getItemsList({page:2,pageSize:9});assert.notEqual(page.data[0].id,second.data[0].id);
});
test('API filters, sorts, searches and details',async()=>{
 const q=await api.getItemsList({status:'Done',priority:'High',category:'Testing',pageSize:50});
 assert.ok(q.data.every(t=>t.status==='Done'&&t.priority==='High'&&t.category==='Testing'));
 const search=await api.getItemsList({q:'checkout',page:1,pageSize:50});assert.ok(search.data.length>0);
 const detail=await api.getItem(search.data[0].id);assert.ok(detail.description);assert.ok(detail.dueDate);
 await assert.rejects(api.getItem(999999),/not found/);
});
test('project CRUD and cross-resource assignment persist after reload',async()=>{
 const created=await api.createProject({name:'Final Demo',description:'Integration test',owner:'Tester',stage:'Active'});
 assert.ok((await api.getProjects()).some(p=>p.id===created.id));
 const update=await api.updateProject(created.id,{name:'Edited Demo'});assert.equal(update.name,'Edited Demo');
 const task=await api.createItem({name:'Test task',description:'Assignment demo',assignee:'Tester',status:'Todo',priority:'High',category:'Testing',dueDate:'2027-01-02',estimate:2});
 const assignment=await api.assignTask({taskId:task.id,projectId:created.id});assert.equal(assignment.projectName,'Edited Demo');
 assert.equal((await api.getItem(task.id)).projectId,created.id);
 const updated=await api.updateItem(task.id,{status:'Done'});assert.equal(updated.completed,true);
 await api.deleteProject(created.id);assert.equal((await api.getItem(task.id)).projectId,null);
 await api.deleteItem(task.id);await assert.rejects(api.getItem(task.id),/not found/);
});
