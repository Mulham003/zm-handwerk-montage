import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster"
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider } from '@/lib/AuthContext';
import ScrollToTop from './components/ScrollToTop';
import Home from '@/pages/Home';

// Admin, Login und Statusseite werden erst geladen, wenn sie wirklich gebraucht
// werden. Vorher zogen sie die komplette Verwaltungsoberfläche (Diagramme,
// Formulare, Dialoge) in das Start-Bundle jeder Besucherseite.
const Admin = lazy(() => import('@/pages/Admin'));
const Login = lazy(() => import('@/pages/Login'));
const BookingStatus = lazy(() => import('@/pages/BookingStatus'));
const AdminRoute = lazy(() => import('@/components/AdminRoute'));

function LadePlatzhalter() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-live="polite">
      <span className="text-sm text-muted-foreground">Wird geladen …</span>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Suspense fallback={<LadePlatzhalter />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/termin-status" element={<BookingStatus />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
            <Route path="/termine" element={<Navigate to="/admin" replace />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
        <Toaster />
      </Router>
    </AuthProvider>
  )
}

export default App
