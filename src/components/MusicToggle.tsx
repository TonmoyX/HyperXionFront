'use client';
import { useEffect, useRef, useState } from 'react';

const PREF_KEY = 'hx-music';

/**
 * Background-music on/off button for the navbar. The track, title and volume come from the
 * Control Center (Site settings → Music). Music never starts on its own: browsers block
 * autoplay, so it plays after the visitor presses the button (or, if they left it on last
 * time, on their first click/tap). The header lives in the root layout, so playback
 * continues while navigating between pages.
 */
export function MusicToggle({ src, title, credit, volume = 40 }: { src: string; title?: string; credit?: string; volume?: number }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const target = Math.min(1, Math.max(0.05, volume / 100));

  const fadeTo = (el: HTMLAudioElement, to: number, done?: () => void) => {
    const step = (to - el.volume) / 12;
    let i = 0;
    const t = setInterval(() => {
      i++;
      el.volume = Math.min(1, Math.max(0, el.volume + step));
      if (i >= 12) {
        clearInterval(t);
        el.volume = to;
        done?.();
      }
    }, 40);
  };

  const play = async () => {
    const el = audio.current;
    if (!el) return false;
    try {
      el.volume = 0;
      await el.play();
      fadeTo(el, target);
      setOn(true);
      return true;
    } catch {
      return false; // still blocked until the visitor interacts with the page
    }
  };

  const stop = () => {
    const el = audio.current;
    if (!el) return;
    fadeTo(el, 0, () => el.pause());
    setOn(false);
  };

  // Resume for visitors who left the music on: wait for their first interaction.
  useEffect(() => {
    if (localStorage.getItem(PREF_KEY) !== 'on') return;
    const resume = () => void play();
    window.addEventListener('pointerdown', resume, { once: true });
    window.addEventListener('keydown', resume, { once: true });
    return () => {
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  useEffect(() => {
    if (audio.current && on) audio.current.volume = target;
  }, [target, on]);

  const toggle = async () => {
    if (on) {
      stop();
      localStorage.setItem(PREF_KEY, 'off');
    } else if (await play()) {
      localStorage.setItem(PREF_KEY, 'on');
    }
  };

  const label = on ? 'Turn music off' : 'Turn music on';
  return (
    <>
      <audio ref={audio} src={src} loop preload="none" />
      <button
        type="button"
        onClick={toggle}
        aria-pressed={on}
        aria-label={label}
        title={[label, title, credit].filter(Boolean).join(' — ')}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${on ? 'border-accent/60 bg-accent/15 text-accent shadow-[0_0_18px_rgb(56_189_248/0.35)]' : 'border-line/70 text-muted hover:border-accent/50 hover:text-fg'}`}
      >
        {on ? (
          <span className="flex h-4 items-end gap-[3px]" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="w-[3px] origin-bottom animate-[eq_0.9s_ease-in-out_infinite] rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s`, height: '100%' }} />
            ))}
          </span>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="m22 9-6 6M16 9l6 6" />
          </svg>
        )}
      </button>
    </>
  );
}
