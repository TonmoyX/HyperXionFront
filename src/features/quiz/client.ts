/** Browser-side quiz API client (same-origin /api/v1, proxied to the backend). */

export interface AttemptOption {
  id: string;
  optionText: string;
  media: { url: string; altText: string | null } | null;
}
export interface AttemptQuestion {
  id: string;
  position: number;
  questionTextMd: string;
  questionType: 'single_choice' | 'multiple_select' | 'true_false';
  points: number;
  isRequired: boolean;
  media: { url: string; altText: string | null; width: number | null; height: number | null } | null;
  options: AttemptOption[];
}
export interface StartedAttempt {
  attemptId: string;
  attemptToken: string;
  startedAt: string;
  expiresAt: string;
  timeLimitSeconds: number | null;
  quiz: { id: string; slug: string; title: string; passingPercentage: number };
  questions: AttemptQuestion[];
}
export interface AttemptResult {
  attemptId: string;
  quiz: { id: string; slug: string; title: string; passingPercentage: number };
  scorePoints: number;
  maximumPoints: number;
  percentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  elapsedSeconds: number;
  submittedAt: string;
  showExplanations: boolean;
  questions: {
    position: number;
    questionId: string;
    questionTextMd: string;
    questionType: string;
    points: number;
    pointsAwarded: number;
    isCorrect: boolean;
    selectedOptionIds: string[];
    options: { id: string; optionText: string }[];
    correctOptionIds?: string[];
    explanationMd?: string | null;
  }[];
}

export class QuizApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api/v1${path}`, { ...init, headers: { 'content-type': 'application/json', ...(init.headers ?? {}) }, cache: 'no-store' });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new QuizApiError(res.status, body?.error?.code ?? 'ERROR', body?.error?.message ?? 'Something went wrong. Please try again.');
  return body.data as T;
}

const TOKEN_KEY = (id: string) => `hx-attempt:${id}`;

export function guestId(): string {
  const KEY = 'hx-guest-id';
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID().replace(/-/g, '');
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID().replace(/-/g, '');
  }
}

export const quizApi = {
  start: (quizId: string) => call<StartedAttempt>(`/quizzes/${quizId}/attempts`, { method: 'POST', body: JSON.stringify({ guestSessionId: guestId() }) }),
  submit: (attemptId: string, token: string, answers: { questionId: string; optionIds: string[] }[]) =>
    call<AttemptResult>(`/quiz-attempts/${attemptId}/submit`, { method: 'POST', headers: { 'x-attempt-token': token }, body: JSON.stringify({ answers }) }),
  result: (attemptId: string, token: string) => call<AttemptResult>(`/quiz-attempts/${attemptId}/result`, { headers: { 'x-attempt-token': token } }),
  saveToken: (attemptId: string, token: string) => sessionStorage.setItem(TOKEN_KEY(attemptId), token),
  token: (attemptId: string) => sessionStorage.getItem(TOKEN_KEY(attemptId)),
};
