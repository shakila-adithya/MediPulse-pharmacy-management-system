import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicLayout from "./layouts/PublicLayout";
import LandingPage from "./pages/public/LandingPage";
import AboutPage from "./pages/public/AboutPage";
import MedicineSearchPage from "./pages/public/MedicineSearchPage";
import MedicineDetailsPage from "./pages/public/MedicineDetailsPage";
import PharmacyListingPage from "./pages/public/PharmacyListingPage";
import PharmacyDetailsPage from "./pages/public/PharmacyDetailsPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ApprovedPharmacy from "./components/auth/ApprovedPharmacy";
import DashboardLayout from "./layouts/DashboardLayout";
import NotificationsPage from "./pages/account/NotificationsPage";
import ProfilePage from "./pages/account/ProfilePage";
import ReservationsPage from "./pages/customer/ReservationsPage";
import PharmacyOverviewPage from "./pages/pharmacy/PharmacyOverviewPage";
import InventoryPage from "./pages/pharmacy/InventoryPage";
import PharmacyReservationsPage from "./pages/pharmacy/PharmacyReservationsPage";
import PharmacyDetailsFormPage from "./pages/pharmacy/PharmacyDetailsFormPage";
import AdminOverviewPage from "./pages/admin/AdminOverviewPage";
import UsersPage from "./pages/admin/UsersPage";
import AdminPharmaciesPage from "./pages/admin/AdminPharmaciesPage";
import AdminMedicinesPage from "./pages/admin/AdminMedicinesPage";
import ActivityPage from "./pages/admin/ActivityPage";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/medicines" element={<ProtectedRoute><MedicineSearchPage /></ProtectedRoute>} />
              <Route path="/medicines/:id" element={<ProtectedRoute><MedicineDetailsPage /></ProtectedRoute>} />
              <Route path="/pharmacies" element={<ProtectedRoute><PharmacyListingPage /></ProtectedRoute>} />
              <Route path="/pharmacies/:id" element={<ProtectedRoute><PharmacyDetailsPage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/reservations" element={<ProtectedRoute roles={["CUSTOMER"]}><ReservationsPage /></ProtectedRoute>} />
              <Route path="/pharmacy" element={<ProtectedRoute roles={["PHARMACY"]}><DashboardLayout area="pharmacy" /></ProtectedRoute>}>
                <Route index element={<ApprovedPharmacy><PharmacyOverviewPage /></ApprovedPharmacy>} />
                <Route path="inventory" element={<ApprovedPharmacy><InventoryPage /></ApprovedPharmacy>} />
                <Route path="reservations" element={<ApprovedPharmacy><PharmacyReservationsPage /></ApprovedPharmacy>} />
                <Route path="details" element={<PharmacyDetailsFormPage />} />
              </Route>
              <Route path="/admin" element={<ProtectedRoute roles={["ADMIN"]}><DashboardLayout area="admin" /></ProtectedRoute>}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="pharmacies" element={<AdminPharmaciesPage />} />
                <Route path="medicines" element={<AdminMedicinesPage />} />
                <Route path="activity" element={<ActivityPage />} />
              </Route>
            </Route>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
