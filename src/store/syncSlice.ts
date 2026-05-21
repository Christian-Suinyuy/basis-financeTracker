import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

interface SyncState {
  status: SyncStatus;
  pendingCount: number;
  lastSyncedAt: string | null;
}

const initialState: SyncState = {
  status: 'idle',
  pendingCount: 0,
  lastSyncedAt: null,
};

const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    setSyncStatus(state, action: PayloadAction<SyncStatus>) {
      state.status = action.payload;
    },
    setPendingCount(state, action: PayloadAction<number>) {
      state.pendingCount = action.payload;
    },
    setLastSyncedAt(state, action: PayloadAction<string>) {
      state.lastSyncedAt = action.payload;
    },
  },
});

export const { setSyncStatus, setPendingCount, setLastSyncedAt } =
  syncSlice.actions;
export default syncSlice.reducer;
