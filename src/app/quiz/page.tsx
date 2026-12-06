import { getCmsPage } from '@/components/cms/CmsPageView';
import { apiGet, apiList, qs, safe } from '@/lib/api';
import type { Difficulty, QuizCard as Q, QuizCategory } from '@/lib/types';
import { landingMetadata } from '@/lib/seo';
import { DIFFICULTY_LABEL } from '@/lib/format';
import { QuizCard } from '@/components/cards';
import { Container, EmptyState, PageHeader } from '@/components/ui';
import { Pagination } from '@/components/Pagination';
import { QuizFilters } from '@/features/quiz/QuizFilters';

export const generateMetadata = () => landingMetadata('quiz', '/quiz', { title: 'Space Quizzes: Test What You Know About the Planets', description: 'Free space and astronomy quizzes. Try the Solar System basics or the history of exploration, then see which answers you got right and why.' }, getCmsPage);

const DIFFS = Object.keys(DIFFICULTY_LABEL) as Difficulty[];

export default async function QuizListPage({ searchParams }: { searchParams: Promise<{ category?: string; difficulty?: string; page?: string }> }) {
  const sp = await searchParams;
  const difficulty = DIFFS.includes(sp.difficulty as Difficulty) ? sp.difficulty : undefined;
  const category = sp.category && /^[a-z0-9-]{1,120}$/.test(sp.category) ? sp.category : undefined;
  const page = Math.max(1, Number(sp.page) || 1);
  const [cats, r] = await Promise.all([
    safe(apiGet<QuizCategory[]>('/quiz-categories', ['quizzes']), []),
    safe(apiList<Q>(`/quizzes${qs({ category, difficulty, page, limit: 12 })}`, ['quizzes']), null),
  ]);
  return (
    <>
      <PageHeader eyebrow="Quiz" title="Space quizzes" subtitle="Quick quizzes on the planets and the history of spaceflight. You'll see the right answers, and why, once you finish." />
      <Container className="py-6">
        <QuizFilters
          categories={cats.map((c) => ({ value: c.slug, label: `${c.name} (${c.quizCount})` }))}
          difficulties={DIFFS.map((d) => ({ value: d, label: DIFFICULTY_LABEL[d] }))}
          category={category}
          difficulty={difficulty}
        />
        <div className="mt-6">
          {r?.items.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {r.items.map((q) => (
                <QuizCard key={q.id} quiz={q} />
              ))}
            </div>
          ) : (
            <EmptyState title="No quizzes match" message="Try another category or difficulty." action={{ label: 'Show all quizzes', href: '/quiz' }} />
          )}
          {r && <Pagination page={r.page} totalPages={r.totalPages} basePath="/quiz" params={{ category, difficulty }} />}
        </div>
      </Container>
    </>
  );
}
