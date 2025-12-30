import Symptom from '../models/Symptom.js';
import Alert from '../models/Alert.js';
import db from '../config/database.js';

class AlertService {
  // Analyser les symptômes et créer des alertes si nécessaire
  static async analyzeSymptoms(symptomId, userId) {
    try {
      // Récupérer le symptôme
      const symptom = await Symptom.findById(symptomId);
      if (!symptom) return;

      const alerts = [];

      // Récupérer les règles d'alerte actives
      const [rules] = await db.execute(
        'SELECT * FROM alert_rules WHERE is_active = TRUE'
      );

      // Vérifier chaque règle
      for (const rule of rules) {
        const alertData = this.checkRule(symptom, rule);
        if (alertData) {
          alerts.push(alertData);
        }
      }

      // Vérifier la persistance des symptômes
      const persistenceAlert = await this.checkPersistence(userId, symptom);
      if (persistenceAlert) {
        alerts.push(persistenceAlert);
      }

      // Créer les alertes
      for (const alertData of alerts) {
        await Alert.create({
          user_id: userId,
          symptom_id: symptomId,
          ...alertData
        });
      }

      return alerts.length;
    } catch (error) {
      console.error('Erreur lors de l\'analyse des symptômes:', error);
      throw error;
    }
  }

  // Vérifier une règle spécifique
  static checkRule(symptom, rule) {
    const value = symptom[rule.parameter];
    
    // Si la valeur n'existe pas, ignorer cette règle
    if (value === null || value === undefined) return null;

    let triggered = false;

    switch (rule.condition_type) {
      case 'greater_than':
        triggered = value > rule.threshold_value;
        break;
      
      case 'less_than':
        triggered = value < rule.threshold_value;
        break;
      
      case 'between':
        triggered = value >= rule.threshold_min && value <= rule.threshold_max;
        break;
      
      case 'equal':
        triggered = value === rule.threshold_value;
        break;
    }

    if (triggered) {
      return {
        alert_type: rule.rule_name,
        severity: rule.severity,
        message: rule.message_template.replace('{value}', value)
      };
    }

    return null;
  }

  // Vérifier la persistance des symptômes
  static async checkPersistence(userId, currentSymptom) {
    try {
      // Récupérer les symptômes des 7 derniers jours
      const recentSymptoms = await Symptom.getRecentSymptoms(userId, 7);
      
      if (recentSymptoms.length < 3) return null;

      // Vérifier les symptômes persistants
      const persistentSymptoms = this.findPersistentSymptoms(recentSymptoms);

      if (persistentSymptoms.fever >= 5) {
        return {
          alert_type: 'persistent_fever',
          severity: 'high',
          message: `Fièvre persistante détectée pendant ${persistentSymptoms.fever} jours consécutifs. Consultation urgente recommandée.`
        };
      }

      if (persistentSymptoms.fever >= 3) {
        return {
          alert_type: 'persistent_fever',
          severity: 'medium',
          message: `Fièvre persistante détectée pendant ${persistentSymptoms.fever} jours. Surveillance nécessaire.`
        };
      }

      if (persistentSymptoms.pain >= 5) {
        return {
          alert_type: 'persistent_pain',
          severity: 'high',
          message: `Douleur persistante (niveau ${currentSymptom.pain_level}) pendant ${persistentSymptoms.pain} jours. Consultation recommandée.`
        };
      }

      if (persistentSymptoms.pain >= 3) {
        return {
          alert_type: 'persistent_pain',
          severity: 'medium',
          message: `Douleur persistante détectée pendant ${persistentSymptoms.pain} jours.`
        };
      }

      return null;
    } catch (error) {
      console.error('Erreur lors de la vérification de persistance:', error);
      return null;
    }
  }

  // Trouver les symptômes persistants
  static findPersistentSymptoms(symptoms) {
    let consecutiveFever = 0;
    let consecutivePain = 0;
    let maxFever = 0;
    let maxPain = 0;

    // Trier par date décroissante
    symptoms.sort((a, b) => new Date(b.symptom_date) - new Date(a.symptom_date));

    for (const symptom of symptoms) {
      // Vérifier la fièvre (> 37.5°C)
      if (symptom.temperature && symptom.temperature > 37.5) {
        consecutiveFever++;
        maxFever = Math.max(maxFever, consecutiveFever);
      } else {
        consecutiveFever = 0;
      }

      // Vérifier la douleur (niveau > 3)
      if (symptom.pain_level && symptom.pain_level > 3) {
        consecutivePain++;
        maxPain = Math.max(maxPain, consecutivePain);
      } else {
        consecutivePain = 0;
      }
    }

    return {
      fever: maxFever,
      pain: maxPain
    };
  }

  // Obtenir le niveau de risque global d'un patient
  static async getRiskLevel(userId) {
    try {
      const stats = await Alert.getStats(userId);
      
      if (stats.high_severity > 0 && stats.active > 0) {
        return 'high';
      }
      
      if (stats.medium_severity > 0 && stats.active > 0) {
        return 'medium';
      }
      
      if (stats.active > 0) {
        return 'low';
      }
      
      return 'normal';
    } catch (error) {
      console.error('Erreur lors du calcul du niveau de risque:', error);
      return 'unknown';
    }
  }
}

export default AlertService;
