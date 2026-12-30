import { MotionConfig } from 'motion/react';
import { ClosingCtaSection } from './ClosingCtaSection';
import { HeroSection } from './HeroSection';
import { LandingFooter } from './LandingFooter';
import { LandingNav } from './LandingNav';
import { PrinciplesMarquee } from './PrinciplesMarquee';
import { PrinciplesSection } from './PrinciplesSection';
import { ProblemSection } from './ProblemSection';
import { WorkflowSection } from './WorkflowSection';

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-midnight text-ink">
        <LandingNav />
        <main>
          <HeroSection />
          <PrinciplesMarquee />
          <ProblemSection />
          <WorkflowSection />
          <PrinciplesSection />
          <ClosingCtaSection />
        </main>
        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
