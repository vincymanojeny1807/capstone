import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedLayout, PublicOnly } from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AllMedicines from './pages/AllMedicines.jsx';
import MedicineFormPage from './pages/MedicineFormPage.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
      <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />

      {/* Everything inside here needs a logged-in user */}
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/medicines" element={<AllMedicines />} />
        <Route path="/medicines/new" element={<MedicineFormPage />} />
        <Route path="/medicines/:id/edit" element={<MedicineFormPage />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
