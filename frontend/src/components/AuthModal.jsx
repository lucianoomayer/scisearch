import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { loginUser, registerUser } from '../services/api';

export default function AuthModal({ mode, onModeChange, onClose }) {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLogin = mode === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        const data = await loginUser(email, password);
        login(data.token, { name: data.name });
        showToast(`Welcome, ${data.name}!`, 'success');
      } else {
        const data = await registerUser(name, email, password);
        login(data.token, { name: data.name });
        showToast('Account created successfully!', 'success');
      }
      onClose();
    } catch (err) {
      if (err.code === 'EMAIL_ALREADY_EXISTS') {
        setError('This email is already registered. Try logging in.');
      } else if (err.code === 'INVALID_CREDENTIALS') {
        setError('Invalid email or password.');
      } else if (err.code === 'VALIDATION_ERROR') {
        setError(err.message);
      } else {
        setError(err.message || 'Something went wrong. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    onModeChange(isLogin ? 'register' : 'login');
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal-header">
          <h2>{isLogin ? 'Log In' : 'Create Account'}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={isLogin ? undefined : 6}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
          />
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>
        <p className="modal-footer">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" className="link-button" onClick={switchMode}>
            {isLogin ? 'Create one' : 'Log in'}
          </button>
        </p>
      </div>
    </>
  );
}
