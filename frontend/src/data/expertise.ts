export const expertiseIds = ['frontend', 'backend', 'management'] as const;
export type ExpertiseId = (typeof expertiseIds)[number];
