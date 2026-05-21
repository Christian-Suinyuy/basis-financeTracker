import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '@/services/supabase';

interface FeatureFlags {
  BILLING_ENABLED: boolean;
  ADVANCED_ANALYTICS: boolean;
  MULTI_CURRENCY: boolean;
  PREMIUM_THEMES: boolean;
  EXPORT_UNLIMITED: boolean;
  [key: string]: boolean;
}

interface FeatureFlagState {
  flags: FeatureFlags;
  isLoaded: boolean;
}

const initialState: FeatureFlagState = {
  flags: {
    BILLING_ENABLED: false,
    ADVANCED_ANALYTICS: false,
    MULTI_CURRENCY: false,
    PREMIUM_THEMES: false,
    EXPORT_UNLIMITED: false,
  },
  isLoaded: false,
};

export const fetchFeatureFlags = createAsyncThunk(
  'featureFlags/fetch',
  async () => {
    const { data, error } = await supabase
      .from('feature_flags')
      .select('flag_key, is_enabled');
    if (error) throw error;
    return data;
  }
);

const featureFlagSlice = createSlice({
  name: 'featureFlags',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchFeatureFlags.fulfilled, (state, action) => {
      action.payload.forEach(
        (flag: { flag_key: string; is_enabled: boolean }) => {
          state.flags[flag.flag_key] = flag.is_enabled;
        }
      );
      state.isLoaded = true;
    });
  },
});

export default featureFlagSlice.reducer;
