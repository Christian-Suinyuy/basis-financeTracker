/**
 * Development-only logging for auth and navigation flows.
 * Logs are stripped from production bundles when __DEV__ is false.
 */

export function logAuth(scope: string, message: string, meta?: unknown): void {
  if (!__DEV__) return;
  const prefix = `[Basis][Auth][${scope}]`;
  if (meta !== undefined) {
    console.log(prefix, message, meta);
  } else {
    console.log(prefix, message);
  }
}
