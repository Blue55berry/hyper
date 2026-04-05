import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/DashboardPage';
import ChurchesPage from './pages/ChurchesPage';
import MembersPage from './pages/MembersPage';
import VolunteersPage from './pages/VolunteersPage';
import FamilyDetailsPage from './pages/FamilyDetailsPage';
import ChurchFamilyView from './pages/ChurchFamilyView';
import FamilyProfilePage from './pages/FamilyProfilePage';
import ChurchGroupView from './pages/ChurchGroupView';
import PaymentsPage from './pages/PaymentsPage';
import VolunteerProfilePage from './pages/VolunteerProfilePage';
import EventsPage from './pages/EventsPage';
import RemindersPage from './pages/RemindersPage';
import BarcodeSearchPage from './pages/BarcodeSearchPage';
import BarcodeListPage from './pages/BarcodeListPage'; 
import BarcodeAreaDetailsPage from './pages/BarcodeAreaDetailsPage';
import ProfilePage from './pages/ProfilePage'; 

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Dashboard Routes - All sub-routes must be defined inside this grouping */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="barcode-search" element={<BarcodeSearchPage />} />
        <Route path="barcode-list" element={<BarcodeListPage />} />
        <Route path="barcode-list/:prefix" element={<BarcodeAreaDetailsPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="reminders" element={<RemindersPage />} />
        <Route path="churches" element={<ChurchesPage />} />
        <Route path="churches/:id/families" element={<ChurchFamilyView />} />
        <Route path="churches/:id/group/:type" element={<ChurchGroupView />} />
        <Route path="family/:id" element={<FamilyProfilePage />} />
        <Route path="members" element={<MembersPage />} />
        <Route path="volunteers" element={<VolunteersPage />} />
        <Route path="volunteers/:id" element={<VolunteerProfilePage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="member/:id" element={<FamilyDetailsPage />} />
      </Route>
    </Routes>
  );
}

export default App;
