import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../hooks/useTheme';
import SearchField from './SearchField';
import { Bookmark, LogOut, Sun, Moon } from 'lucide-react';

export default function Header({ onSearch, onLoginClick, onRegisterClick, onFavoritesClick }) {
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-brand">
        <h1>SciSearch</h1>
      </div>
      <div className="header-search">
        <SearchField onSearch={onSearch} />
      </div>
      <nav className="header-actions">
        <button
          className="btn-icon"
          onClick={toggleTheme}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        {isAuthenticated ? (
          <>
            <span className="header-user">Hi, {user?.name?.split(' ')[0]}</span>
            <button className="btn btn-outline" onClick={onFavoritesClick}>
              <Bookmark size={16} />
              Favorites
            </button>
            <button className="btn btn-ghost" onClick={logout}>
              <LogOut size={16} />
              Log out
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-outline" onClick={onLoginClick}>Log in</button>
            <button className="btn btn-primary" onClick={onRegisterClick}>Register</button>
          </>
        )}
      </nav>
    </header>
  );
}
