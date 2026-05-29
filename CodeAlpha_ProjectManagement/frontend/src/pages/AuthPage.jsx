import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, clearError } from '../store/authSlice';

export default function AuthPage() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector(s => s.auth);
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [success, setSuccess] = useState('');

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleLogin = async () => {
    dispatch(clearError());
    dispatch(login({ email: form.email, password: form.password }));
  };

  const handleRegister = async () => {
    dispatch(clearError());
    const result = await dispatch(register({ name: form.name, email: form.email, password: form.password }));
    if (!result.error) {
      setSuccess('Registered! Please login.');
      setTab('login');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">CodeAlpha PM</div>
        <p className="auth-sub">Project Management Tool</p>
        <div className="auth-tabs">
          <button className={`tab-btn ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); dispatch(clearError()); }}>Login</button>
          <button className={`tab-btn ${tab === 'register' ? 'active' : ''}`} onClick={() => { setTab('register'); dispatch(clearError()); }}>Register</button>
        </div>

        {error && <p className="msg">{error}</p>}
        {success && <p className="msg success">{success}</p>}

        {tab === 'login' ? (
          <>
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={handle} />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={handle} />
            <button onClick={handleLogin} disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
            <p className="hint">Demo: alice@example.com / password</p>
          </>
        ) : (
          <>
            <input name="name" placeholder="Full Name" value={form.name} onChange={handle} />
            <input name="email" type="email" placeholder="Email" value={form.email} onChange={handle} />
            <input name="password" type="password" placeholder="Password" value={form.password} onChange={handle} />
            <button onClick={handleRegister} disabled={loading}>{loading ? 'Registering...' : 'Register'}</button>
          </>
        )}
      </div>
    </div>
  );
}