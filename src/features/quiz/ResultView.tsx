'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { inlineMarkdown } from '@/lib/inline-md';
import { QuizApiError, quizApi, type AttemptResult } from './client';

export function ResultView({ attemptId }: { attemptId: string }) {
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = quizApi.token(attemptId);
    if (!token) {
      setError('These results are only available in the browser session where the quiz was taken.');
      return;
    }
    quizApi
      .result(attemptId, token)
      .then(setResult)
      .catch((e) => setError(e instanceof QuizApiError ? e.message : 'Could not load results.'));
  }, [attemptId]);

  if (error)
    return (
      <div className="rounded-3xl border border-line/70 bg-surface/80 p-8 text-center">
        <h1 className="font-display text-2xl font-semibold text-fg">Results unavailable</h1>
        <p className="mt-3 text-muted">{error}</p>
        <Link href="/quiz" className="mt-6 inline-block rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-bg">
          Browse quizzes
        </Link>
      </div>
    );
  if (!result) return <div className="h-64 animate-pulse rounded-3xl bg-surface/60" aria-busy="true" aria-label="Loading results" />;

  const pct = Math.round(result.percentage);
  const r = 54;
  const circ = 2 * Math.PI * r;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">Results</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-fg">{result.quiz.title}</h1>

      <section className="mt-6 grid items-center gap-8 rounded-3xl border border-line/70 bg-surface/80 p-8 sm:grid-cols-[auto_1fr]">
        <div className="relative mx-auto h-36 w-36">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r={r} fill="none" stroke="var(--surface-elevated)" strokeWidth="10" />
            <circle cx="60" cy="60" r={r} fill="none" stroke={result.passed ? 'var(--success)' : 'var(--warning)'} strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - pct / 100)} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-3xl font-semibold text-fg">{pct}%</span>
            <span className="text-xs text-muted">score</span>
          </div>
        </div>
        <div>
          <p className={`font-display text-2xl font-semibold ${result.passed ? 'text-emerald-300' : 'text-amber-300'}`}>{result.passed ? 'Mission accomplished! 🚀' : 'Keep exploring!'}</p>
          <p className="mt-1 text-muted">
            Pass mark {result.quiz.passingPercentage}% · {result.passed ? 'Passed' : 'Not passed'}
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-muted">Points</dt>
              <dd className="font-semibold text-fg tabular-nums">
                {result.scorePoints}/{result.maximumPoints}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Correct</dt>
              <dd className="font-semibold text-fg tabular-nums">
                {result.correctCount}/{result.totalQuestions}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Time</dt>
              <dd className="font-semibold text-fg tabular-nums">
                {Math.floor(result.elapsedSeconds / 60)}m {result.elapsedSeconds % 60}s
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="mt-6 space-y-4" aria-label="Answer review">
        <h2 className="font-display text-xl font-semibold text-fg">Review</h2>
        {result.questions.map((q) => (
          <article key={q.questionId} className={`rounded-2xl border p-5 ${q.isCorrect ? 'border-emerald-400/30 bg-emerald-400/5' : 'border-red-400/25 bg-red-400/5'}`}>
            <div className="flex items-start justify-between gap-4">
              <p className="font-medium text-fg">
                <span className="mr-2 text-muted">{q.position}.</span>
                <span dangerouslySetInnerHTML={{ __html: inlineMarkdown(q.questionTextMd) }} />
              </p>
              <span className={`shrink-0 text-sm font-semibold ${q.isCorrect ? 'text-emerald-300' : 'text-red-300'}`}>
                {q.pointsAwarded}/{q.points}
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {q.options.map((o) => {
                const chosen = q.selectedOptionIds.includes(o.id);
                const correct = q.correctOptionIds?.includes(o.id);
                return (
                  <li key={o.id} className={`flex items-center gap-2 ${correct ? 'text-emerald-200' : chosen ? 'text-red-200' : 'text-muted'}`}>
                    <span aria-hidden>{correct ? '✓' : chosen ? '✗' : '·'}</span>
                    {o.optionText}
                    {chosen && <span className="text-xs text-muted">(your answer)</span>}
                  </li>
                );
              })}
            </ul>
            {q.explanationMd && <p className="mt-3 border-t border-line/50 pt-3 text-sm text-muted" dangerouslySetInnerHTML={{ __html: inlineMarkdown(q.explanationMd) }} />}
          </article>
        ))}
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/quiz/${result.quiz.slug}`} className="rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-bg hover:bg-sky-300">
          Try again
        </Link>
        <Link href="/quiz" className="rounded-full border border-line px-6 py-2.5 text-sm text-fg hover:border-accent/60">
          More quizzes
        </Link>
      </div>
    </div>
  );
}
