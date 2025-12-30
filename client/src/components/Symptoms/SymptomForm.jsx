import { useState } from 'react';
import Input from '../Common/Input';
import Button from '../Common/Button';
import './SymptomForm.css';

const SymptomForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    symptom_date: new Date().toISOString().split('T')[0],
    temperature: '',
    blood_pressure_systolic: '',
    blood_pressure_diastolic: '',
    blood_sugar: '',
    pain_level: '',
    pain_location: '',
    other_symptoms: '',
    comments: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Validation de la température
    if (formData.temperature) {
      const temp = parseFloat(formData.temperature);
      if (temp < 35 || temp > 45) {
        newErrors.temperature = 'La température doit être entre 35°C et 45°C';
      }
    }

    // Validation de la tension artérielle
    if (formData.blood_pressure_systolic) {
      const systolic = parseInt(formData.blood_pressure_systolic);
      if (systolic < 50 || systolic > 250) {
        newErrors.blood_pressure_systolic = 'La tension systolique doit être entre 50 et 250 mmHg';
      }
    }

    if (formData.blood_pressure_diastolic) {
      const diastolic = parseInt(formData.blood_pressure_diastolic);
      if (diastolic < 30 || diastolic > 150) {
        newErrors.blood_pressure_diastolic = 'La tension diastolique doit être entre 30 et 150 mmHg';
      }
    }

    // Validation de la glycémie
    if (formData.blood_sugar) {
      const sugar = parseFloat(formData.blood_sugar);
      if (sugar < 20 || sugar > 600) {
        newErrors.blood_sugar = 'La glycémie doit être entre 20 et 600 mg/dL';
      }
    }

    // Validation du niveau de douleur
    if (formData.pain_level) {
      const pain = parseInt(formData.pain_level);
      if (pain < 0 || pain > 10) {
        newErrors.pain_level = 'Le niveau de douleur doit être entre 0 et 10';
      }
    }

    // Au moins un symptôme doit être renseigné
    const hasSymptom = formData.temperature || 
                       formData.blood_pressure_systolic || 
                       formData.blood_sugar || 
                       formData.pain_level ||
                       formData.other_symptoms;

    if (!hasSymptom) {
      newErrors.general = 'Veuillez renseigner au moins un symptôme';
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
    // Effacer l'erreur du champ modifié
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
      // Préparer les données (convertir les chaînes vides en null)
      const dataToSubmit = {
        symptom_date: formData.symptom_date,
        temperature: formData.temperature ? parseFloat(formData.temperature) : null,
        blood_pressure_systolic: formData.blood_pressure_systolic ? parseInt(formData.blood_pressure_systolic) : null,
        blood_pressure_diastolic: formData.blood_pressure_diastolic ? parseInt(formData.blood_pressure_diastolic) : null,
        blood_sugar: formData.blood_sugar ? parseFloat(formData.blood_sugar) : null,
        pain_level: formData.pain_level ? parseInt(formData.pain_level) : null,
        pain_location: formData.pain_location || null,
        other_symptoms: formData.other_symptoms || null,
        comments: formData.comments || null
      };

      await onSubmit(dataToSubmit);

      // Réinitialiser le formulaire
      setFormData({
        symptom_date: new Date().toISOString().split('T')[0],
        temperature: '',
        blood_pressure_systolic: '',
        blood_pressure_diastolic: '',
        blood_sugar: '',
        pain_level: '',
        pain_location: '',
        other_symptoms: '',
        comments: ''
      });
    } catch (error) {
      setErrors({
        general: error.message || 'Erreur lors de l\'enregistrement'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="symptom-form">
      <h3 className="form-title">Enregistrer vos symptômes</h3>

      {errors.general && (
        <div className="alert alert-danger">
          {errors.general}
        </div>
      )}

      <div className="form-row">
        <Input
          label="Date"
          type="date"
          name="symptom_date"
          value={formData.symptom_date}
          onChange={handleChange}
          required
          max={new Date().toISOString().split('T')[0]}
        />
      </div>

      <div className="form-section">
        <h4 className="section-title">🌡️ Température</h4>
        <div className="form-row">
          <Input
            label="Température (°C)"
            type="number"
            name="temperature"
            value={formData.temperature}
            onChange={handleChange}
            placeholder="37.5"
            step="0.1"
            min="35"
            max="45"
            error={errors.temperature}
          />
        </div>
      </div>

      <div className="form-section">
        <h4 className="section-title">❤️ Tension Artérielle</h4>
        <div className="form-row form-row-2">
          <Input
            label="Systolique (mmHg)"
            type="number"
            name="blood_pressure_systolic"
            value={formData.blood_pressure_systolic}
            onChange={handleChange}
            placeholder="120"
            min="50"
            max="250"
            error={errors.blood_pressure_systolic}
          />
          <Input
            label="Diastolique (mmHg)"
            type="number"
            name="blood_pressure_diastolic"
            value={formData.blood_pressure_diastolic}
            onChange={handleChange}
            placeholder="80"
            min="30"
            max="150"
            error={errors.blood_pressure_diastolic}
          />
        </div>
      </div>

      <div className="form-section">
        <h4 className="section-title">🩸 Glycémie</h4>
        <div className="form-row">
          <Input
            label="Glycémie (mg/dL)"
            type="number"
            name="blood_sugar"
            value={formData.blood_sugar}
            onChange={handleChange}
            placeholder="100"
            step="0.1"
            min="20"
            max="600"
            error={errors.blood_sugar}
          />
        </div>
      </div>

      <div className="form-section">
        <h4 className="section-title">😣 Douleur</h4>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="pain_level" className="form-label">
              Niveau de douleur (0 = aucune, 10 = insupportable)
            </label>
            <div className="pain-scale">
              <input
                type="range"
                id="pain_level"
                name="pain_level"
                value={formData.pain_level || 0}
                onChange={handleChange}
                min="0"
                max="10"
                className="pain-slider"
              />
              <div className="pain-value">{formData.pain_level || 0}/10</div>
            </div>
            {errors.pain_level && <div className="form-error">{errors.pain_level}</div>}
          </div>
        </div>
        {formData.pain_level > 0 && (
          <div className="form-row">
            <Input
              label="Localisation de la douleur"
              type="text"
              name="pain_location"
              value={formData.pain_location}
              onChange={handleChange}
              placeholder="Ex: Tête, Abdomen, Dos..."
            />
          </div>
        )}
      </div>

      <div className="form-section">
        <h4 className="section-title">📝 Autres Informations</h4>
        <div className="form-group">
          <label htmlFor="other_symptoms" className="form-label">
            Autres symptômes
          </label>
          <textarea
            id="other_symptoms"
            name="other_symptoms"
            value={formData.other_symptoms}
            onChange={handleChange}
            className="form-textarea"
            placeholder="Ex: Fatigue, nausées, vertiges..."
            rows="3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="comments" className="form-label">
            Commentaires
          </label>
          <textarea
            id="comments"
            name="comments"
            value={formData.comments}
            onChange={handleChange}
            className="form-textarea"
            placeholder="Informations complémentaires..."
            rows="3"
          />
        </div>
      </div>

      <div className="form-actions">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Annuler
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={loading}>
          {loading ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </div>
    </form>
  );
};

export default SymptomForm;
