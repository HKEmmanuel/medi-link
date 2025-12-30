import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import api from '../config/api';
import Input from '../components/Common/Input';
import Button from '../components/Common/Button';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message || 'Erreur lors de la connexion');
    }
    
    setLoading(false);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/google', {
        token: credentialResponse.credential
      });
      
      // Stockage du token et redirection
      localStorage.setItem('token', res.data.token);
      // On force un rechargement pour que le AuthContext prenne en compte le nouveau token
      window.location.href = '/dashboard'; 
    } catch (error) {
      setError('Erreur lors de la connexion Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <div className="logo-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <path d="M20 5L20 35M5 20L35 20" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                <circle cx="20" cy="20" r="15" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h1>MEDI-LINK</h1>
          </div>
          <p className="login-subtitle">Suivi de Santé Communautaire</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <h2 className="form-title">Connexion</h2>
          
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="votre@email.com"
            required
          />

          <Input
            label="Mot de passe"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="login-button"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </Button>

          <div className="mt-lg">
            <div className="text-center text-sm text-secondary mb-sm">
              Ou continuer avec
            </div>
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Échec de la connexion Google')}
                useOneTap
                theme="outline"
                shape="pill"
                text="signin_with"
                locale="fr"
              />
            </div>
          </div>

          <div className="login-footer">
            <p>
              Pas encore de compte ?{' '}
              <Link to="/register" className="link-primary">
                S'inscrire
              </Link>
            </p>
          </div>
        </form>

        {/* <div className="login-info">
          <p className="text-sm text-secondary">
            💡 Compte de test : admin@medilink.com / admin123
          </p>
        </div> */}
      </div>
    </div>
  );
};

export default Login;
