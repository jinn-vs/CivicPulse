// FILE:    civic_pulse/client/src/pages/LoginPage.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Login form. On success it saves the token and sends the user back to
//          the page they were trying to reach (or /explore).

import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../api/auth';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Where to go after login: the page the guard remembered, else /explore.
  const redirectTo = (location.state && location.state.from) || '/explore';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(function (old) {
      return { ...old, [name]: value };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});
    setMessage('');
    setSubmitting(true);
    try {
      const data = await loginUser(form.email, form.password);
      login(data.token, data.user);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const info = apiError(err);
      setErrors(info.errors);
      setMessage(info.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 420 }}>
      <p className="eyebrow">Welcome back</p>
      <h1 style={{ fontSize: 32 }}>Log in</h1>

      {message && <div className="alert alert-error">{message}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            className={errors.email ? 'has-error' : ''} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange}
            className={errors.password ? 'has-error' : ''} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 16 }}>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
