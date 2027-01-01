import consultationPhoto from '../../assets/images/login-consultation.webp';
import AppImage from '../common/AppImage';

// The four slots of the logo at full size: three open onto the photo and the teal one holds today's date.
export default function SlotPortrait() {
  const today = new Date();

  return (
    <div className="slot-portrait">
      <AppImage src={consultationPhoto} alt="Doctor smiling while talking with a patient" />
      <p className="slot-today">
        <span>{today.toLocaleDateString('en-GB', { weekday: 'long' })}</span>
        <strong>{today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</strong>
      </p>
    </div>
  );
}
