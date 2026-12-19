# MediSlot – Frontend Technical Design & 10-Day Plan

**Stack:** React + Vite (JavaScript) + React Router + Axios + Bootstrap
**Companion file:** `MediSlot_Backend_Plan.md` (Spring Boot API, database, JWT)
**Goal:** one app, one login page, three role-based dashboards (Admin, Doctor, Patient) that stay correct when many users click at the same time.

---

## 0. At a glance

| Item | Decision |
|---|---|
| Language | JavaScript (`.jsx`). TypeScript is optional, skip it to save time |
| UI library | Bootstrap 5 + React-Bootstrap. **No custom design system** |
| Routing | React Router v6+ with `ProtectedRoute` per role |
| State | React Context for auth. Everything else is local `useState`. **No Redux** |
| HTTP | One Axios instance that adds the JWT and handles 401 |
| Pages | 3 public + 6 admin + 4 doctor + 4 patient = **17 pages** (plus NotFound and Unauthorized) |
| Token storage | `localStorage` (simple for this project, see note in 2.2) |

> **Working alone?** The backend plan is about 2 days ahead of this one, so each frontend day below already has its API ready. Do the backend task of the day first, then the frontend task. If you fall behind, use the cut list in section 11.

---

## 1. Setup

```bash
npm create vite@latest medislot-frontend -- --template react
cd medislot-frontend
npm install react-router-dom axios bootstrap react-bootstrap react-toastify jwt-decode
npm run dev                  # http://localhost:5173
```

`vite.config.js` (the proxy means **no CORS setup is needed** in the backend):

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8080' },
  },
});
```

`main.jsx` imports `bootstrap/dist/css/bootstrap.min.css` and `react-toastify/dist/ReactToastify.css`.

---

## 2. Single login for Admin, Doctor and Patient

### 2.1 The idea

There is **one** `/login` page. The backend returns `{ token, user: { role, ... } }`. The frontend then:

1. saves the token,
2. sends the user to the dashboard of their role,
3. shows only that role's menu,
4. blocks every other role's URLs.

```
/login  -->  POST /api/auth/login  -->  { token, user: { role: "DOCTOR", mustChangePassword } }
                                              |
                      mustChangePassword? --> /change-password  (cannot leave until done)
                                              |
                      role ADMIN   --> /admin     (Admin layout + admin menu)
                      role DOCTOR  --> /doctor    (Doctor layout + doctor menu)
                      role PATIENT --> /patient   (Patient layout + patient menu)
```

### 2.2 Rules

- **Patients** register themselves on `/register`. **Doctors** are created by the Admin. The **Admin** is created by the backend on first start. So the register page never asks for a role.
- The UI hides what a role cannot use, but **the backend is what really protects the data** (it returns 403). Hiding menu items is only for convenience.
- On page refresh the app reads the token from storage, calls `GET /api/auth/me` once, and restores the user. While that call runs, show a loader (not the login page).
- Any `401` response clears the session and returns to `/login`.
- Token storage: `localStorage` is the simplest option for a 10-day project. Its weakness is that injected scripts can read it, so **never use `dangerouslySetInnerHTML`** and keep dependencies few. (An httpOnly cookie is safer but needs extra backend work.)
- Logout = delete token and user from storage, clear the context, go to `/login`.

### 2.3 Code

`src/constants/roles.js`

```js
export const ROLES = { ADMIN: 'ADMIN', DOCTOR: 'DOCTOR', PATIENT: 'PATIENT' };
export const HOME_BY_ROLE = { ADMIN: '/admin', DOCTOR: '/doctor', PATIENT: '/patient' };
```

`src/utils/tokenStorage.js`

```js
const TOKEN_KEY = 'medislot_token';
const USER_KEY = 'medislot_user';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const getStoredUser = () => {
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
};
export const saveSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
```

`src/api/axiosClient.js` (every API file uses this one instance)

```js
import axios from 'axios';
import { getToken, clearSession } from '../utils/tokenStorage';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginCall = err.config?.url?.includes('/auth/login');
    if (err.response?.status === 401 && !isLoginCall) {
      clearSession();
      window.location.assign('/login');
    }
    return Promise.reject(err);
  }
);

export default api;
```

`src/context/AuthContext.jsx`

```jsx
import { createContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { getToken, getStoredUser, saveSession, clearSession } from '../utils/tokenStorage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [loading, setLoading] = useState(Boolean(getToken()));   // only wait if a token exists

  useEffect(() => {
    if (!getToken()) return;
    authApi.me()
      .then((res) => setUser(res.data))
      .catch(() => { clearSession(); setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await authApi.login({ email, password });
    saveSession(data.token, data.user);
    setUser(data.user);
    return data.user;                         // LoginPage decides where to go
  };

  const logout = () => { clearSession(); setUser(null); };
  const markPasswordChanged = () => setUser((u) => ({ ...u, mustChangePassword: false }));

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, markPasswordChanged }}>
      {children}
    </AuthContext.Provider>
  );
}
```

`src/routes/ProtectedRoute.jsx`

```jsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/common/Loader';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (user.mustChangePassword && location.pathname !== '/change-password')
    return <Navigate to="/change-password" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role))
    return <Navigate to="/unauthorized" replace />;

  return <Outlet />;
}
```

`src/routes/AppRoutes.jsx`

```jsx
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>                       {/* any logged-in user */}
        <Route path="/" element={<RoleRedirect />} />            {/* sends to /admin, /doctor or /patient */}
        <Route path="/change-password" element={<ChangePasswordPage />} />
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

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
```

`src/config/menuConfig.js` (the sidebar is built from this, so adding a screen is a one-line change)

```js
export const MENU = {
  ADMIN: [
    { label: 'Dashboard',    path: '/admin',              end: true },
    { label: 'Doctors',      path: '/admin/doctors' },
    { label: 'Patients',     path: '/admin/patients' },
    { label: 'Appointments', path: '/admin/appointments' },
  ],
  DOCTOR: [
    { label: 'Dashboard',        path: '/doctor',          end: true },
    { label: 'Pending Requests', path: '/doctor/requests' },
    { label: "Today's List",     path: '/doctor/today' },
    { label: 'Upcoming',         path: '/doctor/upcoming' },
  ],
  PATIENT: [
    { label: 'Dashboard',       path: '/patient',              end: true },
    { label: 'Find Doctors',    path: '/patient/doctors' },
    { label: 'My Appointments', path: '/patient/appointments' },
  ],
};
```

`DashboardLayout.jsx` reads `MENU[user.role]`, renders `<Sidebar />`, `<Topbar />` (name, role badge, logout) and `<Outlet />`. **One layout component serves all three roles.**

`LoginPage.jsx` behaviour:

```jsx
const user = await login(email, password);
navigate(user.mustChangePassword ? '/change-password' : HOME_BY_ROLE[user.role], { replace: true });
```

If the user is already logged in, `LoginPage` redirects straight to their dashboard.

---

## 3. Screens and the API each one uses

Paths below are relative to `/api` (see the backend plan, section 6).

### Public

| Route | Page | API |
|---|---|---|
| `/login` | LoginPage | `POST /auth/login` |
| `/register` | RegisterPage (patient only) | `POST /auth/register` |
| `/change-password` | ChangePasswordPage | `POST /auth/change-password` |

### Admin

| Route | Page | What it shows | API |
|---|---|---|---|
| `/admin` | AdminDashboard | 4 count cards: doctors, patients, appointments, pending | `GET /admin/dashboard` |
| `/admin/doctors` | DoctorsList | Table with search, status badge, activate or deactivate, links to edit and timings | `GET /admin/doctors`, `PATCH /admin/doctors/{id}/status` |
| `/admin/doctors/new` and `/:id/edit` | DoctorForm | Name, email, phone, temporary password (new only), specialization, qualification, experience | `GET /specializations`, `POST /admin/doctors`, `GET` and `PUT /admin/doctors/{id}` |
| `/admin/doctors/:id/availability` | DoctorAvailability | Weekly timings table, add timing form (day, from, to) | `GET` and `POST /admin/doctors/{id}/availability`, `PUT` and `DELETE /admin/availability/{id}` |
| `/admin/patients` | PatientsList | Read-only table with search | `GET /admin/patients` |
| `/admin/appointments` | AllAppointments | Filters (status, doctor, date) + table | `GET /admin/appointments` |

### Doctor

| Route | Page | What it shows | API |
|---|---|---|---|
| `/doctor` | DoctorDashboard | 3 count cards | `GET /doctor/dashboard` |
| `/doctor/requests` | PendingRequests | Pending list with Approve and Reject (reject asks for a remark) | `GET /doctor/appointments?status=PENDING`, `PATCH .../{id}/approve`, `PATCH .../{id}/reject` |
| `/doctor/today` | TodayAppointments | Today's confirmed appointments with patient details | `GET /doctor/appointments/today` |
| `/doctor/upcoming` | UpcomingAppointments | Future confirmed appointments | `GET /doctor/appointments?status=CONFIRMED&upcoming=true` |

### Patient

| Route | Page | What it shows | API |
|---|---|---|---|
| `/patient` | PatientDashboard | Next 5 appointments, button "Book appointment" | `GET /patient/appointments?size=5` |
| `/patient/doctors` | FindDoctors | Doctor cards, filter by specialization | `GET /specializations`, `GET /doctors` |
| `/patient/doctors/:id/book` | BookAppointment | Doctor summary, date picker, slot grid, reason, Submit | `GET /doctors/{id}`, `GET /doctors/{id}/slots?date=`, `POST /patient/appointments` |
| `/patient/appointments` | MyAppointments | Status filter, table, Cancel button for allowed rows | `GET /patient/appointments`, `PATCH /patient/appointments/{id}/cancel` |

---

## 4. Key screen behaviour

### 4.1 Booking screen (the most important page)

1. Date picker: `min` = today, `max` = today + 30 days (same rule as the backend).
2. When the date changes, call the slots API and show a grid of buttons:
   - `AVAILABLE` = selectable, `BOOKED` = disabled and greyed, selected = highlighted.
   - No slots returned = message "Doctor is not available on this day".
3. Enter a reason (required, max 255 characters).
4. Submit: disable the button and show a spinner **until the response arrives**.
5. Success: toast "Request sent. Waiting for the doctor" and go to My Appointments.
6. HTTP 409 (slot taken meanwhile): toast the backend message, **clear the selected slot and reload the slots**.

### 4.2 Doctor pending requests

- Each row: patient name and phone, date, time, reason, Approve and Reject buttons.
- Approve: confirm dialog, then `PATCH`. While running, disable both buttons of that row.
- 409 on approve (someone already took the slot, or the request changed): toast the message, then **reload the list**. Do not retry automatically.
- Reject opens a modal with a required remark field.
- A **Refresh** button reloads the list (no polling needed in v1).

### 4.3 Admin availability

- Form: weekday dropdown (Monday to Sunday = 1 to 7), from time, to time. Slot size is fixed at 30 minutes and sent as `slotMinutes: 30`.
- Show the backend validation message (overlap, not a multiple of 30 minutes) directly under the form.
- Table of existing timings with Delete.

### 4.4 Status badges (one component, used everywhere)

| Status | Bootstrap colour |
|---|---|
| PENDING | warning |
| CONFIRMED | success |
| REJECTED | danger |
| CANCELLED | secondary |

---

## 5. Behaving well when many users are active

These are small habits that prevent most concurrency problems on the client side:

1. **Disable the submit button while a request is in flight.** This alone removes most double bookings from double clicks.
2. **Never retry automatically** on 409. Show the message and reload the data.
3. **Reload after every write** (approve, reject, cancel, create) instead of trusting local state.
4. **Slots are never cached.** Always fetch when the date or doctor changes, and again after any 409.
5. Treat `409` as a normal situation, not an error screen: it means "someone else was faster". Use a toast, refresh, continue.
6. Show a friendly message for `500` ("Something went wrong, please try again") and never print raw error objects.

A shared helper keeps this consistent:

```js
// src/utils/errorMessage.js
export const getErrorMessage = (err) =>
  err.response?.data?.message || 'Something went wrong. Please try again.';
```

---

## 6. UI standards

| Topic | Standard |
|---|---|
| Every data page | Shows **loading** (spinner), **error** (alert with retry) and **empty** (message) states |
| Forms | Controlled inputs, required-field validation before sending, show `fieldErrors` from the backend next to the field |
| Lists | Paged with the shared `Pagination` component (10 per page) |
| Dates and times | Use `utils/formatters.js`: `12 Dec 2026`, `10:00 AM`. API format is `yyyy-MM-dd` and `HH:mm` |
| Messages | `react-toastify` for success and conflict messages |
| Layout | Bootstrap grid. Must work on a phone width (patients will use phones) |
| Naming | Components `PascalCase.jsx`, hooks `useThing.js`, API files `thingApi.js` |
| Confirmations | Approve, reject, cancel and deactivate always ask first (`ConfirmModal`) |

`useFetch` hook (keeps pages short):

```js
// src/hooks/useFetch.js
import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/errorMessage';

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await fetcher(); setData(res.data); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, deps);                                     // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
}
```

---

## 7. Folder structure

```
medislot-frontend/
├── index.html
├── package.json
├── vite.config.js                    # dev server + /api proxy to http://localhost:8080
├── .env.example                      # (optional) VITE_APP_NAME
├── .gitignore
├── README.md
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                      # imports Bootstrap CSS, wraps <App/> in BrowserRouter + AuthProvider + ToastContainer
    ├── App.jsx                       # renders <AppRoutes />
    │
    ├── api/                          # ONE file per backend area, all use axiosClient
    │   ├── axiosClient.js            # baseURL /api, adds JWT, handles 401
    │   ├── authApi.js                # login, register, me, changePassword
    │   ├── doctorApi.js              # list, getById, getSlots (shared endpoints)
    │   ├── specializationApi.js
    │   ├── adminApi.js               # dashboard, doctors CRUD, availability, patients, appointments
    │   ├── doctorPortalApi.js        # dashboard, appointments, today, approve, reject
    │   └── patientApi.js             # create appointment, my appointments, cancel
    │
    ├── context/
    │   └── AuthContext.jsx           # user, loading, login, logout, markPasswordChanged
    │
    ├── hooks/
    │   ├── useAuth.js                # useContext(AuthContext)
    │   └── useFetch.js               # data / loading / error / reload
    │
    ├── constants/
    │   ├── roles.js                  # ROLES, HOME_BY_ROLE
    │   └── appointmentStatus.js      # status list + badge colours
    │
    ├── config/
    │   └── menuConfig.js             # sidebar items per role
    │
    ├── routes/
    │   ├── AppRoutes.jsx             # all routes (section 2.3)
    │   ├── ProtectedRoute.jsx        # login check, role check, forced password change
    │   └── RoleRedirect.jsx          # "/" -> HOME_BY_ROLE[user.role]
    │
    ├── layouts/
    │   ├── AuthLayout.jsx            # centred card for login and register
    │   └── DashboardLayout.jsx       # Sidebar + Topbar + <Outlet/>, shared by all three roles
    │
    ├── components/
    │   ├── common/
    │   │   ├── Sidebar.jsx           # builds links from MENU[role]
    │   │   ├── Topbar.jsx            # user name, role badge, logout, mobile menu toggle
    │   │   ├── Loader.jsx
    │   │   ├── ErrorAlert.jsx        # message + Retry button
    │   │   ├── EmptyState.jsx
    │   │   ├── StatusBadge.jsx       # PENDING / CONFIRMED / REJECTED / CANCELLED
    │   │   ├── ConfirmModal.jsx      # "Are you sure?" dialog
    │   │   ├── Pagination.jsx
    │   │   ├── StatCard.jsx          # number + label for dashboards
    │   │   └── FormField.jsx         # label + input + error text
    │   ├── appointments/
    │   │   ├── AppointmentTable.jsx  # shared table; columns and row actions come from props
    │   │   ├── RejectModal.jsx       # remark input for doctors
    │   │   └── SlotGrid.jsx          # slot buttons (AVAILABLE / BOOKED / selected)
    │   └── doctors/
    │       ├── DoctorCard.jsx        # used in FindDoctors
    │       └── AvailabilityForm.jsx  # weekday + from + to
    │
    ├── pages/
    │   ├── auth/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   └── ChangePasswordPage.jsx
    │   ├── admin/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── DoctorsList.jsx
    │   │   ├── DoctorForm.jsx         # create and edit in one component
    │   │   ├── DoctorAvailability.jsx
    │   │   ├── PatientsList.jsx
    │   │   └── AllAppointments.jsx
    │   ├── doctor/
    │   │   ├── DoctorDashboard.jsx
    │   │   ├── PendingRequests.jsx
    │   │   ├── TodayAppointments.jsx
    │   │   └── UpcomingAppointments.jsx
    │   ├── patient/
    │   │   ├── PatientDashboard.jsx
    │   │   ├── FindDoctors.jsx
    │   │   ├── BookAppointment.jsx
    │   │   └── MyAppointments.jsx
    │   └── common/
    │       ├── NotFound.jsx
    │       └── Unauthorized.jsx
    │
    ├── utils/
    │   ├── tokenStorage.js           # get / save / clear token and user
    │   ├── errorMessage.js           # getErrorMessage(err)
    │   ├── formatters.js             # date, time, weekday names
    │   └── dateRules.js              # today, today + 30 days (booking window)
    │
    └── styles/
        └── app.css                   # only small overrides (sidebar width, slot button sizes)
```

Folder rules:
- **A page never calls Axios directly.** It calls a function from `api/`.
- **One layout, three menus.** Do not copy layouts per role.
- A component used by two or more pages goes to `components/`. A component used by one page stays in that page's file.
- No business rules in the frontend beyond input checks. The backend decides.

---

## 8. Integration with the backend

| Topic | Agreement |
|---|---|
| Base URL | `/api` (proxied to `http://localhost:8080` by Vite) |
| Auth header | `Authorization: Bearer <token>` |
| Dates and times | `yyyy-MM-dd` and `HH:mm` strings |
| Paging | `?page=0&size=10`, response `{ content, page, size, totalElements, totalPages }` |
| Errors | `{ status, message, fieldErrors }`. Show `message`, map `fieldErrors` to inputs |
| Status codes | 400 fix input, 401 login again, 403 not allowed, 404 not found, **409 conflict (reload and tell the user)** |
| Swagger | `http://localhost:8080/swagger-ui.html` lists every endpoint to test before building a page |

---

## 9. 10-day plan (frontend)

| Day | Work | Needs from backend | Done when |
|---|---|---|---|
| **1** | Create the Vite project, install packages, set up the proxy and folder structure. Build `DashboardLayout`, `Sidebar`, `Topbar`, `Loader`, `StatusBadge`, `StatCard` with static data | nothing | App runs, layout and menu render, folders match section 7 |
| **2** | `LoginPage`, `RegisterPage`, `AuthContext`, `axiosClient`, `ProtectedRoute`, `RoleRedirect`, `AppRoutes` with placeholder dashboards | Day 2 (login ready by end of day, use Swagger/Postman meanwhile) | Three placeholder dashboards open only for their role. Wrong role goes to `/unauthorized` |
| **3** | Connect real login and `/auth/me` session restore. `ChangePasswordPage` with forced redirect. Admin: `AdminDashboard`, `DoctorsList` | Days 2 and 3 | Login works for all 3 roles. Refresh keeps the session. 401 returns to login |
| **4** | Admin: `DoctorForm` (create and edit) and activate or deactivate. `DoctorAvailability` page | Days 3 and 4 | Admin creates a doctor and adds Monday 10:00 to 13:00 |
| **5** | Patient: `FindDoctors` with specialization filter, `DoctorCard`. Start `BookAppointment`: date picker and `SlotGrid` | Day 4 (slots API) | Slots of the sample doctor show correctly as available and booked |
| **6** | Patient: finish `BookAppointment` (submit, 409 handling) and `MyAppointments` with cancel. `PatientDashboard` | Days 5 and 6 | Patient books and cancels. Booking a just-taken slot shows a clear message and reloads slots |
| **7** | Doctor: `PendingRequests` with approve and `RejectModal`. `TodayAppointments`, `UpcomingAppointments`, `DoctorDashboard` | Day 6 | Doctor approves and rejects. Approving a slot already taken shows the conflict message |
| **8** | Admin: `PatientsList`, `AllAppointments` with filters, `Pagination` everywhere | Day 7 | All 17 pages exist and work |
| **9** | Polish: loading, error and empty states on every page. Form validation. Mobile layout check. Confirm dialogs | Day 9 fixes | No page shows a blank screen on error. Works at phone width |
| **10** | Full test of all three roles (section 10), fix bugs, README, rehearse the demo | everything | Checklist in section 10 passes |

---

## 10. Manual test checklist

**Login and roles**
- [ ] Admin, doctor and patient log in from the same page and land on different dashboards
- [ ] Each role sees only its own menu
- [ ] Typing another role's URL (for example `/admin` as a patient) goes to `/unauthorized`
- [ ] Refreshing any page keeps the user logged in
- [ ] A new doctor is forced to change the temporary password
- [ ] Logout clears everything. The back button does not show protected data
- [ ] Wrong password shows "Invalid email or password"

**Booking flow**
- [ ] Admin creates a doctor and timings. Patient sees the doctor and correct slots
- [ ] Patient requests a slot. Doctor sees it under Pending
- [ ] Doctor approves. Patient sees CONFIRMED. The slot is BOOKED for everyone else
- [ ] Doctor rejects with a remark. Patient sees the remark
- [ ] Patient cancels a pending request

**Many users at once (the L&C demo)**
- [ ] Two patients in two browsers request the same slot. Both succeed as PENDING
- [ ] Doctor approves one. The other request becomes REJECTED
- [ ] Doctor opens the pending list in two tabs and clicks Approve on two requests for the same slot almost together. One succeeds, the other shows the conflict message and reloads
- [ ] Double-clicking Submit creates only one request

---

## 11. If you fall behind (cut in this order)

1. Admin `PatientsList` (read-only, nobody will miss it).
2. Appointment filters for admin: keep only the status filter.
3. Edit doctor: allow create and deactivate only.
4. Admin availability screen: load timings with a SQL script and show them read-only.
5. Forced password change page.
6. **Never cut:** the single login flow, role-based routing, the booking screen and the doctor approve and reject screen with 409 handling.

---

## 12. Definition of done

- [ ] One login page serves all three roles and routes by role
- [ ] Every protected route rejects the wrong role
- [ ] All 17 pages implemented with loading, error and empty states
- [ ] Booking and approving handle `409` gracefully (message plus reload)
- [ ] No Axios calls inside pages, no hard-coded URLs other than `/api`
- [ ] Works on a phone-width screen
- [ ] README with setup, the Vite proxy note and test accounts
