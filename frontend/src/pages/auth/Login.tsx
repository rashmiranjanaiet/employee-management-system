import { useState, type FormEvent } from 'react';
import { Alert, Button, CircularProgress, IconButton, InputAdornment, TextField } from '@mui/material';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded';
import { Wordmark } from '../../components/common/Wordmark';
import { useAuth } from '../../context/useAuth';
import { apiError } from '../../services/api';
import './Login.css';

const demoUsers = { Admin: 'admin', HR: 'people', Manager: 'manager', Employee: 'employee' };

export default function Login() {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');

  async function signIn(name: string, pass: string) {
    setError('');
    try {
      // AppRoutes redirects once the new roles are in context.
      await login({ username: name.trim(), password: pass });
    } catch (err) {
      setError(apiError(err)?.message || 'Could not connect. Check that the Daymark API is running.');
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) return setError('Enter your username and password.');
    void signIn(username, password);
  }

  return (
    <main className="login">
      <div className="login-column">
        <Wordmark />
        <form onSubmit={submit}>
          <h1>Welcome back</h1>
          <p>Sign in to your Daymark workspace.</p>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <label htmlFor="login-username">Username</label>
          <TextField id="login-username" name="username" autoComplete="username" required
            placeholder="Enter your username" value={username} disabled={isLoading}
            onChange={e => setUsername(e.target.value)} />
          <label htmlFor="login-password">Password</label>
          <TextField id="login-password" name="password" autoComplete="current-password" required
            placeholder="Enter your password" type={visible ? 'text' : 'password'}
            value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading}
            slotProps={{ input: { endAdornment: (
              <InputAdornment position="end">
                <IconButton edge="end" aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}>
                  {visible ? <VisibilityOffOutlined fontSize="small" /> : <VisibilityOutlined fontSize="small" />}
                </IconButton>
              </InputAdornment>
            ) } }} />
          <Button id="login-submit" type="submit" fullWidth variant="contained"
            disabled={isLoading} endIcon={!isLoading && <ArrowForwardRounded />}>
            {isLoading ? <CircularProgress size={20} /> : 'Sign in'}
          </Button>
          {import.meta.env.MODE === 'demo' && (
            <section className="demo-roles">
              <div>Or try a demo role</div>
              <div>
                {Object.entries(demoUsers).map(([label, name]) =>
                  <Button key={name} variant="outlined" disabled={isLoading}
                    onClick={() => signIn(name, 'daymark123')}>{label}</Button>
                )}
              </div>
            </section>
          )}
        </form>
        <small>Daymark &nbsp; / &nbsp; Employee Management System</small>
      </div>
      <div className="login-art"><img src="/daymark.webp" alt="" /></div>
    </main>
  );
}
