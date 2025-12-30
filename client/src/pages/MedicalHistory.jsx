import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import Button from '../components/Common/Button';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import MedicalHistoryForm from '../components/MedicalHistory/MedicalHistoryForm';
import { format } from 'date-fns';
import './MedicalHistory.css';

const MedicalHistory = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (filterType === 'all') {
      setFilteredHistory(history);
    } else {
      setFilteredHistory(history.filter(item => item.type === filterType));
    }
  }, [filterType, history]);

  const fetchHistory = async () => {
    try {
      setLoading(true);

      // Récupérer l'historique
      const historyRes = await api.get('/medical-history');
      setHistory(historyRes.data.history || []);
      setFilteredHistory(historyRes.data.history || []);

      // Récupérer les statistiques
      const statsRes = await api.get('/medical-history/stats');
      setStats(statsRes.data.stats || {});

    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      await api.post('/medical-history', formData);
      setShowForm(false);
      fetchHistory();
      alert('Enregistrement ajouté avec succès !');
    } catch (error) {
      throw new Error(error.message || 'Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet enregistrement ?')) {
      return;
    }

    try {
      await api.delete(`/medical-history/${id}`);
      fetchHistory();
      alert('Enregistrement supprimé avec succès');
    } catch (error) {
      alert('Erreur lors de la suppression: ' + (error.message || 'Erreur serveur'));
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'consultation': return '🩺';
      case 'prescription': return '💊';
      case 'vaccination': return '💉';
      case 'test': return '🔬';
      default: return '📋';
    }
  };

  const getTypeLabel = (type) => {
    switch(type) {
      case 'consultation': return 'Consultation';
      case 'prescription': return 'Ordonnance';
      case 'vaccination': return 'Vaccination';
      case 'test': return 'Test médical';
      default: return 'Autre';
    }
  };

  const getTypeColor = (type) => {
    switch(type) {
      case 'consultation': return 'type-consultation';
      case 'prescription': return 'type-prescription';
      case 'vaccination': return 'type-vaccination';
      case 'test': return 'type-test';
      default: return 'type-other';
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  return (
    <div className="medical-history-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>📋 Mon Historique Médical</h1>
          <p className="text-secondary">
            Consultations, ordonnances, vaccinations et examens
          </p>
        </div>
        <div className="header-actions">
          <Button 
            variant="secondary" 
            onClick={() => navigate('/dashboard')}
          >
            ← Retour
          </Button>
          <Button variant="secondary" onClick={logout}>
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="stats-grid">
          <Card className="stat-card">
            <div className="stat-content">
              <div className="stat-value">{stats.total_records || 0}</div>
              <div className="stat-label">Total</div>
            </div>
          </Card>
          <Card className="stat-card">
            <div className="stat-icon">🩺</div>
            <div className="stat-content">
              <div className="stat-value">{stats.consultations || 0}</div>
              <div className="stat-label">Consultations</div>
            </div>
          </Card>
          <Card className="stat-card">
            <div className="stat-icon">💊</div>
            <div className="stat-content">
              <div className="stat-value">{stats.prescriptions || 0}</div>
              <div className="stat-label">Ordonnances</div>
            </div>
          </Card>
          <Card className="stat-card">
            <div className="stat-icon">💉</div>
            <div className="stat-content">
              <div className="stat-value">{stats.vaccinations || 0}</div>
              <div className="stat-label">Vaccinations</div>
            </div>
          </Card>
        </div>
      )}

      {/* Bouton d'ajout */}
      {!showForm && (
        <div className="add-section">
          <Button 
            variant="primary" 
            size="lg"
            onClick={() => setShowForm(true)}
          >
            ➕ Ajouter un enregistrement
          </Button>
        </div>
      )}

      {/* Formulaire */}
      {showForm && (
        <div className="form-section fade-in">
          <MedicalHistoryForm 
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Filtres */}
      {history.length > 0 && (
        <div className="filters-section">
          <div className="filter-buttons">
            <button 
              className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              Tout ({history.length})
            </button>
            <button 
              className={`filter-btn ${filterType === 'consultation' ? 'active' : ''}`}
              onClick={() => setFilterType('consultation')}
            >
              🩺 Consultations ({history.filter(h => h.type === 'consultation').length})
            </button>
            <button 
              className={`filter-btn ${filterType === 'prescription' ? 'active' : ''}`}
              onClick={() => setFilterType('prescription')}
            >
              💊 Ordonnances ({history.filter(h => h.type === 'prescription').length})
            </button>
            <button 
              className={`filter-btn ${filterType === 'vaccination' ? 'active' : ''}`}
              onClick={() => setFilterType('vaccination')}
            >
              💉 Vaccinations ({history.filter(h => h.type === 'vaccination').length})
            </button>
            <button 
              className={`filter-btn ${filterType === 'test' ? 'active' : ''}`}
              onClick={() => setFilterType('test')}
            >
              🔬 Tests ({history.filter(h => h.type === 'test').length})
            </button>
          </div>
        </div>
      )}

      {/* Liste de l'historique */}
      {filteredHistory.length > 0 ? (
        <div className="history-timeline">
          {filteredHistory.map((item) => (
            <Card key={item.id} className={`history-item ${getTypeColor(item.type)}`}>
              <div className="history-header">
                <div className="history-title-section">
                  <span className="history-icon">{getTypeIcon(item.type)}</span>
                  <div>
                    <h3 className="history-title">{item.title}</h3>
                    <span className="history-type">{getTypeLabel(item.type)}</span>
                  </div>
                </div>
                <div className="history-actions">
                  <span className="history-date">
                    {format(new Date(item.date), 'dd/MM/yyyy')}
                  </span>
                  {user.role === 'patient' && (
                    <Button 
                      variant="danger" 
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                    >
                      Supprimer
                    </Button>
                  )}
                </div>
              </div>

              {item.description && (
                <div className="history-description">
                  {item.description}
                </div>
              )}

              <div className="history-meta">
                {item.doctor_name && (
                  <div className="meta-item">
                    <span className="meta-label">Médecin :</span>
                    <span className="meta-value">{item.doctor_name}</span>
                  </div>
                )}
                {item.facility && (
                  <div className="meta-item">
                    <span className="meta-label">Établissement :</span>
                    <span className="meta-value">{item.facility}</span>
                  </div>
                )}
                <div className="meta-item">
                  <span className="meta-label">Ajouté le :</span>
                  <span className="meta-value">
                    {format(new Date(item.created_at), 'dd/MM/yyyy à HH:mm')}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="empty-state">
          <div className="empty-state-content">
            <div className="empty-icon">📋</div>
            <h3>
              {filterType === 'all' 
                ? 'Aucun enregistrement médical' 
                : `Aucun ${getTypeLabel(filterType).toLowerCase()}`}
            </h3>
            <p>
              {filterType === 'all'
                ? 'Commencez à enregistrer votre historique médical'
                : 'Aucun enregistrement de ce type pour le moment'}
            </p>
            {!showForm && (
              <Button 
                variant="primary" 
                onClick={() => setShowForm(true)}
                className="mt-lg"
              >
                Ajouter un enregistrement
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default MedicalHistory;
