import { useAuth } from '../context/AuthContext';
import axiosInstance from '../axiosConfig';

const fmtDate = (d) => {
  if (!d) return '—';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleString();
};

const badge = (status) => {
  const base = 'text-xs px-2 py-1 rounded';
  switch (status) {
    case 'paid': return base + ' bg-green-100 text-green-700';
    case 'contested': return base + ' bg-yellow-100 text-yellow-800';
    case 'cancelled': return base + ' bg-gray-100 text-gray-700';
    default: return base + ' bg-blue-100 text-blue-700';
  }
};

const TaskList = ({ items, setItems, setEditing }) => {
  const { user } = useAuth();

  const updateStatus = async (id, status) => {
    try {
      const { data } = await axiosInstance.put(
        `/api/tasks/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );
      setItems(items.map((x) => (x._id === data._id ? data : x)));
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this challan?')) return;
    try {
      await axiosInstance.delete(`/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setItems(items.filter((x) => x._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to delete');
    }
  };

  if (!items.length) return <div className="p-4 bg-white shadow rounded">No challans yet.</div>;

  return (
    <div className="space-y-3">
      {items.map((c) => (
        <div key={c._id} className="bg-white p-4 shadow rounded">
          <div className="flex flex-wrap justify-between items-start gap-3">
            <div>
              <div className="font-semibold">
                {c.eChallanNumber}{' '}
                <span className={badge(c.status)}>{c.status || 'issued'}</span>
              </div>
              <div className="text-sm text-gray-600">
                {c.type} • {c.location} • {fmtDate(c.timestamp)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Vehicle: {c.vehicleNumber || '—'} • Camera: {c.cameraName || '—'}
              </div>
              {(c.speedObserved || c.speedLimit) && (
                <div className="text-xs text-gray-500">
                  Speed: {c.speedObserved ?? '—'} / Limit: {c.speedLimit ?? '—'}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(c)}
                className="bg-blue-600 text-white px-3 py-1 rounded"
              >
                Edit
              </button>
              <button
                onClick={() => updateStatus(c._id, 'paid')}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Mark Paid
              </button>
              <button
                onClick={() => updateStatus(c._id, 'contested')}
                className="bg-yellow-600 text-white px-3 py-1 rounded"
              >
                Contest
              </button>
              <button
                onClick={() => handleDelete(c._id)}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TaskList;
