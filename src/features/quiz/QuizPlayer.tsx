'use client';
/* eslint-disable @next/next/no-img-element */
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { inlineMarkdown } from '@/lib/inline-md';
import { QuizApiError, quizApi, type StartedAttempt } from './client';

type Phase = 'intro' | 'starting' | 'playing' | 'submitting' | 'error';

export function QuizPlayer({ quiz }: { quiz: { id: string; slug: string; title: string; timeLimitSeconds: number | null; maxAttemptsPerUser: number | null } }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('intro');
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const submittedRef = useRef(false);

  const start = async () => {
    setPhase('starting');
    setError(null);
    try {
      const a = await quizApi.start(quiz.id);
      quizApi.saveToken(a.attemptId, a.attemptToken);
      setAttempt(a);
      setAnswers({});
      setIndex(0);
      submittedRef.current = false;
      setPhase('playing');
    } catch (e) {
      setError(e instanceof QuizApiError ? e.message : 'Could not start the quiz.');
      setPhase('error');
    }
  };

  const submit = useCallback(
    async (auto = false) => {
      if (!attempt || submittedRef.current) return; // prevents duplicate submissions
      submittedRef.current = true;
      setPhase('submitting');
      try {
        const payload = attempt.questions.map((q) => ({ questionId: q.id, optionIds: answers[q.id] ?? [] }));
        await quizApi.submit(attempt.attemptId, attempt.attemptToken, payload);
        router.push(`/quiz/results/${attempt.attemptId}`);
      } catch (e) {
        submittedRef.current = false;
        if (e instanceof QuizApiError && e.status === 409) {
          router.push(`/quiz/results/${attempt.attemptId}`);
          return;
        }
        setError(e instanceof QuizApiError ? e.message : auto ? 'Time is up, but we could not submit your answers.' : 'Submission failed. Please try again.');
        setPhase(e instanceof QuizApiError && e.code === 'ATTEMPT_EXPIRED' ? 'error' : 'playing');
      }
    },
    [attempt, answers, router],
  );

  // Countdown (the server enforces the limit; this is the visible timer + auto-submit)
  useEffect(() => {
    if (phase !== 'playing' || !attempt?.timeLimitSeconds) return;
    const end = new Date(attempt.expiresAt).getTime();
    const tick = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) void submit(true);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [phase, attempt, submit]);

  // Warn before leaving mid-quiz
  useEffect(() => {
    if (phase !== 'playing') return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [phase]);

  const answeredCount = useMemo(() => Object.values(answers).filter((a) => a.length > 0).length, [answers]);

  if (phase === 'intro' || phase === 'starting' || phase === 'error') {
    return (
      <div className="rounded-3xl border border-line/70 bg-surface/80 p-8 text-center">
        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}
        <p className="text-muted">{quiz.timeLimitSeconds ? 'The timer starts as soon as you begin.' : 'No timer on this one, so take your time.'}</p>
        {quiz.maxAttemptsPerUser && <p className="mt-1 text-sm text-muted">Attempts allowed: {quiz.maxAttemptsPerUser}</p>}
        <button
          type="button"
          onClick={start}
          disabled={phase === 'starting'}
          className="mt-6 rounded-full bg-accent px-7 py-3 font-semibold text-bg shadow-[0_0_30px_-8px_rgb(56_189_248/0.8)] transition hover:bg-sky-300 disabled:opacity-60"
        >
          {phase === 'starting' ? 'Preparing…' : phase === 'error' ? 'Try again' : 'Start quiz'}
        </button>
      </div>
    );
  }

  if (!attempt) return null;
  const q = attempt.questions[index];
  const selected = answers[q.id] ?? [];
  const multi = q.questionType === 'multiple_select';
  const toggle = (optionId: string) =>
    setAnswers((prev) => {
      const cur = prev[q.id] ?? [];
      const next = multi ? (cur.includes(optionId) ? cur.filter((x) => x !== optionId) : [...cur, optionId]) : [optionId];
      return { ...prev, [q.id]: next };
    });
  const last = index === attempt.questions.length - 1;
  const mm = remaining !== null ? `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}` : null;

  return (
    <section aria-label="Quiz" className="rounded-3xl border border-line/70 bg-surface/80 p-6 sm:p-8">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          Question <span className="font-semibold text-fg">{index + 1}</span> of {attempt.questions.length}
        </span>
        {mm && (
          <span className={`rounded-full px-3 py-1 font-mono tabular-nums ${remaining! < 30 ? 'bg-red-400/15 text-red-300' : 'bg-elevated text-fg'}`} aria-live="polite" aria-label={`Time remaining ${mm}`}>
            ⏱ {mm}
          </span>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-elevated">
        <div className="h-full bg-gradient-to-r from-accent to-accent-2 transition-all" style={{ width: `${((index + 1) / attempt.questions.length) * 100}%` }} />
      </div>

      <fieldset className="mt-6">
        <legend className="font-display text-xl font-semibold leading-snug text-fg sm:text-2xl">
          <span dangerouslySetInnerHTML={{ __html: inlineMarkdown(q.questionTextMd) }} />
        </legend>
        <p className="mt-2 text-sm text-muted">
          {multi ? 'Select all that apply.' : 'Select one answer.'} · {q.points} point{q.points === 1 ? '' : 's'}
        </p>
        {q.media && <img src={q.media.url} alt={q.media.altText ?? ''} width={q.media.width ?? undefined} height={q.media.height ?? undefined} className="mt-5 max-h-72 rounded-xl object-contain" />}
        <div className="mt-6 grid gap-3">
          {q.options.map((o, i) => {
            const on = selected.includes(o.id);
            return (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${on ? 'border-accent bg-accent/10 text-fg' : 'border-line bg-bg/40 text-muted hover:border-accent/50 hover:text-fg'}`}
              >
                <input type={multi ? 'checkbox' : 'radio'} name={`q-${q.id}`} checked={on} onChange={() => toggle(o.id)} className="sr-only" />
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center ${multi ? 'rounded-md' : 'rounded-full'} border text-xs font-semibold ${on ? 'border-accent bg-accent text-bg' : 'border-line'}`}>
                  {on ? '✓' : String.fromCharCode(65 + i)}
                </span>
                <span>{o.optionText}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0} className="rounded-full border border-line px-5 py-2.5 text-sm text-fg disabled:opacity-40">
          ← Previous
        </button>
        <span className="text-xs text-muted">
          {answeredCount}/{attempt.questions.length} answered
        </span>
        {last ? (
          <button
            type="button"
            onClick={() => {
              if (answeredCount < attempt.questions.length && !window.confirm('Some questions are unanswered. Submit anyway?')) return;
              void submit();
            }}
            disabled={phase === 'submitting'}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-bg hover:bg-sky-300 disabled:opacity-60"
          >
            {phase === 'submitting' ? 'Scoring…' : 'Submit answers'}
          </button>
        ) : (
          <button type="button" onClick={() => setIndex((i) => i + 1)} className="rounded-full bg-elevated px-6 py-2.5 text-sm font-semibold text-fg hover:bg-line">
            Next →
          </button>
        )}
      </div>

      <nav aria-label="Jump to question" className="mt-6 flex flex-wrap gap-1.5">
        {attempt.questions.map((qq, i) => (
          <button
            key={qq.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Question ${i + 1}${answers[qq.id]?.length ? ', answered' : ''}`}
            aria-current={i === index ? 'step' : undefined}
            className={`h-8 w-8 rounded-lg text-xs font-medium ${i === index ? 'bg-accent text-bg' : answers[qq.id]?.length ? 'bg-accent/20 text-fg' : 'bg-elevated text-muted'}`}
          >
            {i + 1}
          </button>
        ))}
      </nav>
    </section>
  );
}
