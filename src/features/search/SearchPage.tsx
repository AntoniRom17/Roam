import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../../components/navigation/AppHeader';
import { buildSearchIndex, rankSearch, type SearchResult } from '../../services/search';

export function SearchPage() {
  const [query, setQuery] = useState(''); const [index, setIndex] = useState<SearchResult[]>([]);
  useEffect(() => { void buildSearchIndex().then(setIndex); }, []);
  const results = useMemo(() => rankSearch(index, query).slice(0, 60), [index, query]);
  return <div className="page"><AppHeader title="Search" back /><label className="search-box"><Search size={20} aria-hidden="true" /><span className="sr-only">Search Roam</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Destination, flight, confirmation…" />{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={18} /></button>}</label>{query && <p className="tiny search-count">{results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'No results on this device'}</p>}<div className="search-results">{results.map((result) => <Link to={result.route} className="search-result" key={`${result.kind}-${result.id}`}><span className="search-result__kind">{result.kind}</span><div><strong>{result.title}</strong><span>{result.subtitle}</span></div></Link>)}</div>{!query && <div className="search-suggestions"><p className="eyebrow">Try searching</p><div className="cluster">{['passport','hotel','confirmation','coffee'].map((term) => <button key={term} onClick={() => setQuery(term)}>{term}</button>)}</div></div>}</div>;
}
