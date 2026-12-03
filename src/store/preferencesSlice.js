import { createSlice } from '@reduxjs/toolkit';
const slice = createSlice({
  name: 'preferences',
  initialState: { dashboardCategory: 'All' },
  reducers: { setDashboardCategory(state, action) { state.dashboardCategory = action.payload; } },
});
export const { setDashboardCategory } = slice.actions;
export const selectDashboardCategory = (state) => state.preferences.dashboardCategory;
export default slice.reducer;
