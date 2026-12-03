import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getItem } from '../services/tasks.js';
import { editTask, removeTask } from './tasksSlice.js';

export const fetchTaskDetails = createAsyncThunk('details/fetch', async (id, { rejectWithValue }) => {
  try { return await getItem(id); }
  catch (error) { return rejectWithValue(error.message); }
}, { condition: (id, { getState }) => getState().details.status !== 'loading' || String(getState().details.activeId) !== String(id) });
const slice = createSlice({
  name: 'details', initialState: { item: null, activeId: null, status: 'idle', error: null, requestId: null },
  reducers: { clearDetails(state) { state.item = null; state.activeId = null; state.status = 'idle'; state.error = null; state.requestId = null; } },
  extraReducers(builder) {
    builder.addCase(fetchTaskDetails.pending, (state, action) => { state.item = null; state.activeId = action.meta.arg; state.requestId = action.meta.requestId; state.status = 'loading'; state.error = null; });
    builder.addCase(fetchTaskDetails.fulfilled, (state, action) => { if (state.requestId !== action.meta.requestId) return; state.item = action.payload; state.status = 'succeeded'; state.requestId = null; });
    builder.addCase(fetchTaskDetails.rejected, (state, action) => { if (state.requestId !== action.meta.requestId) return; state.status = 'failed'; state.error = action.payload || action.error.message; state.requestId = null; });
    builder.addCase(editTask.fulfilled, (state, action) => { if (String(state.activeId) === String(action.payload.id)) state.item = action.payload; });
    builder.addCase(removeTask.fulfilled, (state, action) => { if (String(state.activeId) === String(action.payload.id)) { state.item = null; state.activeId = null; state.status = 'idle'; } });
  },
});
export const { clearDetails } = slice.actions;
export default slice.reducer;
export const selectDetailItem = (state) => state.details.item;
export const selectDetailStatus = (state) => state.details.status;
export const selectDetailError = (state) => state.details.error;
