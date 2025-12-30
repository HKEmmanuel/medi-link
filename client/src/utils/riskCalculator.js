// Calculer le niveau de risque basé sur les symptômes
export const calculateRiskLevel = (symptom) => {
  let riskScore = 0;
  const risks = [];

  // Vérifier la température
  if (symptom.temperature) {
    if (symptom.temperature > 38.5) {
      riskScore += 3;
      risks.push({ type: 'Fièvre élevée', severity: 'high' });
    } else if (symptom.temperature > 37.5) {
      riskScore += 2;
      risks.push({ type: 'Fièvre modérée', severity: 'medium' });
    }
  }

  // Vérifier la tension artérielle
  if (symptom.blood_pressure_systolic) {
    if (symptom.blood_pressure_systolic > 140 || symptom.blood_pressure_systolic < 90) {
      riskScore += 3;
      risks.push({ type: 'Tension anormale', severity: 'high' });
    } else if (symptom.blood_pressure_systolic > 130 || symptom.blood_pressure_systolic < 100) {
      riskScore += 1;
      risks.push({ type: 'Tension à surveiller', severity: 'medium' });
    }
  }

  // Vérifier la glycémie
  if (symptom.blood_sugar) {
    if (symptom.blood_sugar > 180 || symptom.blood_sugar < 70) {
      riskScore += 3;
      risks.push({ type: 'Glycémie critique', severity: 'high' });
    } else if (symptom.blood_sugar > 140) {
      riskScore += 2;
      risks.push({ type: 'Glycémie élevée', severity: 'medium' });
    }
  }

  // Vérifier le niveau de douleur
  if (symptom.pain_level) {
    if (symptom.pain_level >= 7) {
      riskScore += 3;
      risks.push({ type: 'Douleur sévère', severity: 'high' });
    } else if (symptom.pain_level >= 4) {
      riskScore += 1;
      risks.push({ type: 'Douleur modérée', severity: 'medium' });
    }
  }

  // Déterminer le niveau de risque global
  let level = 'normal';
  if (riskScore >= 5) {
    level = 'high';
  } else if (riskScore >= 2) {
    level = 'medium';
  } else if (riskScore > 0) {
    level = 'low';
  }

  return {
    level,
    score: riskScore,
    risks
  };
};

// Obtenir la couleur du badge de risque
export const getRiskColor = (level) => {
  switch (level) {
    case 'high':
      return 'danger';
    case 'medium':
      return 'warning';
    case 'low':
      return 'success';
    default:
      return 'info';
  }
};

// Obtenir le label du niveau de risque
export const getRiskLabel = (level) => {
  switch (level) {
    case 'high':
      return 'Risque élevé';
    case 'medium':
      return 'Risque modéré';
    case 'low':
      return 'Risque faible';
    default:
      return 'Normal';
  }
};
