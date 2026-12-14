const CAREER_START_DATE = new Date("2018-05-05");
const EXPERIENCE_MILESTONE_YEARS = 10;
const MS_PER_YEAR = 1000 * 60 * 60 * 24 * 365.25;

export function yearsOfExperience(now: Date): number {
  return Math.floor((now.getTime() - CAREER_START_DATE.getTime()) / MS_PER_YEAR);
}

export function experienceLabel(now: Date): string {
  return yearsOfExperience(now) < EXPERIENCE_MILESTONE_YEARS
    ? `under ${EXPERIENCE_MILESTONE_YEARS} years`
    : `${EXPERIENCE_MILESTONE_YEARS}+ years`;
}
