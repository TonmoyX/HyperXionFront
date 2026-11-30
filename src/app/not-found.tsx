import { ButtonLink, Container } from '@/components/ui';
import { PlanetOrb } from '@/components/PlanetOrb';

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center py-16 text-center">
      <PlanetOrb slug="pluto" size={110} />
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-accent">404 · Lost in space</p>
      <h1 className="mt-3 font-display text-4xl font-semibold text-fg">This page drifted out of orbit</h1>
      <p className="mt-3 max-w-md text-muted">The page you are looking for does not exist, or it has not been published yet.</p>
      <div className="mt-6 flex gap-3">
        <ButtonLink href="/">Return home</ButtonLink>
        <ButtonLink href="/solar-system" variant="ghost">
          Explore the Solar System
        </ButtonLink>
      </div>
    </Container>
  );
}
