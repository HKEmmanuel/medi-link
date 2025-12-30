import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import Card, { CardHeader, CardTitle, CardBody } from '../components/Common/Card';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import { format } from 'date-fns';
import './UserManagement.css';

const UserManagement = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'patient',
    phone: '',
    date_of_birth: '',
    gender: '',
    address: ''
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, roleFilter, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users', {
        params: { limit: 200 }
      });
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Filtre par rôle
    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }

    // Filtre par recherche
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(u =>
        u.first_name.toLowerCase().includes(search) ||
        u.last_name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search) ||
        (u.phone && u.phone.includes(search))
      );
    }

    setFilteredUsers(filtered);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = 'Email requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email invalide';
    }

    if (!editingUser && !formData.password) {
      errors.password = 'Mot de passe requis';
    } else if (!editingUser && formData.password.length < 6) {
      errors.password = 'Minimum 6 caractères';
    }

    if (!formData.first_name.trim()) {
      errors.first_name = 'Prénom requis';
    }

    if (!formData.last_name.trim()) {
      errors.last_name = 'Nom requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (editingUser) {
        // Mise à jour
        await api.put(`/admin/users/${editingUser.id}`, formData);
        alert('Utilisateur mis à jour avec succès');
      } else {
        // Création
        await api.post('/auth/register', formData);
        alert('Utilisateur créé avec succès');
      }

      resetForm();
      fetchUsers();
    } catch (error) {
      alert('Erreur: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (userToEdit) => {
    setEditingUser(userToEdit);
    setFormData({
      email: userToEdit.email,
      password: '',
      first_name: userToEdit.first_name,
      last_name: userToEdit.last_name,
      role: userToEdit.role,
      phone: userToEdit.phone || '',
      date_of_birth: userToEdit.date_of_birth || '',
      gender: userToEdit.gender || '',
      address: userToEdit.address || ''
    });
    setShowAddForm(true);
  };

  const handleDelete = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await api.delete(`/admin/users/${userId}`);
      alert('Utilisateur supprimé avec succès');
      fetchUsers();
    } catch (error) {
      alert('Erreur lors de la suppression: ' + (error.response?.data?.message || error.message));
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      role: 'patient',
      phone: '',
      date_of_birth: '',
      gender: '',
      address: ''
    });
    setFormErrors({});
    setEditingUser(null);
    setShowAddForm(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const getRoleBadgeClass = (role) => {
    switch(role) {
      case 'admin': return 'role-badge-admin';
      case 'health_agent': return 'role-badge-agent';
      case 'patient': return 'role-badge-patient';
      default: return '';
    }
  };

  const getRoleLabel = (role) => {
    switch(role) {
      case 'admin': return 'Administrateur';
      case 'health_agent': return 'Agent de santé';
      case 'patient': return 'Patient';
      default: return role;
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" />;
  }

  const stats = {
    total: users.length,
    patients: users.filter(u => u.role === 'patient').length,
    agents: users.filter(u => u.role === 'health_agent').length,
    admins: users.filter(u => u.role === 'admin').length
  };

  return (
    <div className="user-management">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>👥 Gestion des Utilisateurs</h1>
          <p className="text-secondary">
            Administration des comptes patients et agents de santé
          </p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={() => navigate('/dashboard')}>
            ← Retour au Dashboard
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="stats-row">
        <div className="stat-box">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats.patients}</div>
          <div className="stat-label">Patients</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats.agents}</div>
          <div className="stat-label">Agents</div>
        </div>
        <div className="stat-box">
          <div className="stat-value">{stats.admins}</div>
          <div className="stat-label">Admins</div>
        </div>
      </div>

      {/* Bouton d'ajout */}
      {!showAddForm && (
        <div className="add-user-section">
          <Button variant="primary" size="lg" onClick={() => setShowAddForm(true)}>
            ➕ Ajouter un utilisateur
          </Button>
        </div>
      )}

      {/* Formulaire d'ajout/modification */}
      {showAddForm && (
        <Card className="user-form-card">
          <CardHeader>
            <CardTitle>
              {editingUser ? '✏️ Modifier l\'utilisateur' : '➕ Nouvel utilisateur'}
            </CardTitle>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="user-form">
              <div className="form-grid">
                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  error={formErrors.email}
                />
                {!editingUser && (
                  <Input
                    label="Mot de passe"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    error={formErrors.password}
                  />
                )}
                <Input
                  label="Prénom"
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                  error={formErrors.first_name}
                />
                <Input
                  label="Nom"
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                  error={formErrors.last_name}
                />
                <div className="form-group">
                  <label className="form-label">Rôle *</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="form-select"
                    required
                  >
                    <option value="patient">Patient</option>
                    <option value="health_agent">Agent de santé</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>
                <Input
                  label="Téléphone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <Input
                  label="Date de naissance"
                  type="date"
                  name="date_of_birth"
                  value={formData.date_of_birth}
                  onChange={handleChange}
                />
                <div className="form-group">
                  <label className="form-label">Genre</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="">Non spécifié</option>
                    <option value="M">Masculin</option>
                    <option value="F">Féminin</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Adresse</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="2"
                />
              </div>
              <div className="form-actions">
                <Button type="button" variant="secondary" onClick={resetForm}>
                  Annuler
                </Button>
                <Button type="submit" variant="primary">
                  {editingUser ? 'Mettre à jour' : 'Créer'}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Filtres et recherche */}
      <Card>
        <CardBody>
          <div className="filters-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍 Rechercher par nom, email ou téléphone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="role-filters">
              <button
                className={`filter-btn ${roleFilter === 'all' ? 'active' : ''}`}
                onClick={() => setRoleFilter('all')}
              >
                Tous ({users.length})
              </button>
              <button
                className={`filter-btn ${roleFilter === 'patient' ? 'active' : ''}`}
                onClick={() => setRoleFilter('patient')}
              >
                Patients ({stats.patients})
              </button>
              <button
                className={`filter-btn ${roleFilter === 'health_agent' ? 'active' : ''}`}
                onClick={() => setRoleFilter('health_agent')}
              >
                Agents ({stats.agents})
              </button>
              <button
                className={`filter-btn ${roleFilter === 'admin' ? 'active' : ''}`}
                onClick={() => setRoleFilter('admin')}
              >
                Admins ({stats.admins})
              </button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Liste des utilisateurs */}
      <Card>
        <CardHeader>
          <CardTitle>
            Utilisateurs ({filteredUsers.length})
          </CardTitle>
        </CardHeader>
        <CardBody>
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Téléphone</th>
                  <th>Date de naissance</th>
                  <th>Inscription</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="user-name">
                      {u.first_name} {u.last_name}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge ${getRoleBadgeClass(u.role)}`}>
                        {getRoleLabel(u.role)}
                      </span>
                    </td>
                    <td>{u.phone || '-'}</td>
                    <td>
                      {u.date_of_birth ? format(new Date(u.date_of_birth), 'dd/MM/yyyy') : '-'}
                    </td>
                    <td>{format(new Date(u.created_at), 'dd/MM/yyyy')}</td>
                    <td>
                      <div className="action-buttons">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleEdit(u)}
                        >
                          Modifier
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(u.id)}
                          disabled={u.id === user.id || u.role === 'admin'}
                        >
                          Supprimer
                        </Button>
                      </div>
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

export default UserManagement;
