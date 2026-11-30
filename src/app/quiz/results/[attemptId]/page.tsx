import type { Metadata } from 'next';
import { Container } from '@/components/ui';
import { ResultView } from '@/features/quiz/ResultView';

export const metadata: Metadata = { title: 'Quiz results', robots: { index: false, follow: false } };

/** Results are private to the browser holding the attempt token, so they are loaded client-side. */
export default async function ResultsPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  return (
    <Container className="max-w-3xl py-8 sm:py-10">
      <ResultView attemptId={attemptId} />
    </Container>
  );
}
