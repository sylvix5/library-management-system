import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');

      try {
        const res = await axios.get(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });
        const data = res.data;
        setBook(data.data ?? data.book ?? data);
      } catch (err) {
        if (!axios.isCancel(err) && err.code !== 'ERR_CANCELED') {
          if (err.response?.status === 404) {
            setError('Book not found.');
          } else {
            setError(
              err.response?.data?.message || err.message || 'Unable to load book details.'
            );
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  return (
    <main>
      <p>
        <Link to="/">← Back to Catalog</Link>
      </p>
      {loading && <p>Loading book details...</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {!loading && !error && book && (
        <article>
          <h2>{book.title}</h2>
          <p>
            <strong>Author:</strong> {book.author}
          </p>
          {book.isbn && (
            <p>
              <strong>ISBN:</strong> {book.isbn}
            </p>
          )}
          {book.genre?.name && (
            <p>
              <strong>Genre:</strong> {book.genre.name}
            </p>
          )}
          {typeof book.totalCopies === 'number' && (
            <p>
              <strong>Total Copies:</strong> {book.totalCopies}
            </p>
          )}
          {typeof book.availableCopies === 'number' && (
            <p>
              <strong>Available Copies:</strong> {book.availableCopies}
            </p>
          )}
          {book.description && <p>{book.description}</p>}
        </article>
      )}
    </main>
  );
}