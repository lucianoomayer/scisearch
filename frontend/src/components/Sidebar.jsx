import { useState, useEffect } from 'react';
import { Trash2, X } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { fetchFavoriteArticles, deleteArticle } from '../services/api';

export default function Sidebar({ onClose }) {
  const { showToast } = useToast();
  const [articles, setArticles] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchFavoriteArticles();
        setArticles(data);
      } catch {
        showToast('Error loading favorites', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async (favoriteId) => {
    try {
      await deleteArticle(favoriteId);
      setArticles(prev => prev.filter(f => f.id !== favoriteId));
      showToast('Article removed from favorites', 'success');
    } catch (err) {
      if (err.code === 'SESSION_EXPIRED') return;
      if (err.code === 'FAVORITE_NOT_FOUND') {
        setArticles(prev => prev.filter(f => f.id !== favoriteId));
        showToast('Favorite was already removed', 'info');
      } else {
        showToast(err.message || 'Error removing article', 'error');
      }
    }
  };

  const filtered = articles.filter(f =>
    f.article.title.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <>
      <div className="sidebar-overlay" onClick={onClose} />
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>My Favorites</h2>
          <button className="sidebar-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <input
          type="text"
          className="sidebar-filter"
          placeholder="Filter by title..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="sidebar-list">
          {loading ? (
            <p className="sidebar-empty">Loading...</p>
          ) : articles.length === 0 ? (
            <p className="sidebar-empty">No favorites yet. Save articles from search results!</p>
          ) : filtered.length === 0 ? (
            <p className="sidebar-empty">No matches found.</p>
          ) : (
            filtered.map(fav => (
              <div className="sidebar-card" key={fav.id}>
                <div className="sidebar-card-header">
                  <a href={fav.article.url} target="_blank" rel="noopener noreferrer">
                    {fav.article.title}
                  </a>
                  <button
                    className="sidebar-delete"
                    onClick={() => handleDelete(fav.id)}
                    title="Remove from favorites"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="sidebar-card-meta">
                  <span>{fav.article.publicationYear || 'N/A'}</span>
                  <span>&middot;</span>
                  <span>{fav.article.source}</span>
                  <span>&middot;</span>
                  <span>Saved: {fav.favoriteAt}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
}
