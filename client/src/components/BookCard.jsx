import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <h3>
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h3>
      <p>Author: {book.author}</p>
      {book.genre?.name && <p>Genre: {book.genre.name}</p>}
      {typeof book.availableCopies === 'number' && (
        <p>Available: {book.availableCopies}</p>
      )}
    </article>
  );
}