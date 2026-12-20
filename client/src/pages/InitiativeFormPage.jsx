// FILE:    civic_pulse/client/src/pages/InitiativeFormPage.jsx
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: Create a new initiative, or edit one you organize. Same form for both.
//          On create it also shows possibly-similar initiatives (simple text match,
//          not AI) so people do not start duplicates by accident.

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createInitiative, updateInitiative, getInitiative, findSimilar } from '../api/initiatives';
import { apiError } from '../api/client';
import { CATEGORIES } from '../constants';
import Spinner from '../components/Spinner';
import ImageUpload from '../components/ImageUpload';

export default function InitiativeFormPage() {
  const { id } = useParams();
  const editMode = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'cleanliness',
    city: '',
    joinMode: 'open',
    coverImage: '',
    targetDate: '',
    status: 'planned',
    volunteersNeeded: '',
    estimatedBudget: '',
    materials: '',
    skills: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(editMode); // load existing data in edit mode
  const [submitting, setSubmitting] = useState(false);
  const [similar, setSimilar] = useState([]);

  // In edit mode, load the initiative and fill the form.
  useEffect(
    function () {
      if (!editMode) {
        return;
      }
      getInitiative(id)
        .then(function (data) {
          const i = data.initiative;
          setForm({
            title: i.title,
            description: i.description,
            category: i.category,
            city: i.city,
            joinMode: i.joinMode,
            coverImage: i.coverImage || '',
            targetDate: i.targetDate ? i.targetDate.slice(0, 10) : '',
            status: i.status,
            volunteersNeeded: i.resources?.volunteersNeeded ? String(i.resources.volunteersNeeded) : '',
            estimatedBudget: i.resources?.estimatedBudget ? String(i.resources.estimatedBudget) : '',
            materials: i.resources?.materials || '',
            skills: (i.resources?.skills || []).join(', '),
          });
        })
        .catch(function (err) {
          setMessage(apiError(err).message);
        })
        .finally(function () {
          setLoading(false);
        });
    },
    [editMode, id]
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(function (old) {
      return { ...old, [name]: value };
    });
  }

  // When creating, check for similar initiatives after the title is typed.
  function checkSimilar() {
    if (editMode || form.title.trim().length < 3) {
      return;
    }
    findSimilar({ title: form.title, category: form.category, city: form.city })
      .then(function (data) {
        setSimilar(data.initiatives || []);
      })
      .catch(function () {
        setSimilar([]);
      });
  }

  function buildBody() {
    const body = {
      title: form.title,
      description: form.description,
      category: form.category,
      city: form.city,
      joinMode: form.joinMode,
      coverImage: form.coverImage.trim(),
      targetDate: form.targetDate || null,
      resources: {
        volunteersNeeded: Number(form.volunteersNeeded) || 0,
        estimatedBudget: Number(form.estimatedBudget) || 0,
        materials: form.materials,
        skills: form.skills
          ? form.skills.split(',').map(function (s) {
              return s.trim();
            }).filter(Boolean)
          : [],
      },
    };
    if (editMode) {
      body.status = form.status;
    }
    return body;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});
    setMessage('');
    setSubmitting(true);
    try {
      const body = buildBody();
      const data = editMode ? await updateInitiative(id, body) : await createInitiative(body);
      navigate('/initiatives/' + data.initiative._id);
    } catch (err) {
      const info = apiError(err);
      setErrors(info.errors);
      setMessage(info.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="container page" style={{ maxWidth: 640 }}>
      <p className="eyebrow">{editMode ? 'Edit' : 'New'}</p>
      <h1 style={{ fontSize: 32 }}>{editMode ? 'Edit initiative' : 'Start an initiative'}</h1>

      {message && <div className="alert alert-error">{message}</div>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} onBlur={checkSimilar}
            className={errors.title ? 'has-error' : ''} />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>

        {/* Similar-initiative notice (create mode only) */}
        {!editMode && similar.length > 0 && (
          <div className="card" style={{ background: 'var(--surface-soft)', marginBottom: 16, borderRadius: 16 }}>
            <p style={{ margin: '0 0 8px', fontWeight: 460 }}>Similar initiatives already exist:</p>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {similar.map(function (s) {
                return (
                  <li key={s._id}>
                    <Link to={'/initiatives/' + s._id}>{s.title}</Link> <span className="muted">· {s.city}</span>
                  </li>
                );
              })}
            </ul>
            <p className="muted" style={{ margin: '8px 0 0', fontSize: 13 }}>
              You can still continue if yours is different.
            </p>
          </div>
        )}

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" value={form.description} onChange={handleChange}
            className={errors.description ? 'has-error' : ''} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </div>

        <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map(function (c) {
                return (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                );
              })}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="city">City or area</label>
            <input id="city" name="city" value={form.city} onChange={handleChange}
              className={errors.city ? 'has-error' : ''} />
            {errors.city && <span className="field-error">{errors.city}</span>}
          </div>
        </div>

        <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="joinMode">Who can join</label>
            <select id="joinMode" name="joinMode" value={form.joinMode} onChange={handleChange}>
              <option value="open">Anyone can join</option>
              <option value="approval">Organizer approves requests</option>
            </select>
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="targetDate">Target date (optional)</label>
            <input id="targetDate" name="targetDate" type="date" value={form.targetDate} onChange={handleChange} />
            {errors.targetDate && <span className="field-error">{errors.targetDate}</span>}
          </div>
        </div>

        {editMode && (
          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="planned">Planned</option>
              <option value="active">Active</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <span className="field-error" style={{ color: 'var(--ink-muted)' }}>
              To mark it completed, use the "mark completed" action on the initiative page.
            </span>
            {errors.status && <span className="field-error">{errors.status}</span>}
          </div>
        )}

        <div className="field">
          <ImageUpload
            label="Cover photo (optional)"
            value={form.coverImage}
            onChange={function (url) {
              setForm(function (old) {
                return { ...old, coverImage: url };
              });
            }}
          />
          {errors.coverImage && <span className="field-error">{errors.coverImage}</span>}
        </div>

        <h3 style={{ marginTop: 24, fontSize: 18 }}>What the initiative needs</h3>
        <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="volunteersNeeded">Volunteers needed</label>
            <input id="volunteersNeeded" name="volunteersNeeded" type="number" min="0" value={form.volunteersNeeded}
              onChange={handleChange} className={errors.volunteersNeeded ? 'has-error' : ''} />
            {errors.volunteersNeeded && <span className="field-error">{errors.volunteersNeeded}</span>}
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="estimatedBudget">Estimated budget (PKR)</label>
            <input id="estimatedBudget" name="estimatedBudget" type="number" min="0" value={form.estimatedBudget}
              onChange={handleChange} className={errors.estimatedBudget ? 'has-error' : ''} />
            {errors.estimatedBudget && <span className="field-error">{errors.estimatedBudget}</span>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="materials">Materials (optional)</label>
          <input id="materials" name="materials" value={form.materials} onChange={handleChange}
            className={errors.materials ? 'has-error' : ''} />
          {errors.materials && <span className="field-error">{errors.materials}</span>}
        </div>

        <div className="field">
          <label htmlFor="skills">Skills needed (comma separated, optional)</label>
          <input id="skills" name="skills" placeholder="driving, first aid" value={form.skills}
            onChange={handleChange} className={errors.skills ? 'has-error' : ''} />
          {errors.skills && <span className="field-error">{errors.skills}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : editMode ? 'Save changes' : 'Create initiative'}
        </button>
      </form>
    </div>
  );
}
