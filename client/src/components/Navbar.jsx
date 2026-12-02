import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { readingList } = useReadingList();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-base font-bold text-slate-900">
          Library System
        </Link>

        <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-slate-950">
            Catalog
          </Link>
          <Link to="/book-space" className="hover:text-slate-950">
            Book Space
          </Link>

          <span
            aria-label="Reading list count"
            className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800"
          >
            Reading List: {readingList.length}
          </span>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="hover:text-slate-950">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}