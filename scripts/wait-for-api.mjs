// Runs before `next build`. Static pages are prerendered with live API data, so wake the API
// first (a sleeping Render free instance needs ~50 s). Never fails the build by itself: if the
// API stays down, pages that can fall back still build and refresh themselves via ISR later.
const base = process.env.API_INTERNAL_URL ?? 'http://localhost:4000/api/v1';
const deadline = Date.now() + Number(process.env.API_WAIT_MS ?? 150_000);
const url = `${base}/site/settings`;

for (let attempt = 1; ; attempt++) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (res.ok) {
      console.log(`[wait-for-api] API ready (attempt ${attempt})`);
      break;
    }
    console.log(`[wait-for-api] API answered ${res.status}, retrying…`);
  } catch (e) {
    console.log(`[wait-for-api] API not reachable yet (${e?.cause?.code ?? e?.name ?? 'error'}), retrying…`);
  }
  if (Date.now() > deadline) {
    console.warn('[wait-for-api] Gave up waiting; building anyway.');
    break;
  }
  await new Promise((r) => setTimeout(r, 5_000));
}
