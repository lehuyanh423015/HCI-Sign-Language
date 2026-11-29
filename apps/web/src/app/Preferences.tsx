import { createContext, useContext, useState, type ReactNode } from 'react';

const key = 'signquest:preferences:v1';
const defaults = { largeText: false, reduced: false, speed: 1 as 0.5 | 1 };
type Preferences = typeof defaults;
const Context = createContext<{ preferences: Preferences; update: (next: Preferences) => void }>({
  preferences: defaults, update: () => {},
});

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      return { largeText: saved?.largeText === true, reduced: saved?.reduced === true,
        speed: saved?.speed === 0.5 ? 0.5 as const : 1 as const };
    } catch {
      return defaults;
    }
  });
  function update(next: Preferences) {
    setPreferences(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* session only */ }
  }
  return <Context.Provider value={{ preferences, update }}>{children}</Context.Provider>;
}

export function usePreferences() {
  return useContext(Context);
}
