import { useEffect, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

function isStateOnline(state: NetInfoState): boolean {
  if (state.isConnected !== true) return false;
  // `isInternetReachable` can be null while the stack is still probing
  if (state.isInternetReachable === false) return false;
  return true;
}

/**
 * Tracks device connectivity so auth screens can show an offline banner.
 */
export function useNetworkOnline(): boolean {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void NetInfo.fetch().then((state) => {
      if (!cancelled) setOnline(isStateOnline(state));
    });
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnline(isStateOnline(state));
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return online;
}
