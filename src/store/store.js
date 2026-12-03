import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './tasksSlice.js';
import detailsReducer from './detailsSlice.js';
import preferencesReducer from './preferencesSlice.js';

export const store = configureStore({
  reducer: { tasks: tasksReducer, details: detailsReducer, preferences: preferencesReducer },
});
