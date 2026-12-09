import type { LessonSeed } from './lessonTypes.ts';
import { INTERMEDIATE_PART_1 } from './intermediatePart1.ts';
import { INTERMEDIATE_PART_2 } from './intermediatePart2.ts';
import { INTERMEDIATE_EXTRA_LESSONS } from './intermediateExtra.ts';

export const INTERMEDIATE_LESSONS: LessonSeed[] = [
  ...INTERMEDIATE_PART_1,
  ...INTERMEDIATE_PART_2,
  ...INTERMEDIATE_EXTRA_LESSONS,
].map((lesson, idx) => ({
  ...lesson,
  orderIndex: idx + 1,
}));
