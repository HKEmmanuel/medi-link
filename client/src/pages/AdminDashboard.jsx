import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import RiskBadge from '../components/Common/RiskBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { format } from 'date-fns';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [selectedRole, setSelectedRole] = useState('all');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      // Récupérer les statistiques
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.stats);

      // Récupérer les utilisateurs
      const usersRes = await api.get('/admin/users', {
        params: { limit: 10 }
      });
      setUsers(usersRes.data.users);

      // Récupérer les alertes critiques
      const alertsRes = await api.get('/admin/alerts/critical');
      setCriticalAlerts(alertsRes.data.alerts);

    } catch (error) {
      console.error('Erreur lors du chargement des données admin:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      alert('Utilisateur supprimé avec succès');
      fetchAdminData();
    } catch (error) {
      alert('Erreur lors de la suppression: ' + (error.message || 'Erreur serveur'));
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  // Données pour le graphique des utilisateurs
  const userChartData = stats ? [
    { name: 'Patients', value: Number(stats.users.patients) || 0, color: '#0ea5e9' },
    { name: 'Agents de santé', value: Number(stats.users.health_agents) || 0, color: '#10b981' },
    { name: 'Administrateurs', value: Number(stats.users.admins) || 0, color: '#f59e0b' }
  ] : [];

  // Données pour le graphique d'activité
  const activityData = stats?.recentActivity?.map(item => ({
    date: new Date(item.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
    symptômes: item.count
  })) || [];

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <div className="admin-header">
        <div>
          <h1>Tableau de Bord Administrateur</h1>
          <p className="text-secondary">
            Bienvenue, {user.first_name} {user.last_name}
          </p>
        </div>
        <div className="header-actions">
          <Button variant="primary" onClick={() => navigate('/admin/users')}>
            👥 Gestion des utilisateurs
          </Button>
          <Button variant="secondary" onClick={logout}>
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Statistiques Globales */}
      <div className="stats-grid">
        <Card className="stat-card stat-card-primary">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="9" cy="7" r="4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.users?.total || 0}</div>
            <div className="stat-label">Utilisateurs Total</div>
            <div className="stat-detail">
              {stats?.users?.patients || 0} patients • {stats?.users?.health_agents || 0} agents
            </div>
          </div>
        </Card>

        <Card className="stat-card stat-card-success">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.symptoms?.total_symptoms || 0}</div>
            <div className="stat-label">Symptômes Enregistrés</div>
            <div className="stat-detail">
              {stats?.symptoms?.patients_with_symptoms || 0} patients actifs
            </div>
          </div>
        </Card>

        <Card className="stat-card stat-card-warning">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.alerts?.active_alerts || 0}</div>
            <div className="stat-label">Alertes Actives</div>
            <div className="stat-detail">
              {stats?.alerts?.high_severity_alerts || 0} critiques
            </div>
          </div>
        </Card>

        <Card className="stat-card stat-card-info">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="14 2 14 8 20 8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="16" y1="13" x2="8" y2="13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="16" y1="17" x2="8" y2="17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="10 9 9 9 8 9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.history?.total_records || 0}</div>
            <div className="stat-label">Dossiers Médicaux</div>
            <div className="stat-detail">
              {stats?.history?.consultations || 0} consultations
            </div>
          </div>
        </Card>
      </div>

      {/* Graphiques */}
      <div className="charts-grid">
        {/* Répartition des utilisateurs */}
        <Card>
          <CardHeader>
            <CardTitle>Répartition des Utilisateurs</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={userChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Activité récente */}
        <Card>
          <CardHeader>
            <CardTitle>Activité des 7 Derniers Jours</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="symptômes" fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      </div>

      {/* Alertes Critiques */}
      {criticalAlerts.length > 0 && (
        <Card className="critical-alerts-card">
          <CardHeader>
            <CardTitle>⚠️ Alertes Critiques</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="alerts-list">
              {criticalAlerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="alert-item critical">
                  <div className="alert-header">
                    <span className="alert-patient">{alert.patient_name}</span>
                    <span className="alert-date">
                      {new Date(alert.created_at).toLocaleString('fr-FR')}
                    </span>
                  </div>
                  <p className="alert-message">{alert.message}</p>
                  {alert.patient_phone && (
                    <p className="alert-contact">📞 {alert.patient_phone}</p>
                  )}
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Liste des Utilisateurs */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Utilisateurs Récents</CardTitle>
            <div className="role-filter">
              <select 
                value={selectedRole} 
                onChange={(e) => setSelectedRole(e.target.value)}
                className="form-select"
              >
                <option value="all">Tous les rôles</option>
                <option value="patient">Patients</option>
                <option value="health_agent">Agents de santé</option>
                <option value="admin">Administrateurs</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="users-table">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Téléphone</th>
                  <th>Inscription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users
                  .filter(u => selectedRole === 'all' || u.role === selectedRole)
                  .map((user) => (
                  <tr key={user.id}>
                    <td>{user.first_name} {user.last_name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role === 'patient' ? 'Patient' : 
                         user.role === 'health_agent' ? 'Agent' : 'Admin'}
                      </span>
                    </td>
                    <td>{user.phone || '-'}</td>
                    <td>{new Date(user.created_at).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={user.role === 'admin'}
                      >
                        Supprimer
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default AdminDashboard;
