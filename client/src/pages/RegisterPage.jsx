// FILE:    civic_pulse/client/src/pages/RegisterPage.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Registration form. Shows field-level errors from the backend and
//          keeps the typed values after a validation error.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../api/auth';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // One state object holds all the fields, so values stay after an error.
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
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
      const data = await registerUser(form);
      login(data.token, data.user); // save token + user, now logged in
      navigate('/explore');
    } catch (err) {
      const info = apiError(err);
      setErrors(info.errors);
      setMessage(info.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 460 }}>
      <p className="eyebrow">Join</p>
      <h1 style={{ fontSize: 32 }}>Create your account</h1>

      {message && <div className="alert alert-error">{message}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange}
            className={errors.name ? 'has-error' : ''} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            className={errors.email ? 'has-error' : ''} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        <div className="field">
          <label htmlFor="phone">Mobile number</label>
          <input id="phone" name="phone" placeholder="03001234567" value={form.phone} onChange={handleChange}
            className={errors.phone ? 'has-error' : ''} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="field">
          <label htmlFor="city">City or area</label>
          <input id="city" name="city" value={form.city} onChange={handleChange}
            className={errors.city ? 'has-error' : ''} />
          {errors.city && <span className="field-error">{errors.city}</span>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange}
            className={errors.password ? 'has-error' : ''} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword}
            onChange={handleChange} className={errors.confirmPassword ? 'has-error' : ''} />
          {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: 16 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}
