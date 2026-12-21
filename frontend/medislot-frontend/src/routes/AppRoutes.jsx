import { Routes, Route } from 'react-router-dom';
import { ROLES } from '../constants/roles';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import RoleRedirect from './RoleRedirect';
import PublicLayout from '../layouts/PublicLayout';
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import NotFound from '../pages/common/NotFound';
import Unauthorized from '../pages/common/Unauthorized';
import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import PatientDashboard from '../pages/patient/PatientDashboard';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<RoleRedirect />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<PublicLayout />}>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route path="/doctor" element={<PublicLayout />}>
          <Route index element={<DoctorDashboard />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route path="/patient" element={<PublicLayout />}>
          <Route index element={<PatientDashboard />} />
        </Route>
      </Route>
    </Routes>
  );
}
