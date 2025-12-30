import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import Button from '../components/Common/Button';
import RiskBadge from '../components/Common/RiskBadge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import MedicalHistoryForm from '../components/MedicalHistory/MedicalHistoryForm';
import { format } from 'date-fns';
import { calculateRiskLevel } from '../utils/riskCalculator';
import './HealthAgentDashboard.css';

const HealthAgentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSymptoms, setPatientSymptoms] = useState([]);
  const [patientAlerts, setPatientAlerts] = useState([]);
  const [patientHistory, setPatientHistory] = useState([]);
  const [showHistoryForm, setShowHistoryForm] = useState(false);
  const [editingHistory, setEditingHistory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showRecommendationModal, setShowRecommendationModal] = useState(false);
  const [selectedAlertForRecommendation, setSelectedAlertForRecommendation] = useState(null);
  const [recommendationText, setRecommendationText] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Récupérer tous les patients
      const patientsRes = await api.get('/admin/users', {
        params: { role: 'patient', limit: 100 }
      });
      setPatients(patientsRes.data.users || []);

      // Récupérer les alertes critiques
      const alertsRes = await api.get('/admin/alerts/critical');
      setCriticalAlerts(alertsRes.data.alerts || []);

    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatientDetails = async (patientId) => {
    try {
      // Récupérer les symptômes du patient
      const symptomsRes = await api.get('/symptoms', {
        params: { user_id: patientId, limit: 10 }
      });
      setPatientSymptoms(symptomsRes.data.symptoms || []);

      // Récupérer les alertes du patient
      const alertsRes = await api.get('/alerts', {
        params: { user_id: patientId, status: 'active' }
      });
      setPatientAlerts(alertsRes.data.alerts || []);

      // Récupérer l'historique médical du patient
      const historyRes = await api.get('/medical-history', {
        params: { user_id: patientId }
      });
      setPatientHistory(historyRes.data.history || []);

      setSelectedPatient(patientId);
      setShowHistoryForm(false);
      setEditingHistory(null);
    } catch (error) {
      console.error('Erreur lors du chargement des détails du patient:', error);
    }
  };

  const handleSaveHistory = async (formData) => {
    try {
      if (editingHistory) {
        // Modification
        await api.put(`/medical-history/${editingHistory.id}`, formData);
        alert('Acte médical modifié avec succès');
      } else {
        // Création
        await api.post('/medical-history', {
          ...formData,
          user_id: selectedPatient
        });
        alert('Acte médical ajouté avec succès');
      }
      
      // Rafraîchir les données
      fetchPatientDetails(selectedPatient);
      setShowHistoryForm(false);
      setEditingHistory(null);
    } catch (error) {
      alert('Erreur lors de l\'enregistrement: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEditClick = (item) => {
    setEditingHistory(item);
    setShowHistoryForm(true);
  };

  const handleCancelForm = () => {
    setShowHistoryForm(false);
    setEditingHistory(null);
  };

  const acknowledgeAlert = async (alertId) => {
    try {
      await api.patch(`/alerts/${alertId}/status`, {
        status: 'acknowledged'
      });
      
      // Rafraîchir les données
      fetchDashboardData();
      if (selectedPatient) {
        fetchPatientDetails(selectedPatient);
      }
      
      alert('Alerte prise en compte');
    } catch (error) {
      alert('Erreur lors de la mise à jour de l\'alerte');
    }
  };

  const handleOpenRecommendation = (alert) => {
    setSelectedAlertForRecommendation(alert);
    setRecommendationText('');
    setShowRecommendationModal(true);
  };

  const handleSendRecommendation = async () => {
    if (!recommendationText.trim()) return;

    try {
      const messageContent = `🚨 **CONSEIL MÉDICAL** (Suite à votre alerte : ${selectedAlertForRecommendation.message})\n\n${recommendationText}`;
      
      await api.post('/messages', {
        receiver_id: selectedPatient,
        content: messageContent
      });

      alert('Recommandation envoyée avec succès');
      setShowRecommendationModal(false);
      setSelectedAlertForRecommendation(null);
      setRecommendationText('');
    } catch (error) {
      alert('Erreur lors de l\'envoi de la recommandation');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  // Filtrer les patients selon la recherche
  const filteredPatients = patients.filter(patient => {
    const searchLower = searchTerm.toLowerCase();
    return (
      patient.first_name.toLowerCase().includes(searchLower) ||
      patient.last_name.toLowerCase().includes(searchLower) ||
      patient.email.toLowerCase().includes(searchLower)
    );
  });

  // Grouper les alertes par patient
  const alertsByPatient = criticalAlerts.reduce((acc, alert) => {
    if (!acc[alert.user_id]) {
      acc[alert.user_id] = [];
    }
    acc[alert.user_id].push(alert);
    return acc;
  }, {});

  return (
    <div className="health-agent-dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1>👨‍⚕️ Tableau de Bord Agent de Santé</h1>
          <p className="text-secondary">
            Bienvenue, {user.first_name} {user.last_name}
          </p>
        </div>
        <Button variant="secondary" onClick={logout}>
          Déconnexion
        </Button>
      </div>

      {/* Statistiques */}
      <div className="stats-grid">
        <Card className="stat-card stat-card-primary">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" strokeWidth="2"/>
              <circle cx="9" cy="7" r="4" strokeWidth="2"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{patients.length}</div>
            <div className="stat-label">Patients Total</div>
          </div>
        </Card>

        <Card className="stat-card stat-card-danger">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" strokeWidth="2"/>
              <line x1="12" y1="9" x2="12" y2="13" strokeWidth="2"/>
              <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">{criticalAlerts.length}</div>
            <div className="stat-label">Alertes Critiques</div>
          </div>
        </Card>

        <Card className="stat-card stat-card-warning">
          <div className="stat-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2"/>
              <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2"/>
              <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2"/>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {Object.keys(alertsByPatient).length}
            </div>
            <div className="stat-label">Patients avec Alertes</div>
          </div>
        </Card>
      </div>

      <div className="main-content">
        {/* Liste des patients */}
        <div className="patients-section">
          <Card>
            <CardHeader>
              <CardTitle>📋 Liste des Patients</CardTitle>
            </CardHeader>
            <CardBody>
              {/* Recherche */}
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍 Rechercher un patient..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              {/* Liste */}
              <div className="patients-list">
                {filteredPatients.map((patient) => {
                  const hasAlerts = alertsByPatient[patient.id]?.length > 0;
                  const alertCount = alertsByPatient[patient.id]?.length || 0;
                  
                  return (
                    <div
                      key={patient.id}
                      className={`patient-item ${selectedPatient === patient.id ? 'selected' : ''} ${hasAlerts ? 'has-alerts' : ''}`}
                      onClick={() => fetchPatientDetails(patient.id)}
                    >
                      <div className="patient-avatar">
                        {patient.first_name[0]}{patient.last_name[0]}
                      </div>
                      <div className="patient-info">
                        <div className="patient-name">
                          {patient.first_name} {patient.last_name}
                        </div>
                        <div className="patient-meta">
                          {patient.email}
                          {patient.phone && ` • ${patient.phone}`}
                        </div>
                      </div>
                      {hasAlerts && (
                        <div className="patient-alerts-badge">
                          {alertCount}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Détails du patient sélectionné */}
        <div className="patient-details-section">
          {selectedPatient ? (
            <>
              {/* Actions Rapides */}
              <div className="patient-actions mb-lg flex gap-md">
                <Button 
                  variant="primary" 
                  onClick={() => {
                    setEditingHistory(null);
                    setShowHistoryForm(!showHistoryForm);
                  }}
                >
                  {showHistoryForm ? 'Fermer le formulaire' : '➕ Ajouter un acte médical'}
                </Button>
                
                <Button 
                  variant="secondary"
                  onClick={() => {
                    const patient = patients.find(p => p.id === selectedPatient);
                    navigate('/messages', { 
                      state: { 
                        contactUserId: selectedPatient,
                        firstName: patient?.first_name || 'Patient',
                        lastName: patient?.last_name || '',
                        role: 'patient'
                      } 
                    });
                  }}
                >
                  ✉️ Contacter
                </Button>
              </div>

              {/* Formulaire d'ajout/modif d'historique */}
              {showHistoryForm && (
                <div className="mb-lg fade-in">
                  <MedicalHistoryForm 
                    initialData={editingHistory}
                    onSubmit={handleSaveHistory}
                    onCancel={handleCancelForm}
                  />
                </div>
              )}

              {/* Alertes actives */}
              {patientAlerts.length > 0 && (
                <Card className="alerts-card">
                  <CardHeader>
                    <CardTitle>⚠️ Alertes Actives</CardTitle>
                  </CardHeader>
                  <CardBody>
                    <div className="alerts-list">
                      {patientAlerts.map((alert) => (
                        <div key={alert.id} className={`alert-item alert-${alert.severity}`}>
                          <div className="alert-header">
                            <RiskBadge level={alert.severity} />
                            <span className="alert-date">
                              {format(new Date(alert.created_at), 'dd/MM/yyyy HH:mm')}
                            </span>
                          </div>
                          <p className="alert-message">{alert.message}</p>
                          {alert.status === 'active' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => acknowledgeAlert(alert.id)}
                              className="mt-sm"
                            >
                              Prendre en compte
                            </Button>
                          )}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenRecommendation(alert)}
                            className="mt-sm ml-sm"
                          >
                            📢 Conseiller
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardBody>
                </Card>
              )}

              {/* Symptômes récents */}
              <Card>
                <CardHeader>
                  <CardTitle>🩺 Symptômes Récents</CardTitle>
                </CardHeader>
                <CardBody>
                  {patientSymptoms.length > 0 ? (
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
                          {patientSymptoms.map((symptom) => {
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
                  ) : (
                    <p className="text-secondary text-center">Aucun symptôme enregistré</p>
                  )}
                </CardBody>
              </Card>

              {/* Historique Médical */}
              <Card>
                <CardHeader>
                  <CardTitle>📋 Historique Médical</CardTitle>
                </CardHeader>
                <CardBody>
                  {patientHistory.length > 0 ? (
                    <div className="history-list-compact">
                      {patientHistory.slice(0, 5).map((item) => (
                        <div key={item.id} className="history-item-compact">
                          <div className="history-icon-small">
                            {item.type === 'consultation' ? '🩺' : 
                             item.type === 'prescription' ? '💊' : 
                             item.type === 'vaccination' ? '💉' : '📋'}
                          </div>
                          <div className="history-content">
                            <div className="history-title-row">
                              <span className="font-semibold">{item.title}</span>
                              <span className="text-xs text-secondary">
                                {format(new Date(item.date), 'dd/MM/yyyy')}
                              </span>
                            </div>
                            <div className="text-sm text-secondary">
                              {item.doctor_name && `Dr. ${item.doctor_name}`}
                              {item.facility && ` • ${item.facility}`}
                            </div>
                          </div>
                          <Button 
                            variant="secondary" 
                            size="sm"
                            onClick={() => handleEditClick(item)}
                            title="Modifier"
                          >
                            ✏️
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-secondary text-center">Aucun historique médical</p>
                  )}
                </CardBody>
              </Card>
            </>
          ) : (
            <Card className="empty-selection">
              <div className="empty-state-content">
                <div className="empty-icon">👈</div>
                <h3>Sélectionnez un patient</h3>
                <p>Cliquez sur un patient dans la liste pour voir ses détails</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Alertes critiques globales */}
      {criticalAlerts.length > 0 && (
        <Card className="critical-alerts-section">
          <CardHeader>
            <CardTitle>🚨 Alertes Critiques Récentes</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="critical-alerts-grid">
              {criticalAlerts.slice(0, 6).map((alert) => (
                <div key={alert.id} className="critical-alert-card">
                  <div className="critical-alert-header">
                    <div className="patient-name-small">
                      {alert.patient_name}
                    </div>
                    <RiskBadge level={alert.severity} showLabel={false} />
                  </div>
                  <p className="critical-alert-message">{alert.message}</p>
                  <div className="critical-alert-footer">
                    <span className="text-xs text-tertiary">
                      {format(new Date(alert.created_at), 'dd/MM/yyyy HH:mm')}
                    </span>
                    {alert.patient_phone && (
                      <a href={`tel:${alert.patient_phone}`} className="phone-link">
                        📞 {alert.patient_phone}
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      
      {/* Modal de Recommandation */}
      {showRecommendationModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>📢 Envoyer une recommandation</h3>
            <p className="text-sm text-secondary mb-md">
              Concernant l'alerte : <strong>{selectedAlertForRecommendation?.message}</strong>
            </p>
            
            <textarea
              className="form-textarea mb-md"
              rows="4"
              placeholder="Écrivez votre conseil médical ou précaution à prendre..."
              value={recommendationText}
              onChange={(e) => setRecommendationText(e.target.value)}
            />
            
            <div className="flex justify-end gap-md">
              <Button 
                variant="secondary" 
                onClick={() => setShowRecommendationModal(false)}
              >
                Annuler
              </Button>
              <Button 
                variant="primary" 
                onClick={handleSendRecommendation}
                disabled={!recommendationText.trim()}
              >
                Envoyer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthAgentDashboard;
