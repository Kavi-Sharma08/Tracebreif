import { MotionConfig } from 'motion/react';
import { CapabilitiesSection } from './CapabilitiesSection';
import { ClosingCtaSection } from './ClosingCtaSection';
import { HeroSection } from './HeroSection';
import { LandingFooter } from './LandingFooter';
import { LandingNav } from './LandingNav';
import { PrinciplesMarquee } from './PrinciplesMarquee';
import { ProblemSection } from './ProblemSection';
import { StoryChaptersSection } from './StoryChaptersSection';

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-midnight text-ink">
        <LandingNav />
        <main>
          <HeroSection />
          <PrinciplesMarquee />
          <ProblemSection />
          <StoryChaptersSection />
          <CapabilitiesSection />
          <ClosingCtaSection />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
