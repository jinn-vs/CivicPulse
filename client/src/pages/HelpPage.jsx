// FILE:    civic_pulse/client/src/pages/HelpPage.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: About / Help page. Explains what CivicPulse is and is not.

export default function HelpPage() {
  return (
    <div className="container page" style={{ maxWidth: 720 }}>
      <p className="eyebrow">About</p>
      <h1>About CivicPulse</h1>
      <p className="muted">
        CivicPulse is a community platform where residents identify local problems and work together to solve them —
        street clean-ups, tree planting, repairs to shared spaces, food and clothing drives.
      </p>

      <h3 style={{ marginTop: 32 }}>What CivicPulse is not</h3>
      <ul className="muted">
        <li>It is not a government complaint portal and has no government affiliation.</li>
        <li>
          It is not a payment platform. It never collects, holds, or transfers money. Citizens arrange any collection
          directly among themselves, and the platform only displays organizer-reported records.
        </li>
      </ul>

      <h3 style={{ marginTop: 32 }}>A student project</h3>
      <p className="muted">
        CivicPulse is a university semester project. It is built for learning and is not a certified security product.
      </p>
    </div>
  );
}
