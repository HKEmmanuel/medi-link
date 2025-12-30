import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import RiskBadge from '../components/Common/RiskBadge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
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
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Tableau de Bord</h1>
          <p className="text-secondary">
            Bienvenue, {user.first_name} {user.last_name}
          </p>
        </div>
        <div className="dashboard-risk">
          <span className="text-sm text-secondary">Niveau de risque :</span>
          <RiskBadge level={riskLevel} />
        </div>
      </div>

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
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="22 4 12 14.01 9 11.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {stats?.avg_temperature ? stats.avg_temperature.toFixed(1) + '°C' : 'N/A'}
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

        <Card className="stat-card">
          <div className="stat-icon stat-icon-info">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {stats?.avg_bp_systolic ? Math.round(stats.avg_bp_systolic) : 'N/A'}
            </div>
            <div className="stat-label">Tension moy.</div>
          </div>
        </Card>
      </div>

      {/* Graphique */}
      {chartData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>Évolution des symptômes (7 derniers jours)</CardTitle>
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

      {/* Alertes récentes */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Alertes actives</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="alerts-list">
              {alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className="alert-item">
                  <div className="alert-item-header">
                    <RiskBadge level={alert.severity} showLabel={false} />
                    <span className="alert-type">{alert.alert_type}</span>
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

      {/* Derniers symptômes */}
      {symptoms.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Derniers enregistrements</CardTitle>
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
                  </tr>
                </thead>
                <tbody>
                  {symptoms.slice(0, 5).map((symptom) => (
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
