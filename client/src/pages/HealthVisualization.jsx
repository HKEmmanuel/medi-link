import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import RiskBadge from '../components/Common/RiskBadge';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, ReferenceLine, Cell 
} from 'recharts';
import { format, subDays } from 'date-fns';
import { calculateRiskLevel, getRiskColor } from '../utils/riskCalculator';
import './HealthVisualization.css';

const HealthVisualization = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [symptoms, setSymptoms] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [period, setPeriod] = useState(30); // 7, 30, 90 jours
  const [selectedMetric, setSelectedMetric] = useState('all');

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Récupérer les symptômes
      const symptomsRes = await api.get('/symptoms', {
        params: { limit: 100 }
      });
      setSymptoms(symptomsRes.data.symptoms || []);

      // Récupérer les alertes
      const alertsRes = await api.get('/alerts');
      setAlerts(alertsRes.data.alerts || []);

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  // Filtrer les symptômes selon la période
  const filteredSymptoms = symptoms.filter(s => {
    const symptomDate = new Date(s.symptom_date);
    const cutoffDate = subDays(new Date(), period);
    return symptomDate >= cutoffDate;
  }).reverse();

  // Préparer les données pour les graphiques
  const chartData = filteredSymptoms.map(symptom => {
    const risk = calculateRiskLevel(symptom);
    return {
      date: format(new Date(symptom.symptom_date), 'dd/MM'),
      fullDate: symptom.symptom_date,
      temperature: symptom.temperature || null,
      tempRisk: symptom.temperature ? (symptom.temperature > 38.5 ? 'high' : symptom.temperature > 37.5 ? 'medium' : 'low') : null,
      systolic: symptom.blood_pressure_systolic || null,
      diastolic: symptom.blood_pressure_diastolic || null,
      bpRisk: symptom.blood_pressure_systolic ? 
        (symptom.blood_pressure_systolic > 140 || symptom.blood_pressure_systolic < 90 ? 'high' : 
         symptom.blood_pressure_systolic > 130 || symptom.blood_pressure_systolic < 100 ? 'medium' : 'low') : null,
      bloodSugar: symptom.blood_sugar || null,
      sugarRisk: symptom.blood_sugar ? 
        (symptom.blood_sugar > 180 || symptom.blood_sugar < 70 ? 'high' : 
         symptom.blood_sugar > 140 ? 'medium' : 'low') : null,
      painLevel: symptom.pain_level || 0,
      overallRisk: risk.level
    };
  });

  // Données pour le graphique de température
  const temperatureData = chartData.filter(d => d.temperature !== null);

  // Données pour le graphique de tension
  const bpData = chartData.filter(d => d.systolic !== null);

  // Données pour le graphique de glycémie
  const sugarData = chartData.filter(d => d.bloodSugar !== null);

  // Données pour le graphique de douleur
  const painData = chartData.filter(d => d.painLevel > 0);

  // Statistiques de risque
  const riskStats = {
    high: chartData.filter(d => d.overallRisk === 'high').length,
    medium: chartData.filter(d => d.overallRisk === 'medium').length,
    low: chartData.filter(d => d.overallRisk === 'low').length,
    normal: chartData.filter(d => d.overallRisk === 'normal').length
  };

  // Tooltip personnalisé avec indicateur de risque
  const CustomTooltip = ({ active, payload, label, riskKey }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const risk = data[riskKey];
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: <strong>{entry.value}</strong>
            </p>
          ))}
          {risk && (
            <div className="tooltip-risk">
              <RiskBadge level={risk} />
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  // Couleur de la ligne selon le risque
  const getLineColor = (riskLevel) => {
    switch(riskLevel) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#3b82f6';
      default: return '#10b981';
    }
  };

  return (
    <div className="health-visualization">
      {/* Header */}
      <div className="viz-header">
        <div>
          <h1>📊 Visualisation de ma Santé</h1>
          <p className="text-secondary">
            Analyse détaillée de l'évolution de vos symptômes
          </p>
        </div>
        <div className="viz-controls">
          <select 
            value={period} 
            onChange={(e) => setPeriod(parseInt(e.target.value))}
            className="period-select"
          >
            <option value={7}>7 derniers jours</option>
            <option value={30}>30 derniers jours</option>
            <option value={90}>90 derniers jours</option>
          </select>
        </div>
      </div>

      {/* Statistiques de risque */}
      <div className="risk-stats-grid">
        <Card className="risk-stat-card risk-high">
          <div className="risk-stat-content">
            <div className="risk-stat-value">{riskStats.high}</div>
            <div className="risk-stat-label">Risque Élevé</div>
          </div>
        </Card>
        <Card className="risk-stat-card risk-medium">
          <div className="risk-stat-content">
            <div className="risk-stat-value">{riskStats.medium}</div>
            <div className="risk-stat-label">Risque Modéré</div>
          </div>
        </Card>
        <Card className="risk-stat-card risk-low">
          <div className="risk-stat-content">
            <div className="risk-stat-value">{riskStats.low}</div>
            <div className="risk-stat-label">Risque Faible</div>
          </div>
        </Card>
        <Card className="risk-stat-card risk-normal">
          <div className="risk-stat-content">
            <div className="risk-stat-value">{riskStats.normal}</div>
            <div className="risk-stat-label">Normal</div>
          </div>
        </Card>
      </div>

      {/* Graphique de température */}
      {temperatureData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>🌡️ Évolution de la Température</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={temperatureData}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[35, 42]} />
                <Tooltip content={<CustomTooltip riskKey="tempRisk" />} />
                <Legend />
                
                {/* Zones de risque */}
                <ReferenceLine y={38.5} stroke="#ef4444" strokeDasharray="3 3" label="Fièvre élevée" />
                <ReferenceLine y={37.5} stroke="#f59e0b" strokeDasharray="3 3" label="Fièvre modérée" />
                <ReferenceLine y={37} stroke="#10b981" strokeDasharray="3 3" label="Normal" />
                
                <Area 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#ef4444" 
                  strokeWidth={3}
                  fill="url(#tempGradient)" 
                  name="Température (°C)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color" style={{background: '#10b981'}}></span>
                <span>Normal (&lt; 37.5°C)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#f59e0b'}}></span>
                <span>Modéré (37.5-38.5°C)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#ef4444'}}></span>
                <span>Élevé (&gt; 38.5°C)</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Graphique de tension artérielle */}
      {bpData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>❤️ Évolution de la Tension Artérielle</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={bpData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[60, 180]} />
                <Tooltip content={<CustomTooltip riskKey="bpRisk" />} />
                <Legend />
                
                {/* Zones de risque */}
                <ReferenceLine y={140} stroke="#ef4444" strokeDasharray="3 3" label="Hypertension" />
                <ReferenceLine y={130} stroke="#f59e0b" strokeDasharray="3 3" label="Pré-hypertension" />
                <ReferenceLine y={90} stroke="#f59e0b" strokeDasharray="3 3" label="Hypotension" />
                
                <Line 
                  type="monotone" 
                  dataKey="systolic" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  name="Systolique (mmHg)"
                  dot={{ r: 5 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="diastolic" 
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  name="Diastolique (mmHg)"
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color" style={{background: '#10b981'}}></span>
                <span>Normal (90-130 mmHg)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#f59e0b'}}></span>
                <span>Attention (&lt;90 ou 130-140)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#ef4444'}}></span>
                <span>Risque (&gt;140 ou &lt;80)</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Graphique de glycémie */}
      {sugarData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>🩸 Évolution de la Glycémie</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={sugarData}>
                <defs>
                  <linearGradient id="sugarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[50, 250]} />
                <Tooltip content={<CustomTooltip riskKey="sugarRisk" />} />
                <Legend />
                
                {/* Zones de risque */}
                <ReferenceLine y={180} stroke="#ef4444" strokeDasharray="3 3" label="Hyperglycémie" />
                <ReferenceLine y={140} stroke="#f59e0b" strokeDasharray="3 3" label="Élevé" />
                <ReferenceLine y={70} stroke="#ef4444" strokeDasharray="3 3" label="Hypoglycémie" />
                
                <Area 
                  type="monotone" 
                  dataKey="bloodSugar" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  fill="url(#sugarGradient)" 
                  name="Glycémie (mg/dL)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color" style={{background: '#10b981'}}></span>
                <span>Normal (70-140 mg/dL)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#f59e0b'}}></span>
                <span>Modéré (140-180 mg/dL)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#ef4444'}}></span>
                <span>Critique (&lt;70 ou &gt;180)</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Graphique de douleur */}
      {painData.length > 0 && (
        <Card className="chart-card">
          <CardHeader>
            <CardTitle>😣 Niveau de Douleur</CardTitle>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={painData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 10]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="painLevel" name="Niveau de douleur">
                  {painData.map((entry, index) => {
                    const color = entry.painLevel >= 7 ? '#ef4444' : 
                                  entry.painLevel >= 4 ? '#f59e0b' : '#10b981';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color" style={{background: '#10b981'}}></span>
                <span>Légère (1-3)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#f59e0b'}}></span>
                <span>Modérée (4-6)</span>
              </div>
              <div className="legend-item">
                <span className="legend-color" style={{background: '#ef4444'}}></span>
                <span>Sévère (7-10)</span>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Alertes récentes */}
      {alerts.length > 0 && (
        <Card className="alerts-timeline">
          <CardHeader>
            <CardTitle>⚠️ Historique des Alertes</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="timeline">
              {alerts.slice(0, 10).map((alert, index) => (
                <div key={alert.id} className={`timeline-item timeline-${alert.severity}`}>
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <RiskBadge level={alert.severity} />
                      <span className="timeline-date">
                        {format(new Date(alert.created_at), 'dd/MM/yyyy HH:mm')}
                      </span>
                    </div>
                    <p className="timeline-message">{alert.message}</p>
                    <span className={`timeline-status status-${alert.status}`}>
                      {alert.status === 'active' ? 'Active' : 
                       alert.status === 'acknowledged' ? 'Prise en compte' : 'Résolue'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Message si pas de données */}
      {chartData.length === 0 && (
        <Card className="empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📊</div>
            <h3>Aucune donnée disponible</h3>
            <p>Enregistrez vos symptômes pour voir les graphiques d'évolution</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default HealthVisualization;
