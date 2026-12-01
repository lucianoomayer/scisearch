import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import ArticleCard from './components/ArticleCard';
import Pagination from './components/Pagination';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';
import { useArticles } from './hooks/useArticles';

export default function App() {
  const { isAuthenticated } = useAuth();
  const [authModal, setAuthModal] = useState(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const { articles, isLoading, error, fetchArticles } = useArticles();
  const [sidebarKey, setSidebarKey] = useState(0);
  const mainRef = useRef(null);

  const articlesPerPage = 10;
  const totalPages = Math.ceil(articles.length / articlesPerPage);

  const currentArticles = useMemo(() => {
    const start = (currentPage - 1) * articlesPerPage;
    return articles.slice(start, start + articlesPerPage);
  }, [articles, currentPage]);

  const handleSearch = useCallback((term, filter) => {
    setSearchTerm(term);
    setCurrentPage(1);
    fetchArticles(term, filter);
  }, [fetchArticles]);

  useEffect(() => {
    if (!isAuthenticated) setShowSidebar(false);
  }, [isAuthenticated]);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage]);

  return (
    <>
      <Header
        onSearch={handleSearch}
        onLoginClick={() => setAuthModal('login')}
        onRegisterClick={() => setAuthModal('register')}
        onFavoritesClick={() => setShowSidebar(true)}
      />
      <main className="main" ref={mainRef}>
        {isLoading && <p className="status-message">Searching articles...</p>}
        {error && <p className="status-message error">{error}</p>}
        {articles.length > 0 && (
          <section>
            <div className="results-header">
              <h2>Results for &ldquo;{searchTerm}&rdquo;</h2>
              <span>{articles.length} articles found</span>
            </div>
            <div className="results-list">
              {currentArticles.map(article => (
                <ArticleCard
                  key={article.externalId}
                  article={article}
                  isAuthenticated={isAuthenticated}
                  onSaved={() => setSidebarKey(k => k + 1)}
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </section>
        )}
        {!isLoading && !error && searchTerm && articles.length === 0 && (
          <p className="status-message">No articles found for &ldquo;{searchTerm}&rdquo;.</p>
        )}
        {!isLoading && !error && !searchTerm && (
          <div className="welcome-message">
            <h2>Welcome to SciSearch</h2>
            <p>Search for scientific articles across PubMed and CrossRef databases.</p>
          </div>
        )}
      </main>
      {showSidebar && (
        <Sidebar key={sidebarKey} onClose={() => setShowSidebar(false)} />
      )}
      {authModal && (
        <AuthModal
          mode={authModal}
          onModeChange={setAuthModal}
          onClose={() => setAuthModal(null)}
        />
      )}
    </>
  );
}
