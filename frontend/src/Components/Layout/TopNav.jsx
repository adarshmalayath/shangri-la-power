import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import brandDot from '../../assets/icons/brand-dot.svg';
import '../../css/layout.css';

export default function TopNav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const home = user ? (user.role === 'ADMIN' ? '/admin' : '/customer') : '/';

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="top-nav">
      <Link to={home} className="brand">
        <img src={brandDot} alt="" width="12" height="12" />
        MySLP
      </Link>
      <nav className="nav-actions">
        {user ? (
          <>
            <span className="nav-email">{user.email}</span>
            <button type="button" className="btn btn-secondary" onClick={handleSignOut}>Sign out</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Sign in</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
