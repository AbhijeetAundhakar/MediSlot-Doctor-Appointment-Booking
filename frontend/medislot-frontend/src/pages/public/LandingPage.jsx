import BookingRules from '../../components/landing/BookingRules';
import BookingSteps from '../../components/landing/BookingSteps';
import HeroSection from '../../components/landing/HeroSection';
import RoleViews from '../../components/landing/RoleViews';
import '../../styles/landing.css';

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <BookingSteps />
      <RoleViews />
      <BookingRules />
    </>
  );
}
