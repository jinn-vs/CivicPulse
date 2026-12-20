// FILE:    civic_pulse/client/src/pages/SettingsPage.jsx
// MODULE:  Auth and Users
// OWNER:   Member 2
// PURPOSE: Edit your own profile and phone privacy setting.

import { useState } from 'react';
import { updateMyProfile } from '../api/users';
import { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ImageUpload from '../components/ImageUpload';

export default function SettingsPage() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: user.name || '',
    city: user.city || '',
    bio: user.bio || '',
    skills: (user.skills || []).join(', '),
    profilePicture: user.profilePicture || '',
    phonePrivacy: user.phonePrivacy || 'private',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [done, setDone] = useState('');
  const [saving, setSaving] = useState(false);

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
    setDone('');
    setSaving(true);
    try {
      const changes = {
        name: form.name,
        city: form.city,
        bio: form.bio,
        profilePicture: form.profilePicture.trim(),
        phonePrivacy: form.phonePrivacy,
        skills: form.skills
          ? form.skills.split(',').map(function (s) { return s.trim(); }).filter(Boolean)
          : [],
      };
      const updated = await updateMyProfile(changes);
      updateUser(updated);
      setDone('Your changes have been saved.');
    } catch (err) {
      const info = apiError(err);
      setErrors(info.errors);
      setMessage(info.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <p className="eyebrow">Settings</p>
      <h1 style={{ fontSize: 32 }}>Profile and privacy</h1>

      {message && <div className="alert alert-error">{message}</div>}
      {done && <div className="alert" style={{ background: 'var(--status-active-bg)', color: 'var(--status-active-ink)' }}>{done}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} className={errors.name ? 'has-error' : ''} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="city">City or area</label>
          <input id="city" name="city" value={form.city} onChange={handleChange} className={errors.city ? 'has-error' : ''} />
          {errors.city && <span className="field-error">{errors.city}</span>}
        </div>

        <div className="field">
          <label htmlFor="bio">Short bio</label>
          <textarea id="bio" name="bio" value={form.bio} onChange={handleChange} className={errors.bio ? 'has-error' : ''} />
          {errors.bio && <span className="field-error">{errors.bio}</span>}
        </div>

        <div className="field">
          <label htmlFor="skills">Skills / interests (comma separated)</label>
          <input id="skills" name="skills" value={form.skills} onChange={handleChange} className={errors.skills ? 'has-error' : ''} />
          {errors.skills && <span className="field-error">{errors.skills}</span>}
        </div>

        <div className="field">
          <ImageUpload
            label="Profile picture (optional)"
            value={form.profilePicture}
            onChange={function (url) {
              setForm(function (old) {
                return { ...old, profilePicture: url };
              });
            }}
          />
          {errors.profilePicture && <span className="field-error">{errors.profilePicture}</span>}
        </div>

        <div className="field">
          <label htmlFor="phonePrivacy">Who can see my phone number</label>
          <select id="phonePrivacy" name="phonePrivacy" value={form.phonePrivacy} onChange={handleChange}>
            <option value="private">Private (only me)</option>
            <option value="members">Logged-in members</option>
            <option value="public">Everyone</option>
          </select>
          <span className="field-error" style={{ color: 'var(--ink-muted)' }}>
            Your number is private by default. There is no "verified" badge — CivicPulse does not verify phone numbers.
          </span>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
