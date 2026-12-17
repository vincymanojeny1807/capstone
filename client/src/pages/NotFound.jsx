import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';

export default function NotFound() {
  return (
    <div className="splash">
      <div className="notfound">
        <Logo size={56} />
        <h1>This page doesn't exist</h1>
        <p className="muted">The link may be broken or the page may have moved.</p>
        <Link to="/dashboard" className="btn btn-primary">Go to your dashboard</Link>
      </div>
    </div>
  );
}
