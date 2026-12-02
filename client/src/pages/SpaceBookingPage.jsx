import { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 'quiet-pod-a', name: 'Quiet Study Pod A' },
  { id: 'group-room-1', name: 'Group Discussion Room 1' },
  { id: 'media-lab', name: 'Digital Media Lab' },
];

export default function SpaceBookingPage({ spaces = DEFAULT_SPACES }) {
  const [formData, setFormData] = useState({
    space: spaces[0]?.id || '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (formData.endTime <= formData.startTime) {
      setStatus({
        type: 'error',
        message: 'End time must be later than start time.',
      });
      return;
    }

    setSubmitting(true);
    const token = localStorage.getItem('token');

    try {
      const res = await fetch(`${API_BASE}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Could not complete space booking.');
      }

      setStatus({
        type: 'success',
        message: 'Space booking submitted successfully.',
      });
      setFormData((prev) => ({
        ...prev,
        date: '',
        startTime: '',
        endTime: '',
      }));
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.message || 'Failed to submit booking.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">Book a Study Space</h1>
      <p className="mt-1 text-sm text-slate-600">
        Select a space, date, and time window for your reservation.
      </p>

      {status.message && (
        <p
          role="alert"
          className={`mt-4 rounded-lg p-3 text-sm ${
            status.type === 'success'
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {status.message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="booking-space"
            className="block text-sm font-medium text-slate-700"
          >
            Space
          </label>
          <select
            id="booking-space"
            name="space"
            required
            value={formData.space}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {spaces.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="booking-date"
            className="block text-sm font-medium text-slate-700"
          >
            Date
          </label>
          <input
            id="booking-date"
            name="date"
            type="date"
            required
            value={formData.date}
            onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="booking-start-time"
              className="block text-sm font-medium text-slate-700"
            >
              Start Time
            </label>
            <input
              id="booking-start-time"
              name="startTime"
              type="time"
              required
              value={formData.startTime}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="booking-end-time"
              className="block text-sm font-medium text-slate-700"
            >
              End Time
            </label>
            <input
              id="booking-end-time"
              name="endTime"
              type="time"
              required
              value={formData.endTime}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>
    </div>
  );
}