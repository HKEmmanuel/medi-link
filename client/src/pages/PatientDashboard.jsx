import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import Button from '../components/Common/Button';
import RiskBadge from '../components/Common/RiskBadge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import SymptomForm from '../components/Symptoms/SymptomForm';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { calculateRiskLevel } from '../utils/riskCalculator';
import './PatientDashboard.css';

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [riskLevel, setRiskLevel] = useState('normal');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Récupérer les symptômes
      const symptomsRes = await api.get('/symptoms', {
        params: { limit: 10 }
      });
      setSymptoms(symptomsRes.data.symptoms || []);

      // Récupérer les alertes
      const alertsRes = await api.get('/alerts', {
        params: { status: 'active' }
      });
      setAlerts(alertsRes.data.alerts || []);

      // Récupérer les statistiques
      const statsRes = await api.get('/symptoms/stats');
      setStats(statsRes.data.stats || {});

      // Récupérer le niveau de risque
      const riskRes = await api.get('/alerts/risk-level');
      setRiskLevel(riskRes.data.risk_level || 'normal');

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitSymptom = async (symptomData) => {
    try {
      await api.post('/symptoms', symptomData);
      setShowForm(false);
      fetchDashboardData(); // Rafraîchir les données
      alert('Symptômes enregistrés avec succès !');
    } catch (error) {
      throw new Error(error.message || 'Erreur lors de l\'enregistrement');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  // Préparer les données pour le graphique
  const chartData = symptoms.slice(0, 7).reverse().map(symptom => ({
    date: format(new Date(symptom.symptom_date), 'dd/MM'),
    temperature: symptom.temperature || null,
    tension: symptom.blood_pressure_systolic || null,
    glycemie: symptom.blood_sugar || null
  }));

  return (
    <div className="patient-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>Mon Tableau de Bord</h1>
          <p className="text-secondary">
            Bienvenue, {user.first_name} {user.last_name}
          </p>
        </div>
        <div className="header-actions">
          <div className="risk-indicator">
            <span className="text-sm text-secondary">Niveau de risque :</span>
            <RiskBadge level={riskLevel} />
          </div>
          <Button 
            variant="primary" 
            onClick={() => navigate('/visualization')}
          >
            📊 Visualisation
          </Button>
          <Button 
            variant="primary" 
            onClick={() => navigate('/medical-history')}
          >
            📋 Historique
          </Button>
          <Button variant="secondary" onClick={logout}>
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Bouton d'ajout de symptômes */}
      {!showForm && (
        <div className="add-symptom-section">
          <Button 
            variant="primary" 
            size="lg"
            onClick={() => setShowForm(true)}
            className="add-symptom-btn"
          >
            ➕ Enregistrer mes symptômes
          </Button>
        </div>
      )}

      {/* Formulaire de saisie */}
      {showForm && (
        <div className="form-section fade-in">
          <SymptomForm 
            onSubmit={handleSubmitSymptom}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Statistiques */}
      <div className="stats-grid">
        <Card className="stat-card">
          <div className="stat-icon stat-icon-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats?.total_records || 0}</div>
            <div className="stat-label">Enregistrements</div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon stat-icon-success">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2"/>
              <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {stats.avg_temperature != null
    ? Number(stats.avg_temperature).toFixed(1)
    : 'N/A'} °C
            </div>
            <div className="stat-label">Température moy.</div>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon stat-icon-warning">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{alerts.length}</div>
            <div className="stat-label">Alertes actives</div>
          </div>
        </Card>
      </div>

      {/* Graphique */}
      {chartData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>Évolution de mes symptômes</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#ef4444" 
                  name="Température (°C)"
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="tension" 
                  stroke="#3b82f6" 
                  name="Tension systolique"
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="glycemie" 
                  stroke="#10b981" 
                  name="Glycémie (mg/dL)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      )}

      {/* Alertes actives */}
      {alerts.length > 0 && (
        <Card className="alerts-card">
          <CardHeader>
            <CardTitle>⚠️ Mes Alertes</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div key={alert.id} className={`alert-item alert-${alert.severity}`}>
                  <div className="alert-item-header">
                    <RiskBadge level={alert.severity} showLabel={false} />
                    <span className="alert-date text-sm text-secondary">
                      {format(new Date(alert.created_at), 'dd/MM/yyyy HH:mm')}
                    </span>
                  </div>
                  <p className="alert-message">{alert.message}</p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Historique des symptômes */}
      {symptoms.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mes Derniers Enregistrements</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="symptoms-table">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Température</th>
                    <th>Tension</th>
                    <th>Glycémie</th>
                    <th>Douleur</th>
                    <th>Risque</th>
                  </tr>
                </thead>
                <tbody>
                  {symptoms.map((symptom) => {
                    const risk = calculateRiskLevel(symptom);
                    return (
                      <tr key={symptom.id}>
                        <td>{format(new Date(symptom.symptom_date), 'dd/MM/yyyy')}</td>
                        <td>{symptom.temperature ? `${symptom.temperature}°C` : '-'}</td>
                        <td>
                          {symptom.blood_pressure_systolic 
                            ? `${symptom.blood_pressure_systolic}/${symptom.blood_pressure_diastolic}` 
                            : '-'}
                        </td>
                        <td>{symptom.blood_sugar ? `${symptom.blood_sugar} mg/dL` : '-'}</td>
                        <td>{symptom.pain_level ? `${symptom.pain_level}/10` : '-'}</td>
                        <td>
                          <RiskBadge level={risk.level} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Message si aucun symptôme */}
      {symptoms.length === 0 && !showForm && (
        <Card className="empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📊</div>
            <h3>Aucun symptôme enregistré</h3>
            <p>Commencez à suivre votre santé en enregistrant vos premiers symptômes</p>
            <Button 
              variant="primary" 
              onClick={() => setShowForm(true)}
              className="mt-lg"
            >
              Enregistrer mes symptômes
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default PatientDashboard;
