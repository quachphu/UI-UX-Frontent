type Reporter = (error: unknown, extra?: Record<string, unknown>) => void;
let send: Reporter = (error, extra) => {
  if (__DEV__) console.warn('[report]', error, extra ?? '');
};

/** One place for crash reports. A service such as Sentry is connected here, not in the screens. */
export const setReporter = (fn: Reporter) => void (send = fn);
export const report: Reporter = (error, extra) => send(error, extra);
