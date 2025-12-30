import { useState } from 'react';
import Input from '../Common/Input';
import Button from '../Common/Button';
import './MedicalHistoryForm.css';

const MedicalHistoryForm = ({ onSubmit, onCancel, initialData = null }) => {
  const [formData, setFormData] = useState(initialData || {
    type: 'consultation',
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    doctor_name: '',
    facility: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    }

    if (!formData.date) {
      newErrors.date = 'La date est requise';
    }

    if (formData.type === 'consultation' && !formData.doctor_name.trim()) {
      newErrors.doctor_name = 'Le nom du médecin est requis pour une consultation';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      setErrors({
        general: error.message || 'Erreur lors de l\'enregistrement'
      });
    } finally {
      setLoading(false);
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

  return (
    <form onSubmit={handleSubmit} className="medical-history-form">
      <h3 className="form-title">
        {initialData ? 'Modifier l\'enregistrement' : 'Nouvel enregistrement médical'}
      </h3>

      {errors.general && (
        <div className="alert alert-danger">
          {errors.general}
        </div>
      )}

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="type" className="form-label">
            Type d'enregistrement <span className="required">*</span>
          </label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="consultation">{getTypeIcon('consultation')} Consultation</option>
            <option value="prescription">{getTypeIcon('prescription')} Ordonnance</option>
            <option value="vaccination">{getTypeIcon('vaccination')} Vaccination</option>
            <option value="test">{getTypeIcon('test')} Test médical</option>
            <option value="other">{getTypeIcon('other')} Autre</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <Input
          label="Titre"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Ex: Consultation générale, Vaccin COVID-19..."
          required
          error={errors.title}
        />
      </div>

      <div className="form-row">
        <Input
          label="Date"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          required
          max={new Date().toISOString().split('T')[0]}
          error={errors.date}
        />
      </div>

      {formData.type === 'consultation' && (
        <>
          <div className="form-row">
            <Input
              label="Nom du médecin"
              type="text"
              name="doctor_name"
              value={formData.doctor_name}
              onChange={handleChange}
              placeholder="Dr. Nom Prénom"
              required
              error={errors.doctor_name}
            />
          </div>
          <div className="form-row">
            <Input
              label="Établissement"
              type="text"
              name="facility"
              value={formData.facility}
              onChange={handleChange}
              placeholder="Hôpital, Clinique..."
            />
          </div>
        </>
      )}

      {formData.type === 'vaccination' && (
        <div className="form-row">
          <Input
            label="Établissement"
            type="text"
            name="facility"
            value={formData.facility}
            onChange={handleChange}
            placeholder="Centre de vaccination..."
          />
        </div>
      )}

      {formData.type === 'prescription' && (
        <div className="form-row">
          <Input
            label="Prescripteur"
            type="text"
            name="doctor_name"
            value={formData.doctor_name}
            onChange={handleChange}
            placeholder="Dr. Nom Prénom"
          />
        </div>
      )}

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description / Notes
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="form-textarea"
          placeholder="Détails de la consultation, médicaments prescrits, observations..."
          rows="5"
        />
      </div>

      <div className="form-actions">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Annuler
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Enregistrement...' : initialData ? 'Mettre à jour' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  );
};

export default MedicalHistoryForm;
