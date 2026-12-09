import type { LessonSeed, RichLessonContent } from './lessonTypes.ts';
import { BEGINNER_ENRICHMENTS, type LessonEnrichmentPatch } from './enrichmentBeginner.ts';
import { INTERMEDIATE_ENRICHMENTS } from './enrichmentIntermediate.ts';
import { ADVANCED_ENRICHMENTS } from './enrichmentAdvanced.ts';

const ALL_ENRICHMENTS: Record<string, LessonEnrichmentPatch> = {
  ...BEGINNER_ENRICHMENTS,
  ...INTERMEDIATE_ENRICHMENTS,
  ...ADVANCED_ENRICHMENTS,
};

export function applyLessonEnrichment(lesson: LessonSeed): LessonSeed {
  const patch = ALL_ENRICHMENTS[lesson.slug];
  if (!patch || !lesson.richContent) return lesson;

  const base: RichLessonContent = lesson.richContent;

  const mergedSubtopics =
    base.subtopics && base.subtopics.length > 0 ? base.subtopics : patch.subtopics || [];

  const existingMistakeTitles = new Set((base.commonMistakes || []).map((m) => m.title));
  const mergedMistakes = [
    ...(base.commonMistakes || []),
    ...(patch.extraMistakes || []).filter((m) => !existingMistakeTitles.has(m.title)),
  ];

  const existingExerciseQs = new Set((base.exercises || []).map((e) => e.question));
  const mergedExercises = [
    ...(base.exercises || []),
    ...(patch.extraExercises || []).filter((e) => !existingExerciseQs.has(e.question)),
  ];

  const existingDefs = base.summary?.keyDefinitions || [];
  const mergedDefs = existingDefs.length > 0 ? existingDefs : patch.keyDefinitions || [];

  const existingMainConcepts = base.summary?.mainConcepts || [];
  const mergedMainConcepts =
    existingMainConcepts.length > 0 ? existingMainConcepts : patch.mainConcepts || [];

  return {
    ...lesson,
    richContent: {
      ...base,
      detailedOverview:
        patch.extraOverview && patch.extraOverview.length > 0
          ? [...base.detailedOverview, ...patch.extraOverview]
          : base.detailedOverview,
      conceptQA: patch.conceptQA,
      subtopics: mergedSubtopics,
      commonMistakes: mergedMistakes,
      exercises: mergedExercises,
      summary: {
        revisionNotes: base.summary?.revisionNotes || [],
        keyDefinitions: mergedDefs,
        keySyntax: base.summary?.keySyntax || [],
        mainConcepts: mergedMainConcepts,
      },
    },
  };
}
