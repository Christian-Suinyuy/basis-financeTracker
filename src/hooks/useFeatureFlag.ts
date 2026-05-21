import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';

export const useFeatureFlag = (key: string): boolean => {
  return useSelector(
    (state: RootState) => state.featureFlags.flags[key] ?? false
  );
};
