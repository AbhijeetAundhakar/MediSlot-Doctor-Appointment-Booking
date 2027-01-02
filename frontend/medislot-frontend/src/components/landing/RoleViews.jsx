import { Container } from 'react-bootstrap';
import { EXAMPLE, ROLE_ACTIONS } from '../../config/landingContent';

const WHEN = `${EXAMPLE.weekday}, ${EXAMPLE.time}`;

const VIEWS = [
  {
    role: 'Patient', headline: EXAMPLE.doctor, detail: EXAMPLE.specialization, state: 'Waiting for approval', actions: ROLE_ACTIONS.patient,
  },
  {
    role: 'Doctor', headline: EXAMPLE.patient, detail: 'Skin rash for two weeks', state: 'Needs your decision', actions: ROLE_ACTIONS.doctor,
  },
  {
    role: 'Hospital', headline: `${EXAMPLE.patient} with ${EXAMPLE.doctor}`, detail: EXAMPLE.specialization, state: 'Pending', actions: ROLE_ACTIONS.hospital,
  },
];

function RoleView({ view }) {
  return (
    <article className="role-view">
      <h3>{view.role}</h3>
      <div className="role-ticket">
        <span className="role-when">{WHEN}</span>
        <strong>{view.headline}</strong>
        <span>{view.detail}</span>
        <span className="role-state">{view.state}</span>
      </div>
      <ul>
        {view.actions.map((action) => <li key={action}>{action}</li>)}
      </ul>
    </article>
  );
}

export default function RoleViews() {
  return (
    <section id="roles" className="landing-section landing-section-ink">
      <Container>
        <h2 className="landing-title">One appointment, seen from three sides.</h2>
        <p className="landing-lead">
          The patient, the doctor and the hospital all work from the same schedule. Here is one example request as each of them sees it.
        </p>
        <div className="role-views">
          {VIEWS.map((view) => <RoleView key={view.role} view={view} />)}
        </div>
      </Container>
    </section>
  );
}
