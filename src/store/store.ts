import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import featureFlagReducer from './featureFlagSlice';
import syncReducer from './syncSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    featureFlags: featureFlagReducer,
    sync: syncReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
