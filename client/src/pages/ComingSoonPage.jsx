// FILE:    civic_pulse/client/src/pages/ComingSoonPage.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Temporary placeholder for sections still being built in later
//          milestones (Explore, Notifications, Admin, etc.). Each will be
//          replaced by a real page. Not part of the final product.

export default function ComingSoonPage({ title }) {
  return (
    <div className="container page">
      <div className="empty-state">
        <p className="eyebrow">In progress</p>
        <h3>{title || 'This section'}</h3>
        <p className="muted">This part of CivicPulse is being built in the next step.</p>
      </div>
    </div>
  );
}
