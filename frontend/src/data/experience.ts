export const experienceFilters = ['all', 'frontend', 'backend', 'management'] as const;
export type ExperienceFilter = (typeof experienceFilters)[number];

export const experienceEntries: ReadonlyArray<{
  id: 'entryOne' | 'entryTwo' | 'entryThree' | 'entryFour';
  tags: ReadonlyArray<Exclude<ExperienceFilter, 'all'>>;
}> = [
  { id: 'entryOne', tags: ['frontend', 'backend', 'management'] },
  { id: 'entryTwo', tags: ['frontend', 'management'] },
  { id: 'entryThree', tags: ['frontend', 'backend'] },
  { id: 'entryFour', tags: ['backend'] },
];
