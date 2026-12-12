import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Scheme = 'light' | 'dark';

function getStoredScheme(): Scheme {
  try {
    return localStorage.getItem('color-scheme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function applyMetaScheme(scheme: Scheme): void {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', scheme);
  }
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  if (themeMeta) {
    themeMeta.setAttribute('content', scheme === 'light' ? '#f4f6fa' : '#090c12');
  }
}

export function ThemeToggle() {
  const [scheme, setScheme] = useState<Scheme>(getStoredScheme);

  useEffect(() => {
    applyMetaScheme(scheme);
  }, [scheme]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme' || event.key === null) {
        const next: Scheme = event.newValue === 'light' ? 'light' : 'dark';
        setScheme(next);
        applyMetaScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  function handleToggle() {
    const next: Scheme = scheme === 'dark' ? 'light' : 'dark';
    setScheme(next);
    applyMetaScheme(next);
    try {
      localStorage.setItem('color-scheme', next);
    } catch {
      // Still apply theme to the document even if storage is unavailable.
    }
  }

  const nextLabel = scheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      className="icon-btn hud-icon-btn theme-toggle-btn"
      onClick={handleToggle}
      aria-label={nextLabel}
      title={nextLabel}
    >
      {scheme === 'dark' ? (
        <Sun size={15} aria-hidden="true" />
      ) : (
        <Moon size={15} aria-hidden="true" />
      )}
    </button>
  );
}
