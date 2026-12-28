import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button } from '@mui/material';
import People from '@mui/icons-material/PeopleAltOutlined';
import Verified from '@mui/icons-material/HowToRegOutlined';
import Business from '@mui/icons-material/DomainOutlined';
import Wallet from '@mui/icons-material/AccountBalanceWalletOutlined';
import Arrow from '@mui/icons-material/ArrowForwardRounded';
import Add from '@mui/icons-material/AddRounded';
import Download from '@mui/icons-material/FileDownloadOutlined';
import Search from '@mui/icons-material/SearchRounded';
import { useAuth } from '../../context/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { employeeService } from '../../services/employeeService';
import { LoadingSpinner } from '../../components/common/CommonComponents';
import { useDebounce } from '../../hooks/useDebounce';
import { downloadCsv } from '../../utils/csv';
import type { DashboardStats, Employee } from '../../types';
import { Distribution, HiringChart } from './Charts';
import './Dashboard.css';

function Directory() {
  const [search, setSearch] = useState('');
  const query = useDebounce(search.trim(), 250);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    employeeService.getAll({ search: query || undefined, size: 6, sort: 'hireDate,desc' })
      .then(page => {
        if (current) { setEmployees(page.content); setFailed(false); }
      })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [query]);

  return (
    <section className="panel directory">
      <div className="panel-header">
        <h2>{query ? 'Search results' : 'Recent hires'}</h2>
        <label className="quick-search"><Search fontSize="small" />
          <input type="search" placeholder="Search employees" aria-label="Search employees"
            value={search} onChange={e => setSearch(e.target.value)} />
        </label>
        <Link to="/employees">View all <Arrow fontSize="inherit" /></Link>
      </div>
      {failed ? <Alert severity="error">Could not load employees. Please refresh.</Alert> :
        <div className="directory-scroll">
          <table>
            <thead><tr><th>Employee</th><th>Department</th><th>Job title</th><th>Hire date</th><th>Status</th></tr></thead>
            <tbody>
              {employees.map(person =>
                <tr key={person.id}>
                  <td><Link to={'/employees/' + person.id}>
                    <span className="initials">{person.firstName[0]}{person.lastName[0]}</span>
                    {person.firstName} {person.lastName}
                  </Link></td>
                  <td>{person.departmentName || 'Unassigned'}</td>
                  <td>{person.jobTitle}</td>
                  <td>{new Date(person.hireDate + 'T00:00:00').toLocaleDateString('en-GB', { dateStyle: 'medium' })}</td>
                  <td><span className={'status ' + person.status}>{person.status === 'ACTIVE' ? 'Active' : 'Inactive'}</span></td>
                </tr>)}
            </tbody>
          </table>
          {!employees.length && <p>{query ? 'No employees match your search.' : 'No employees yet.'}</p>}
        </div>}
    </section>
  );
}

export default function Dashboard() {
  const { isAdmin, isHR } = useAuth();
  const manager = !isAdmin() && !isHR();
  const [stats, setStats] = useState<DashboardStats>();
  const [failed, setFailed] = useState(false);
  const [range, setRange] = useState(6);
  useEffect(() => {
    let current = true;
    dashboardService.getStats().then(data => { if (current) setStats(data); })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, []);

  if (failed) return <Alert severity="error">Could not load the overview. Check the API and your department assignment.</Alert>;
  if (!stats) return <LoadingSpinner />;

  const metrics = [
    { title: manager ? 'Team members' : 'Total employees', value: stats.totalEmployees, icon: People },
    { title: 'Active employees', value: stats.activeEmployees, icon: Verified },
    { title: manager ? 'Department' : 'Departments', value: manager ? stats.departmentName : stats.totalDepartments, icon: Business },
    { title: 'Average salary', value: '₹' + Math.round(stats.averageSalary).toLocaleString('en-IN'), icon: Wallet },
  ];
  const groups = Object.entries((manager ? stats.teamDistribution : stats.employeesPerDepartment) ?? {});
  const unassigned = stats.activeEmployees - groups.reduce((sum, [, n]) => sum + n, 0);
  if (unassigned > 0) groups.push(['Unassigned', unassigned]);
  groups.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const months = stats.monthlyHires.slice(-range);

  function exportReport() {
    if (!stats) return;
    downloadCsv('daymark-overview.csv', [
      ['Metric', 'Value'],
      ...metrics.map(item => [item.title, item.title === 'Average salary' ? stats.averageSalary : item.value ?? '']),
      [], [manager ? 'Job title' : 'Department', 'Active employees'], ...groups,
      [], ['Month', 'Hires'], ...months.map(m => [m.month, m.count]),
    ]);
  }

  return (
    <div className="overview">
      <div className="overview-heading">
        <div>
          <h1>{manager ? 'Team overview' : 'Workforce overview'}</h1>
          <time>{new Date().toLocaleDateString('en-GB', { dateStyle: 'full', timeZone: 'Asia/Kolkata' })}</time>
        </div>
        <div className="overview-actions">
          <Button variant="outlined" startIcon={<Download />} onClick={exportReport}>Export CSV</Button>
          <Button variant="contained" component={Link} to={manager ? '/employees' : '/employees/new'}
            startIcon={manager ? <People /> : <Add />}>{manager ? 'View team' : 'Add employee'}</Button>
        </div>
      </div>
      <div className="metrics">
        {metrics.map(({ title, value, icon: Icon }) =>
          <div key={title} className="panel metric">
            <div>{title}<strong className={title === 'Department' ? 'team-name' : undefined}>{value}</strong></div>
            <span><Icon /></span>
          </div>)}
      </div>
      <div className="charts">
        <section className="panel">
          <div className="panel-header">
            <h2>Hiring activity</h2>
            <select aria-label="Hiring period" value={range} onChange={e => setRange(Number(e.target.value))}>
              <option value={6}>Last 6 months</option><option value={12}>Last 12 months</option>
            </select>
          </div>
          <HiringChart months={months} />
        </section>
        <section className="panel">
          <div className="panel-header"><h2>{manager ? 'Team by job title' : 'Department breakdown'}</h2></div>
          <div className="chart-caption">Active employees by {manager ? 'role' : 'department'}</div>
          <Distribution groups={groups} />
        </section>
      </div>
      <Directory />
    </div>
  );
}
