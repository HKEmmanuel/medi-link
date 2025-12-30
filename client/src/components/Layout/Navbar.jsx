import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../../config/api';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      // Polling pour les nouveaux messages toutes les 30 secondes
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user, location.pathname]); // Rafraîchir aussi quand on change de page

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/messages/unread');
      setUnreadCount(res.data.count);
    } catch (error) {
      console.error('Erreur chargement non lus:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/dashboard" className="navbar-brand">
          🏥 MEDI-LINK
        </Link>

        <div className="navbar-links">
          <Link 
            to="/dashboard" 
            className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
          >
            Tableau de bord
          </Link>
          
          <Link 
            to="/messages" 
            className={`nav-link ${location.pathname === '/messages' ? 'active' : ''}`}
          >
            💬 Messages
            {unreadCount > 0 && (
              <span className="badge-notification">{unreadCount}</span>
            )}
          </Link>

          {user.role === 'admin' && (
            <Link 
              to="/admin/users" 
              className={`nav-link ${location.pathname === '/admin/users' ? 'active' : ''}`}
            >
              👥 Utilisateurs
            </Link>
          )}
        </div>

        <div className="navbar-user">
          <span className="user-info">
            {user.first_name} {user.last_name}
            <span className="user-role">
              ({user.role === 'health_agent' ? 'Agent' : user.role === 'patient' ? 'Patient' : 'Admin'})
            </span>
          </span>
          <button onClick={handleLogout} className="btn-logout">
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
