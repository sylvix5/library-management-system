import { useEffect, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError('');

      try {
        const params = {};
        if (genreId) params.genreId = genreId;
        if (search) params.search = search;

        const res = await axios.get(`${API_URL}/books`, {
          params,
          signal: controller.signal,
        });

        const data = res.data;
        const list = Array.isArray(data) ? data : data.data ?? data.books ?? [];
        setBooks(list);
      } catch (err) {
        if (!axios.isCancel(err) && err.code !== 'ERR_CANCELED') {
          setError(err.response?.data?.message || err.message || 'Unable to load books.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, search]);

  if (loading) return <p>Loading books...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (books.length === 0) return <p>No books match your current filter.</p>;

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}