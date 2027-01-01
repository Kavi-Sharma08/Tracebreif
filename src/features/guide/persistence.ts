import { readStorage, writeStorage } from '../../lib/storage';

const GUIDE_ONBOARDING_KEY = 'tracebrief.guide.onboarding.v1';

export type OnboardingStatus = 'pending' | 'completed' | 'skipped';

export interface GuideOnboardingState {
  status: OnboardingStatus;
  updatedAt?: string;
}

export function loadGuideOnboarding(): GuideOnboardingState {
  const raw = readStorage<unknown>(GUIDE_ONBOARDING_KEY, null);
  if (
    raw &&
    typeof raw === 'object' &&
    'status' in raw &&
    (raw.status === 'pending' ||
      raw.status === 'completed' ||
      raw.status === 'skipped')
  ) {
    return raw as GuideOnboardingState;
  }
  return { status: 'pending' };
}

export function saveGuideOnboarding(status: OnboardingStatus): boolean {
  return writeStorage(GUIDE_ONBOARDING_KEY, {
    status,
    updatedAt: new Date().toISOString(),
  });
}
