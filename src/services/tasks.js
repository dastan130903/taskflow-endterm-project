import * as api from './service.js';
import { getCached, invalidateTasksCache, revalidateTasksCache } from './cache.js';
export const getItemsList = (query={},options={}) => getCached(`tasks:list:${JSON.stringify(query)}`,()=>api.getItemsList(query,options));
export const getItem = id => getCached(`tasks:detail:${id}`,()=>api.getItem(id));
export const getAnalytics = () => getCached('tasks:analytics',api.getAnalytics);
export async function createItem(input){const result=await api.createItem(input);invalidateTasksCache();return result;}
export async function updateItem(id,changes){const result=await api.updateItem(id,changes);invalidateTasksCache();return result;}
export async function deleteItem(id){const result=await api.deleteItem(id);invalidateTasksCache();return result;}
export {revalidateTasksCache};
