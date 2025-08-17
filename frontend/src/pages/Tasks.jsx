import { useEffect, useMemo, useState } from 'react';
import axiosInstance from '../axiosConfig';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import { useAuth } from '../context/AuthContext';

const Tasks = ({ appTitle = 'RoadWatch Admin' }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: '', type: '', status: '' });

  useEffect(() => { document.title = `Challans — ${appTitle}`; }, [appTitle]);

  const load = async () => {
    try {
      const params = {};
      if (filters.q) params.q = filters.q;
      if (filters.type) params.type = filters.type;
      if (filters.status) params.status = filters.status;

      const { data } = await axiosInstance.get('/api/tasks', {
        params,
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setItems(data);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to load challans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filters.type, filters.status]);

  const stats = useMemo(() => {
    const total = items.length;
    const paid = items.filter((x) => x.status === 'paid').length;
    const issued = items.filter((x) => x.status === 'issued').length;
    const contested = items.filter((x) => x.status === 'contested').length;
    return { total, paid, issued, contested };
  }, [items]);

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="p-2">
      <div className="bg-white p-4 shadow rounded mb-4">
        <h1 className="text-xl font-bold mb-2">My Driver History</h1>
        <div className="text-sm text-gray-700">
          Total: <b>{stats.total}</b> • Issued: <b>{stats.issued}</b> • Paid: <b>{stats.paid}</b> • Contested: <b>{stats.contested}</b>
        </div>
        <div className="mt-3 flex gap-2 items-center">
          <input
            placeholder="Search challan #, location, vehicle, camera"
            className="flex-1 p-2 border rounded"
            value={filters.q}
            onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value }))}
            onKeyDown={(e) => { if (e.key === 'Enter') load(); }}
          />
          <select
            className="p-2 border rounded"
            value={filters.type}
            onChange={(e) => setFilters((s) => ({ ...s, type: e.target.value }))}
          >
            <option value="">All types</option>
            <option value="speeding">Speeding</option>
            <option value="red_light">Red light</option>
            <option value="signal_jump">Signal jump</option>
            <option value="lane_violation">Lane violation</option>
          </select>
          <select
            className="p-2 border rounded"
            value={filters.status}
            onChange={(e) => setFilters((s) => ({ ...s, status: e.target.value }))}
          >
            <option value="">All statuses</option>
            <option value="issued">Issued</option>
            <option value="paid">Paid</option>
            <option value="contested">Contested</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button className="px-3 py-2 border rounded" onClick={load}>Search</button>
        </div>
      </div>

      <TaskForm
        items={items}
        setItems={setItems}
        editing={editing}
        setEditing={setEditing}
      />

      <TaskList
        items={items}
        setItems={setItems}
        setEditing={setEditing}
      />

      <div className="bg-white p-4 shadow rounded mt-6">
        <h2 className="text-lg font-semibold mb-2">Safer Road Environments</h2>
        <ul className="list-disc ml-6 text-sm text-gray-700">
          <li>Respect speed limits—AI cameras measure approach speeds accurately.</li>
          <li>Stop fully at red lights; signal jumping is auto-captured.</li>
          <li>Stay in lane near intersections; lane violations reduce safety for all users.</li>
          <li>Maintain number plates clearly visible to avoid misreads.</li>
        </ul>
      </div>
    </div>
  );
};

export default Tasks;
