import { useState, useRef, useEffect } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function SearchField({ onSearch }) {
  const [query, setQuery] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [activeFilter, setActiveFilter] = useState({});
  const filterRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) onSearch(query.trim(), activeFilter);
  };

  const applyFilter = () => {
    const filter = {};
    if (startYear) filter.startYear = parseInt(startYear);
    if (endYear) filter.endYear = parseInt(endYear);
    setActiveFilter(filter);
    setShowFilter(false);
    if (query.trim()) onSearch(query.trim(), filter);
  };

  const clearFilter = () => {
    setStartYear('');
    setEndYear('');
    setActiveFilter({});
    setShowFilter(false);
    if (query.trim()) onSearch(query.trim(), {});
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setShowFilter(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="search-input-wrapper">
        <Search size={16} className="search-icon" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by keyword, author, or DOI..."
        />
      </div>
      <div ref={filterRef} style={{ position: 'relative' }}>
        <button
          type="button"
          className={`btn-icon ${Object.keys(activeFilter).length > 0 ? 'active' : ''}`}
          onClick={() => setShowFilter(!showFilter)}
          title="Filter by year"
        >
          <SlidersHorizontal size={16} />
        </button>
        {showFilter && (
          <div className="filter-dropdown">
            <div>
              <label htmlFor="start-year">From year</label>
              <input
                id="start-year"
                type="number"
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                placeholder="e.g. 2020"
              />
            </div>
            <div>
              <label htmlFor="end-year">To year</label>
              <input
                id="end-year"
                type="number"
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                placeholder="e.g. 2024"
              />
            </div>
            <div className="filter-actions">
              <button type="button" className="btn btn-primary filter-apply" onClick={applyFilter}>Apply</button>
              <button type="button" className="btn btn-ghost" onClick={clearFilter}>Clear</button>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
