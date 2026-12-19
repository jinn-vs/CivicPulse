// FILE:    civic_pulse/client/src/pages/LandingPage.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Public home page. Hero + a short explanation of what CivicPulse is.

import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="container page">
      <section style={{ textAlign: 'center', padding: '48px 0 40px' }}>
        <p className="eyebrow" style={{ marginBottom: 18 }}>
          Citizens helping citizens
        </p>
        <h1 style={{ fontSize: 52, maxWidth: 640, margin: '0 auto 18px' }}>
          What will your neighbourhood fix next?
        </h1>
        <p className="muted" style={{ fontSize: 18, maxWidth: 480, margin: '0 auto 26px' }}>
          Start a local initiative, rally volunteers, and keep an open record of what gets done.
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link to="/register" className="btn btn-primary">
            Start an initiative
          </Link>
          <Link to="/explore" className="btn btn-outline">
            Explore nearby →
          </Link>
        </div>
      </section>

      <section className="grid-2" style={{ marginTop: 24 }}>
        <div className="card">
          <p className="eyebrow">Organize</p>
          <h3>Create and coordinate</h3>
          <p className="muted" style={{ margin: 0 }}>
            Describe a local problem, invite residents, assign simple volunteer tasks, and post progress updates.
          </p>
        </div>
        <div className="card">
          <p className="eyebrow">Transparent</p>
          <h3>Organizer-reported records</h3>
          <p className="muted" style={{ margin: 0 }}>
            Any money is arranged between citizens themselves. CivicPulse only displays what organizers report — it
            never collects or holds funds.
          </p>
        </div>
      </section>
    </div>
  );
}
