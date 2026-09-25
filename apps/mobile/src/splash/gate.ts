// Several providers restore state before the first visible frame; the splash may hide
// only once all of them are ready. This module stays pure, with no native imports, so
// `bun test` can load it; src/splash/index.ts wires it to expo-splash-screen.

export type SplashGate = {
  /** Takes a hold on the splash; the returned release is idempotent. */
  hold(): () => void;
};

/** A gate that calls `hide` exactly once, when the last outstanding hold is released. */
export function createSplashGate(hide: () => void): SplashGate {
  let outstanding = 0;
  return {
    hold() {
      outstanding++;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        outstanding--;
        if (outstanding === 0) hide();
      };
    },
  };
}
