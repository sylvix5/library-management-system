import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const res = await axios.get(`${API_URL}/genres`, {
          signal: controller.signal,
        });
        const data = res.data;
        setGenres(Array.isArray(data) ? data : data.data ?? data.genres ?? []);
      } catch {
        // Keep "All Genres" usable if /genres fails or cancels
      }
    }

    loadGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <main>
      <h1>Library Catalog</h1>
      <div className="catalog-controls">
        <SearchBar onSearch={handleSearch} />
        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          aria-label="Filter by genre"
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>
      <BookGrid genreId={genreId} search={search} />
    </main>
  );
}