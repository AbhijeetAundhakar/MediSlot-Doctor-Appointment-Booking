import DoctorProfileCard from './DoctorProfileCard';

export default function DoctorCardGrid({ doctors, onToggleActive }) {
  return (
    <div className="doctor-grid">
      {doctors.map((doctor) => <DoctorProfileCard key={doctor.id} doctor={doctor} onToggleActive={onToggleActive} />)}
    </div>
  );
}
