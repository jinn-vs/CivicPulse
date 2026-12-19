// FILE:    civic_pulse/client/src/components/Footer.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Site footer with the honesty disclaimer required by the project.

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p style={{ margin: 0 }}>
          <strong style={{ color: 'var(--ink-heading)', fontWeight: 500 }}>CivicPulse</strong> — Citizens Helping
          Citizens.
        </p>
        <p className="muted" style={{ margin: '8px 0 0', maxWidth: 560 }}>
          A student project. CivicPulse does not collect or hold money and is not affiliated with any government.
          Fundraising figures are organizer-reported and not verified by the platform.
        </p>
      </div>
    </footer>
  );
}
