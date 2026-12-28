import { useAuth } from '../../hooks/useAuth';
import AppImage from './AppImage';

export default function WelcomeBanner({ text, action, image }) {
  const { user } = useAuth();

  return (
    <section className="accent-gradient text-white rounded-4 position-relative overflow-hidden p-4 p-lg-5 mb-4">
      <div className={image ? 'col-md-7' : 'col-lg-8'}>
        <h1 className="h3 text-white mb-2">Welcome, {user.fullName}</h1>
        <p className="mb-0">{text}</p>
        {action && <div className="mt-4">{action}</div>}
      </div>
      {image && <AppImage src={image} alt="" className="banner-photo d-none d-md-block" />}
    </section>
  );
}
