import { apiGetOrNull } from '@/lib/api';
import type { MissionDetail } from '@/lib/types';

export const getMission = (slug: string) => apiGetOrNull<MissionDetail>(`/missions/${encodeURIComponent(slug)}`, ['missions', `missions:${slug}`]);
