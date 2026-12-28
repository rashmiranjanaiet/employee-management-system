import { Tooltip } from '@mui/material';
import type { DashboardStats } from '../../types';

export function HiringChart({ months }: { months: DashboardStats['monthlyHires'] }) {
  const peak = Math.max(...months.map(m => m.count));
  const step = Math.max(1, Math.ceil(peak / 4));
  const total = months.reduce((sum, month) => sum + month.count, 0);
  return (
    <>
      <div className="chart-caption">{total} {total === 1 ? 'hire' : 'hires'} in the last {months.length} months</div>
      <div className="bar-plot" role="list" aria-label="New hires by month">
        {[0, 1, 2, 3, 4].map(tick =>
          <div className="axis-line" key={tick} style={{ bottom: tick * 25 + '%' }}>{tick * step}</div>)}
        {months.map(({ month, count }, index) => {
          const date = new Date(month + '-01T00:00:00');
          const label = date.toLocaleDateString('en-GB', { month: 'short' });
          const detail = label + ' ' + date.getFullYear() + ' · ' + count + (count === 1 ? ' hire' : ' hires');
          return (
            <Tooltip title={detail} key={month} placement="top" arrow>
              <div className="month" role="listitem" aria-label={detail} tabIndex={0}>
                <div className="bar" style={{ height: count * 25 / step + '%' }} />
                <span className={months.length === 12 && index % 2 === 0 ? 'alternate' : ''}>{label}</span>
              </div>
            </Tooltip>
          );
        })}
      </div>
    </>
  );
}

const colors = ['#18644d', '#f6964d', '#8ebd9e', '#edc94e', '#87a8cc', '#ad91c1'];

export function Distribution({ groups }: { groups: [string, number][] }) {
  const total = groups.reduce((sum, [, count]) => sum + count, 0);
  const displayed = groups.length > colors.length
    ? [...groups.slice(0, 5), ['Other', groups.slice(5).reduce((sum, [, count]) => sum + count, 0)] as [string, number]]
    : groups;
  return (
    <div className="distribution">
      <div className="ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="49" fill="none" stroke="#f3f6f3" strokeWidth="18" />
          {displayed.map(([name, count], index) => {
            const offset = displayed.slice(0, index).reduce((n, item) => n + item[1], 0) * 100 / total;
            const size = count * 100 / total;
            const gap = displayed.length === 1 ? 0 : Math.min(0.7, size / 5);
            return <circle key={name + index} cx="60" cy="60" r="49" pathLength="100"
              transform="rotate(-90 60 60)" fill="none" stroke={colors[index]} strokeWidth="18"
              strokeDasharray={(size - gap) + ' 100'} strokeDashoffset={-offset} />;
          })}
        </svg>
        <div><strong>{total}</strong>Active</div>
      </div>
      <ul>
        {displayed.map(([name, count], index) => (
          <li key={name + index}><i style={{ background: colors[index] }} /><span title={name}>{name}</span><b>{count}</b></li>
        ))}
        {!total && <li>No active employees yet.</li>}
      </ul>
    </div>
  );
}
