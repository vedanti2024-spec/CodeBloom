import type { LessonSeed } from './lessonTypes.ts';
import { ADVANCED_PART_1 } from './advancedPart1.ts';
import { ADVANCED_PART_2 } from './advancedPart2.ts';
import { ADVANCED_EXTRA_LESSONS } from './advancedExtra.ts';

export const ADVANCED_LESSONS: LessonSeed[] = [
  ...ADVANCED_PART_1,
  ...ADVANCED_PART_2,
  ...ADVANCED_EXTRA_LESSONS,
].map((lesson, idx) => ({
  ...lesson,
  orderIndex: idx + 1,
}));
