import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../components/layout/AdminLayout';
import { PublicLayout } from '../components/layout/PublicLayout';
import { LoadingState } from '../components/ui/LoadingState';
import { LoginPage } from '../pages/LoginPage';
import { Verify2FAPage } from '../pages/Verify2FAPage';
import { NotFoundPage } from '../pages/NotFoundPage';

const HomePage = lazy(() => import('../pages/public/HomePage').then((module) => ({ default: module.HomePage })));
const PublicCatalogPage = lazy(() => import('../pages/public/PublicCatalogPage').then((module) => ({ default: module.PublicCatalogPage })));
const BookDetailPage = lazy(() => import('../pages/public/BookDetailPage').then((module) => ({ default: module.BookDetailPage })));
const LocationsPage = lazy(() => import('../pages/public/LocationsPage').then((module) => ({ default: module.LocationsPage })));
const EventsPage = lazy(() => import('../pages/public/EventsPage').then((module) => ({ default: module.EventsPage })));
const EventDetailPage = lazy(() => import('../pages/public/EventDetailPage').then((module) => ({ default: module.EventDetailPage })));
const ServicesPage = lazy(() => import('../pages/public/ServicesPage').then((module) => ({ default: module.ServicesPage })));
const LoansPage = lazy(() => import('../pages/public/LoansPage').then((module) => ({ default: module.LoansPage })));
const ContactPage = lazy(() => import('../pages/public/ContactPage').then((module) => ({ default: module.ContactPage })));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage').then((module) => ({ default: module.AdminDashboardPage })));
const AdminBooksPage = lazy(() => import('../pages/admin/AdminBooksPage').then((module) => ({ default: module.AdminBooksPage })));
const AdminBookCopiesPage = lazy(() => import('../pages/admin/AdminBookCopiesPage').then((module) => ({ default: module.AdminBookCopiesPage })));
const AdminLocationsPage = lazy(() => import('../pages/admin/AdminLocationsPage').then((module) => ({ default: module.AdminLocationsPage })));
const AdminReadersPage = lazy(() => import('../pages/admin/AdminReadersPage').then((module) => ({ default: module.AdminReadersPage })));
const AdminLoansPage = lazy(() => import('../pages/admin/AdminLoansPage').then((module) => ({ default: module.AdminLoansPage })));
const AdminReservationsPage = lazy(() => import('../pages/admin/AdminReservationsPage').then((module) => ({ default: module.AdminReservationsPage })));
const AdminEventsPage = lazy(() => import('../pages/admin/AdminEventsPage').then((module) => ({ default: module.AdminEventsPage })));
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage').then((module) => ({ default: module.AdminSettingsPage })));

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingState />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="catalogo" element={<PublicCatalogPage />} />
            <Route path="catalogo/:id" element={<BookDetailPage />} />
            <Route path="ubicaciones" element={<LocationsPage />} />
            <Route path="actividades" element={<EventsPage />} />
            <Route path="actividades/:id" element={<EventDetailPage />} />
            <Route path="servicios" element={<ServicesPage />} />
            <Route path="prestamos" element={<LoansPage />} />
            <Route path="contacto" element={<ContactPage />} />
          </Route>
          <Route path="login" element={<LoginPage />} />
          <Route path="verify-2fa" element={<Verify2FAPage />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="libros" element={<AdminBooksPage />} />
            <Route path="libros/nuevo" element={<AdminBooksPage />} />
            <Route path="libros/:id" element={<AdminBooksPage />} />
            <Route path="ejemplares" element={<AdminBookCopiesPage />} />
            <Route path="ejemplares/nuevo" element={<AdminBookCopiesPage />} />
            <Route path="ubicaciones" element={<AdminLocationsPage />} />
            <Route path="lectores" element={<AdminReadersPage />} />
            <Route path="prestamos" element={<AdminLoansPage />} />
            <Route path="reservas" element={<AdminReservationsPage />} />
            <Route path="actividades" element={<AdminEventsPage />} />
            <Route path="configuracion" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}