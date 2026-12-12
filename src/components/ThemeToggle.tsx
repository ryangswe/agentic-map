import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Scheme = 'light' | 'dark';

function getSystemScheme(): Scheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredOverride(): Scheme | null {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaScheme(override: Scheme | null): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', override ?? 'light dark');
  }
}

export function ThemeToggle() {
  const [systemScheme, setSystemScheme] = useState<Scheme>(getSystemScheme);
  const [override, setOverride] = useState<Scheme | null>(getStoredOverride);

  const effectiveScheme: Scheme = override ?? systemScheme;

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (event: MediaQueryListEvent) => {
      // Never delete a stored override when the OS preference changes to match it.
      setSystemScheme(event.matches ? 'dark' : 'light');
    };
    mql.addEventListener('change', onSystemChange);

    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme') {
        const next =
          event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
        setOverride(next);
        applyMetaScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mql.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function handleToggle() {
    const target: Scheme = effectiveScheme === 'dark' ? 'light' : 'dark';
    const nextOverride: Scheme | null = target === systemScheme ? null : target;
    setOverride(nextOverride);
    applyMetaScheme(nextOverride);
    try {
      if (nextOverride) {
        localStorage.setItem('color-scheme', nextOverride);
      } else {
        localStorage.removeItem('color-scheme');
      }
    } catch {
      // Still apply theme to the document even if storage is unavailable.
    }
  }

  const nextLabel = effectiveScheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className="icon-btn"
      onClick={handleToggle}
      aria-label={nextLabel}
      title={
        override
          ? `${nextLabel} (currently pinned ${override})`
          : `${nextLabel} (following system)`
      }
    >
      {effectiveScheme === 'dark' ? (
        <Sun size={15} aria-hidden="true" />
      ) : (
        <Moon size={15} aria-hidden="true" />
      )}
      <span>{effectiveScheme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}
