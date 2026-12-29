import HeroSection from '../../components/landing/HeroSection';
import InfoSection from '../../components/landing/InfoSection';
import { STEPS, ROLES_INFO, FEATURES } from '../../config/landingContent';

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <InfoSection title="How it works" items={STEPS} cols={3} />
      <InfoSection title="Who uses MediSlot" items={ROLES_INFO} cols={3} variant="body-tertiary" />
      <InfoSection title="Why MediSlot" items={FEATURES} cols={4} />
    </>
  );
}
