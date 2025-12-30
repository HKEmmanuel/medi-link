import { getRiskColor, getRiskLabel } from '../../utils/riskCalculator';

const RiskBadge = ({ level, showLabel = true, className = '' }) => {
  const color = getRiskColor(level);
  const label = getRiskLabel(level);
  
  return (
    <span className={`badge badge-${color} ${className}`}>
      {showLabel ? label : level}
    </span>
  );
};

export default RiskBadge;
