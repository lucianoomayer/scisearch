import { useState } from 'react';
import { BookmarkPlus } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { saveArticle } from '../services/api';

export default function ArticleCard({ article, isAuthenticated, onSaved }) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveArticle(article);
      showToast('Article saved to favorites!', 'success');
      if (onSaved) onSaved();
    } catch (err) {
      if (err.code === 'SESSION_EXPIRED') return;
      if (err.code === 'DUPLICATE_FAVORITE') {
        showToast('Article already in favorites', 'info');
      } else {
        showToast(err.message || 'Error saving article', 'error');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="article-card">
      <div className="article-card-header">
        <h3>
          <a href={article.url} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
        </h3>
        <button
          className="btn-icon"
          disabled={!isAuthenticated || saving}
          onClick={handleSave}
          title={isAuthenticated ? 'Save to favorites' : 'Log in to save'}
        >
          <BookmarkPlus size={18} />
        </button>
      </div>
      <p className="article-card-authors">
        {article.authors?.length ? article.authors.join(', ') : 'Authors not available'}
      </p>
      <div className="article-card-meta">
        <span>Year: <strong>{article.publicationYear || 'N/A'}</strong></span>
        <span>Source: <strong>{article.source || 'N/A'}</strong></span>
      </div>
    </article>
  );
}
