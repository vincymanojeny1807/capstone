import Logo from './Logo.jsx';
import { IconBell, IconShield, IconFlame } from './Icons.jsx';

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-brand">
        <div className="brand"><Logo size={34} /><span>Dosewise</span></div>

        <div className="auth-art" aria-hidden="true">
          <span className="cap cap-1" />
          <span className="cap cap-2" />
          <span className="cap cap-3" />
          <span className="cap cap-4" />
        </div>

        <div className="auth-copy">
          <h1>Take the right dose at the right time.</h1>
          <ul>
            <li><IconBell size={18} /> Clear Due now, Upcoming and Missed labels on your dashboard</li>
            <li><IconShield size={18} /> Every account sees only its own medicines</li>
            <li><IconFlame size={18} /> Build a streak by finishing every dose of the day</li>
          </ul>
        </div>
        <p className="auth-disclaimer">A learning project. Not a medical product and not for real treatment decisions.</p>
      </aside>

      <section className="auth-panel">{children}</section>
    </div>
  );
}
