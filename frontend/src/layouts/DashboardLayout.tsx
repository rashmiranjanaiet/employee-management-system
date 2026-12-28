import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Drawer, IconButton, Tooltip } from '@mui/material';
import Dashboard from '@mui/icons-material/SpaceDashboardOutlined';
import People from '@mui/icons-material/PeopleAltOutlined';
import Business from '@mui/icons-material/DomainOutlined';
import Clock from '@mui/icons-material/AccessTime';
import Leave from '@mui/icons-material/EventNoteOutlined';
import Users from '@mui/icons-material/ManageAccountsOutlined';
import Profile from '@mui/icons-material/AccountCircleOutlined';
import Logout from '@mui/icons-material/LogoutRounded';
import Menu from '@mui/icons-material/MenuRounded';
import { useAuth } from '../context/useAuth';
import { Wordmark } from '../components/common/Wordmark';
import './DashboardLayout.css';

export default function DashboardLayout() {
  const { user, logout, hasAnyRole, isAdmin } = useAuth();
  const directory = hasAnyRole(['ROLE_ADMIN', 'ROLE_HR', 'ROLE_MANAGER']);
  const [open, setOpen] = useState(false);
  const role = user?.roles[0]?.replace('ROLE_', '') ?? 'USER';
  const groups = [
    { title: 'Workspace', items: [
      { icon: Dashboard, label: 'Overview', to: '/dashboard', show: directory },
      { icon: People, label: 'Employees', to: '/employees', show: directory },
      { icon: Business, label: 'Departments', to: '/departments', show: directory },
      { icon: Profile, label: 'My profile', to: '/profile', show: !!user?.employeeId || !directory },
    ] },
    { title: 'Time & leave', items: [
      { icon: Clock, label: 'Attendance', to: '/attendance', show: true },
      { icon: Leave, label: 'Leave requests', to: '/leaves', show: true },
    ] },
    { title: 'Administration', items: [
      { icon: Users, label: 'User accounts', to: '/users', show: isAdmin() },
    ] },
  ];
  const close = () => setOpen(false);
  const sidebar = (
    <div className="daymark-sidebar">
      <Link to="/" onClick={close}><Wordmark /></Link>
      <nav aria-label="Main">
        {groups.map(group => group.items.some(item => item.show) && (
          <div key={group.title}>
            <h2>{group.title}</h2>
            {group.items.filter(item => item.show).map(({ icon: Icon, label, to }) =>
              <NavLink key={to} to={to} onClick={close}><Icon />{label}</NavLink>)}
          </div>
        ))}
      </nav>
      <footer>
        <span>{user?.username[0].toUpperCase()}</span>
        <div><strong>{user?.username}</strong>{role === 'HR' ? role : role[0] + role.slice(1).toLowerCase()}</div>
        <Tooltip title="Sign out"><IconButton aria-label="Sign out" onClick={logout}><Logout fontSize="small" /></IconButton></Tooltip>
      </footer>
    </div>
  );

  return (
    <div className="daymark-shell">
      <header><IconButton aria-label="Open navigation" onClick={() => setOpen(true)}><Menu /></IconButton><Wordmark /></header>
      <aside>{sidebar}</aside>
      <Drawer open={open} onClose={close}>{sidebar}</Drawer>
      <main><Outlet /></main>
    </div>
  );
}
