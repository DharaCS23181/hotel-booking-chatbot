const RECENT_SEARCHES_KEY = 'staygenie_recent_searches';

export const getRecentSearches = () => {
  try {
    const data = localStorage.getItem(RECENT_SEARCHES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading recent searches', e);
    return [];
  }
};

export const addRecentSearch = (search) => {
  if (!search || typeof search !== 'string') return;
  
  try {
    const searches = getRecentSearches();
    // Remove if exists to push to front
    const filtered = searches.filter(s => s.toLowerCase() !== search.toLowerCase());
    const updated = [search, ...filtered].slice(0, 5); // Keep max 5
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving recent search', e);
  }
};
