// FILE:    civic_pulse/client/src/components/InitiativeCard.jsx
// MODULE:  Initiatives
// OWNER:   Member 1
// PURPOSE: One initiative shown as a card in the Explore grid.

import { Link } from 'react-router-dom';
import { categoryLabel, statusLabel, statusBadgeClass } from '../constants';

export default function InitiativeCard({ initiative }) {
  return (
    <Link
      to={'/initiatives/' + initiative._id}
      className="card"
      style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}
    >
      {initiative.coverImage ? (
        <img
          src={initiative.coverImage}
          alt=""
          style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 12, marginBottom: 14 }}
          onError={function (e) {
            e.target.style.display = 'none';
          }}
        />
      ) : null}

      <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
        <span className="chip">{categoryLabel(initiative.category)}</span>
        <span className={statusBadgeClass(initiative.status)}>{statusLabel(initiative.status)}</span>
      </div>

      <h3 style={{ marginBottom: 6 }}>{initiative.title}</h3>

      <p className="muted" style={{ margin: '0 0 14px', fontSize: 14 }}>
        {initiative.description.length > 120
          ? initiative.description.slice(0, 120) + '…'
          : initiative.description}
      </p>

      <div
        className="row"
        style={{ justifyContent: 'space-between', borderTop: '1px solid var(--hairline)', paddingTop: 12 }}
      >
        <span className="muted" style={{ fontSize: 13 }}>
          {initiative.city}
        </span>
        <span className="muted" style={{ fontSize: 13 }}>
          {initiative.memberCount} member{initiative.memberCount === 1 ? '' : 's'}
        </span>
      </div>
    </Link>
  );
}
