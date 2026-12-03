// Client-side asynchronous Fake API for the university project.
// This models endpoint behavior, but is NOT a deployed shared backend.
const KEY = 'taskflow-endterm-v1';
const LEGACY = 'react-effects-taskflow-v1';
export const API_CONFIG = { minDelay: 100, maxDelay: 280, errorChance: 0 };
const categories = ['Development', 'Design', 'Testing', 'Content', 'Other'];
const assignees = ['Aruzhan', 'Dastan', 'Dana', 'Timur', 'Ali', 'Aigerim'];
const subjects = ['Review checkout flow', 'Improve product listing', 'Audit navigation', 'Create onboarding screens', 'Optimize task dashboard', 'Check responsive layout', 'Write integration tests', 'Prepare release plan', 'Analyze user feedback', 'Fix accessibility issues', 'Document API responses', 'Review campaign landing page'];
const starterProjects = [
  { id: 1, name: 'Website Relaunch', description: 'Refresh site navigation and performance.', owner: 'Aruzhan', stage: 'Active' },
  { id: 2, name: 'Campaign Studio', description: 'Design and review marketing assets.', owner: 'Dastan', stage: 'Planning' },
  { id: 3, name: 'Quality Sprint', description: 'Track testing and release readiness.', owner: 'Dana', stage: 'Active' },
  { id: 4, name: 'Mobile Experience', description: 'Improve usability on small screens.', owner: 'Timur', stage: 'Completed' },
];
function seedTasks() {
  return Array.from({ length: 120 }, (_, i) => {
    const id = i + 1;
    const status = ['Todo', 'In progress', 'Done'][i % 3];
    const day = (i % 27) + 1;
    return {
      id, name: `${subjects[i % subjects.length]} #${id}`,
      description: `Task #${id}: review the requirements, complete the assigned work, validate the result and document the outcome.`,
      status, priority: ['Low', 'Medium', 'High'][i % 3], category: categories[i % categories.length],
      assignee: assignees[i % assignees.length], dueDate: `2027-01-${String(day).padStart(2, '0')}`,
      estimate: (i % 12) + 1, completed: status === 'Done', projectId: i % 4 === 0 ? null : (i % 4) + 1,
    };
  });
}
function db() {
  const saved = localStorage.getItem(KEY);
  if (saved) return JSON.parse(saved);
  const legacy = localStorage.getItem(LEGACY);
  let previous = [];
  try { previous = legacy ? JSON.parse(legacy) : []; } catch { /* ignore invalid legacy data */ }
  const seeded = seedTasks();
  const cleanPrevious = Array.isArray(previous) ? previous.map(item => ({ ...item, projectId: item.projectId ?? null })) : [];
  const taken = new Set(cleanPrevious.map(t => Number(t.id)));
  const data = { tasks: [...cleanPrevious, ...seeded.filter(t => !taken.has(t.id))], projects: starterProjects };
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}
function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }
function asyncRequest(operation, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
    const delay = API_CONFIG.minDelay + Math.floor(Math.random() * (API_CONFIG.maxDelay - API_CONFIG.minDelay + 1));
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      try { resolve(operation()); } catch (e) { reject(e); }
    }, delay);
    function abort() { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); }
    signal?.addEventListener('abort', abort, { once: true });
  });
}
function verifyTask(input) {
  if (!input?.name?.trim()) throw new Error('Task name is required');
  if (!input?.description?.trim()) throw new Error('Task description is required');
  if (!input?.assignee?.trim()) throw new Error('Assignee is required');
}
function getSort(a, b, field, order) {
  const factor = order === 'asc' ? 1 : -1;
  if (field === 'name') return factor * a.name.localeCompare(b.name);
  if (field === 'estimate') return factor * (Number(a.estimate) - Number(b.estimate));
  if (field === 'priority') return factor * (({Low:1,Medium:2,High:3}[a.priority] || 0)-({Low:1,Medium:2,High:3}[b.priority] || 0));
  return factor * (a.id - b.id);
}
export function getItemsList(query = {}, options = {}) {
  return asyncRequest(() => {
    const { q = '', status = 'All', priority = 'All', category = 'All', assignee = 'All', project = 'All', completed = 'All', sort = 'id', order = 'desc', page = 1, pageSize = 9 } = query;
    const all = db().tasks;
    const filtered = all.filter(t => (
      (!q || `${t.name} ${t.description}`.toLowerCase().includes(q.toLowerCase())) &&
      (status === 'All' || t.status === status) &&
      (priority === 'All' || t.priority === priority) &&
      (category === 'All' || t.category === category) &&
      (assignee === 'All' || t.assignee === assignee) &&
      (project === 'All' || (project === 'None' ? !t.projectId : String(t.projectId) === String(project))) &&
      (completed === 'All' || String(t.completed) === String(completed))
    )).sort((a,b) => getSort(a,b,sort,order));
    const safeSize = Math.max(1, Math.min(50, Number(pageSize) || 9));
    const safePage = Math.max(1, Number(page) || 1);
    return {
      data: filtered.slice((safePage-1)*safeSize, safePage*safeSize).map(({ description, ...listItem }) => listItem),
      total: filtered.length, page: safePage, pageSize: safeSize,
      totalPages: Math.max(1, Math.ceil(filtered.length / safeSize)),
    };
  }, options);
}
export function getItem(id, options = {}) {
  return asyncRequest(() => {
    const result = db().tasks.find(t=>t.id===Number(id));
    if (!result) throw new Error(`Task #${id} not found`);
    return { ...result };
  },options);
}
export function createItem(input) { return asyncRequest(() => {
  verifyTask(input); const data=db(); const id=Math.max(0,...data.tasks.map(t=>t.id))+1;
  const result={ ...input, id, completed: input.status==='Done', projectId: input.projectId || null };
  data.tasks.push(result); save(data); return result;
}); }
export function updateItem(id, changes) { return asyncRequest(() => {
  const data=db(); const index=data.tasks.findIndex(t=>t.id===Number(id));
  if (index<0) throw new Error('Task not found');
  const result={...data.tasks[index],...changes,id:Number(id)};
  verifyTask(result); result.completed=result.status==='Done';
  data.tasks[index]=result; save(data); return result;
}); }
export function deleteItem(id) { return asyncRequest(() => {
  const data=db(); if(!data.tasks.some(t=>t.id===Number(id))) throw new Error('Task not found');
  data.tasks=data.tasks.filter(t=>t.id!==Number(id)); save(data); return {id:Number(id),success:true};
}); }
export function getProjects() { return asyncRequest(()=>db().projects.map(p=>({...p,taskCount:db().tasks.filter(t=>t.projectId===p.id).length}))); }
export function createProject(input) { return asyncRequest(()=>{
  if(!input.name?.trim()) throw new Error('Project name is required');
  const data=db(); const project={id:Math.max(0,...data.projects.map(p=>p.id))+1, name:input.name.trim(),description:input.description?.trim()||'',owner:input.owner?.trim()||'Unassigned',stage:input.stage||'Planning'};
  data.projects.push(project);save(data);return project;
}); }
export function updateProject(id,changes) { return asyncRequest(()=>{
  const data=db();const i=data.projects.findIndex(p=>p.id===Number(id));if(i<0)throw new Error('Project not found');
  const project={...data.projects[i],...changes,id:Number(id)};if(!project.name.trim())throw new Error('Project name is required');
  data.projects[i]=project;save(data);return project;
}); }
export function deleteProject(id) { return asyncRequest(()=>{
  const data=db();const project=data.projects.find(p=>p.id===Number(id));if(!project)throw new Error('Project not found');
  data.projects=data.projects.filter(p=>p.id!==Number(id));data.tasks=data.tasks.map(t=>t.projectId===Number(id)?{...t,projectId:null}:t);save(data);return {id:Number(id),success:true};
}); }
// Third resource: POST /assignments ties a task to a project.
export function assignTask({taskId,projectId}) { return asyncRequest(()=>{
  const data=db();const task=data.tasks.find(t=>t.id===Number(taskId));
  const project=data.projects.find(p=>p.id===Number(projectId));
  if(!task||!project)throw new Error('Select an existing task and project');
  task.projectId=project.id;save(data);
  return {taskId:task.id,projectId:project.id,projectName:project.name,taskName:task.name};
}); }
export function getAnalytics() { return asyncRequest(()=>{
  const tasks=db().tasks;
  return { data:tasks.map(t=>({...t})),total:tasks.length };
}); }
