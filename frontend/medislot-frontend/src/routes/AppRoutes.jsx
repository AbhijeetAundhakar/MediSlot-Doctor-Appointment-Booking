import { Routes, Route } from 'react-router-dom';
import { ROLES } from '../constants/roles';
import ProtectedRoute from './ProtectedRoute';
import PublicOnlyRoute from './PublicOnlyRoute';
import RoleRedirect from './RoleRedirect';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ChangePasswordPage from '../pages/auth/ChangePasswordPage';
import NotFound from '../pages/common/NotFound';
import Unauthorized from '../pages/common/Unauthorized';
import AdminDashboard from '../pages/admin/AdminDashboard';
import DoctorsList from '../pages/admin/DoctorsList';
import DoctorForm from '../pages/admin/DoctorForm';
import DoctorAvailability from '../pages/admin/DoctorAvailability';
import PatientsList from '../pages/admin/PatientsList';
import AllAppointments from '../pages/admin/AllAppointments';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import PendingRequests from '../pages/doctor/PendingRequests';
import TodayAppointments from '../pages/doctor/TodayAppointments';
import UpcomingAppointments from '../pages/doctor/UpcomingAppointments';
import MyAvailability from '../pages/doctor/MyAvailability';
import PatientDashboard from '../pages/patient/PatientDashboard';
import FindDoctors from '../pages/patient/FindDoctors';
import BookAppointment from '../pages/patient/BookAppointment';
import MyAppointments from '../pages/patient/MyAppointments';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/change-password" element={<ChangePasswordPage />} />
        </Route>
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<RoleRedirect />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="doctors" element={<DoctorsList />} />
          <Route path="doctors/new" element={<DoctorForm />} />
          <Route path="doctors/:id/edit" element={<DoctorForm />} />
          <Route path="doctors/:id/availability" element={<DoctorAvailability />} />
          <Route path="patients" element={<PatientsList />} />
          <Route path="appointments" element={<AllAppointments />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.DOCTOR]} />}>
        <Route path="/doctor" element={<DashboardLayout />}>
          <Route index element={<DoctorDashboard />} />
          <Route path="requests" element={<PendingRequests />} />
          <Route path="today" element={<TodayAppointments />} />
          <Route path="upcoming" element={<UpcomingAppointments />} />
          <Route path="availability" element={<MyAvailability />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.PATIENT]} />}>
        <Route path="/patient" element={<DashboardLayout />}>
          <Route index element={<PatientDashboard />} />
          <Route path="doctors" element={<FindDoctors />} />
          <Route path="doctors/:id/book" element={<BookAppointment />} />
          <Route path="appointments" element={<MyAppointments />} />
        </Route>
      </Route>
    </Routes>
  );
}
