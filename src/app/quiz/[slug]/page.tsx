import { notFound } from 'next/navigation';
import { apiGetOrNull } from '@/lib/api';
import type { QuizDetail } from '@/lib/types';
import { pageMetadata } from '@/lib/seo';
import { DIFFICULTY_LABEL, duration } from '@/lib/format';
import { Badge, Container } from '@/components/ui';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Markdown } from '@/components/Markdown';
import { QuizPlayer } from '@/features/quiz/QuizPlayer';
import { slugParams } from '@/lib/static-params';

/** Prerender every published page at build time; new ones render on first visit (ISR). */
export function generateStaticParams() {
  return slugParams('/quiz');
}

type Props = { params: Promise<{ slug: string }> };
const getQuiz = (slug: string) => apiGetOrNull<QuizDetail>(`/quizzes/${encodeURIComponent(slug)}`, ['quizzes', `quizzes:${slug}`]);

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const q = await getQuiz(slug);
  if (!q) notFound();
  return pageMetadata({ title: `${q.title} Quiz`, description: q.summary, path: `/quiz/${q.slug}` });
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const q = await getQuiz(slug);
  if (!q) notFound();
  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Quiz', href: '/quiz' }, { label: q.title }]} />
      <div className="flex flex-wrap items-center gap-2">
        <Badge color={q.difficulty === 'beginner' ? 'green' : q.difficulty === 'intermediate' ? 'amber' : 'red'}>{DIFFICULTY_LABEL[q.difficulty]}</Badge>
        {q.category && <span className="text-sm text-muted">{q.category.name}</span>}
      </div>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-fg">{q.title}</h1>
      {q.summary && <p className="mt-3 text-lg text-muted">{q.summary}</p>}
      <dl className="mt-6 flex flex-wrap gap-6 text-sm">
        <div>
          <dt className="text-muted">Questions</dt>
          <dd className="font-semibold text-fg">{q.questionCount}</dd>
        </div>
        <div>
          <dt className="text-muted">Points</dt>
          <dd className="font-semibold text-fg">{q.totalPoints}</dd>
        </div>
        <div>
          <dt className="text-muted">Time limit</dt>
          <dd className="font-semibold text-fg">{duration(q.timeLimitSeconds) ?? 'None'}</dd>
        </div>
        <div>
          <dt className="text-muted">Pass mark</dt>
          <dd className="font-semibold text-fg">{q.passingPercentage}%</dd>
        </div>
      </dl>
      {q.descriptionMd && <Markdown source={q.descriptionMd} className="mt-6" />}
      <div className="mt-6">
        <QuizPlayer quiz={{ id: q.id, slug: q.slug, title: q.title, timeLimitSeconds: q.timeLimitSeconds, maxAttemptsPerUser: q.maxAttemptsPerUser }} />
      </div>
    </Container>
  );
}
