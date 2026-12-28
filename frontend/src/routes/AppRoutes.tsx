import { lazy, Suspense } from 'react';
import { LoadingSpinner } from '../components/common/CommonComponents';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

// Layouts
import DashboardLayout from '../layouts/DashboardLayout';

// Guard
import ProtectedRoute from './ProtectedRoute';

// Pages
import Login from '../pages/auth/Login';
const Unauthorized = lazy(() => import('../pages/Unauthorized'));
const Dashboard = lazy(() => import('../pages/dashboard/Dashboard'));
const EmployeeList = lazy(() => import('../pages/employees/EmployeeList'));
const EmployeeForm = lazy(() => import('../pages/employees/EmployeeForm'));
const EmployeeDetails = lazy(() => import('../pages/employees/EmployeeDetails'));
const DepartmentList = lazy(() => import('../pages/departments/DepartmentList'));
const DepartmentForm = lazy(() => import('../pages/departments/DepartmentForm'));
const DepartmentDetails = lazy(() => import('../pages/departments/DepartmentDetails'));
const Profile = lazy(() => import('../pages/profile/Profile'));
const UserList = lazy(() => import('../pages/users/UserList'));
const CreateUserForm = lazy(() => import('../pages/users/CreateUserForm'));
const AttendanceDashboard = lazy(() => import('../pages/attendance/AttendanceDashboard'));
const LeaveDashboard = lazy(() => import('../pages/leaves/LeaveDashboard'));

/**
 * Root Route tree controller. Handles redirection mapping based on session auth & roles.
 */
const AppRoutes = () => {
  const { isAuthenticated, hasAnyRole } = useAuth();

  // Root Redirection Logic
  const getRootRedirect = () => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    if (!hasAnyRole(['ROLE_MANAGER', 'ROLE_HR', 'ROLE_ADMIN'])) {
      return <Navigate to="/profile" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  };

  return (
    <Suspense fallback={<LoadingSpinner />}>
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : getRootRedirect()} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Main Protected Routes Layout Container */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Employee Module */}
        <Route
          path="/employees"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <EmployeeList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/new"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR']}>
              <EmployeeForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/:id"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <EmployeeDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR']}>
              <EmployeeForm />
            </ProtectedRoute>
          }
        />

        {/* Department Module */}
        <Route
          path="/departments"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <DepartmentList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments/new"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <DepartmentForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments/:id"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <DepartmentDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/departments/:id/edit"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <DepartmentForm />
            </ProtectedRoute>
          }
        />

        {/* User Management — ADMIN only */}
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <UserList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users/new"
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <CreateUserForm />
            </ProtectedRoute>
          }
        />

        {/* Attendance & Leave Management */}
        <Route
          path="/attendance"
          element={
            <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE', 'ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <AttendanceDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaves"
          element={
            <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE', 'ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <LeaveDashboard />
            </ProtectedRoute>
          }
        />

        {/* Employee self-profile view */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['ROLE_EMPLOYEE', 'ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']}>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Fallback routes */}
      <Route path="/" element={getRootRedirect()} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
};

export default AppRoutes;
