import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  return (
    <div className={`loading-container ${className}`}>
      <div className={`spinner spinner-${size}`}></div>
    </div>
  );
};

export default LoadingSpinner;
