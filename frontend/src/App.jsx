import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import TopNav from './Components/Layout/TopNav';
import ProtectedRoute from './Components/Layout/ProtectedRoute';
import DashboardTabs from './Components/Layout/DashboardTabs';
import CustomerLayout from './Components/Layout/CustomerLayout';
import Loading from './Components/Common/Loading';

import Home from './Components/Home/Home';
import Login from './Components/Auth/Login';
import Register from './Components/Auth/Register';

const Overview = lazy(() => import('./Components/Dashboard/CustomerDashboard/Overview'));
const SubmitReadings = lazy(() => import('./Components/Dashboard/CustomerDashboard/SubmitReadings'));
const Bills = lazy(() => import('./Components/Dashboard/CustomerDashboard/Bills'));
const TopUp = lazy(() => import('./Components/Dashboard/CustomerDashboard/TopUp'));
const History = lazy(() => import('./Components/Dashboard/CustomerDashboard/History'));

const Statistics = lazy(() => import('./Components/Dashboard/AdminDashboard/Statistics'));
const Tariffs = lazy(() => import('./Components/Dashboard/AdminDashboard/Tariffs'));
const Customers = lazy(() => import('./Components/Dashboard/AdminDashboard/Customers'));
const CustomerDetail = lazy(() => import('./Components/Dashboard/AdminDashboard/CustomerDetail'));
const MeterReadings = lazy(() => import('./Components/Dashboard/AdminDashboard/MeterReadings'));
const AllBills = lazy(() => import('./Components/Dashboard/AdminDashboard/AllBills'));
const Payments = lazy(() => import('./Components/Dashboard/AdminDashboard/Payments'));

const adminTabs = [
  { to: '/admin', label: 'Statistics', end: true },
  { to: '/admin/tariffs', label: 'Tariffs' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/readings', label: 'Meter readings' },
  { to: '/admin/bills', label: 'Bills' },
  { to: '/admin/payments', label: 'Payments' },
];

// Signed-in users skip the landing / auth pages and go to their dashboard
function GuestOnly({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/customer'} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TopNav />
        <Suspense fallback={<main className="page"><Loading /></main>}>
        <Routes>
          <Route path="/" element={<GuestOnly><Home /></GuestOnly>} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />

          <Route element={<ProtectedRoute role="CUSTOMER" />}>
            <Route path="/customer" element={<CustomerLayout />}>
              <Route index element={<Overview />} />
              <Route path="readings" element={<SubmitReadings />} />
              <Route path="bills" element={<Bills />} />
              <Route path="top-up" element={<TopUp />} />
              <Route path="history" element={<History />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route
              path="/admin"
              element={<DashboardTabs title="Administrator dashboard" subtitle="Shangri-La Power – manage tariffs and view customer data" tabs={adminTabs} />}
            >
              <Route index element={<Statistics />} />
              <Route path="tariffs" element={<Tariffs />} />
              <Route path="customers" element={<Customers />} />
              <Route path="customers/:id" element={<CustomerDetail />} />
              <Route path="readings" element={<MeterReadings />} />
              <Route path="bills" element={<AllBills />} />
              <Route path="payments" element={<Payments />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
