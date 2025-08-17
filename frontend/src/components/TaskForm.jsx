import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../axiosConfig';

const toInputDateTime = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  return local;
};
const toIsoOrUndefined = (val) => {
  if (!val) return undefined;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
};

const TaskForm = ({ items, setItems, editing, setEditing }) => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    type: 'speeding',
    location: '',
    timestamp: '',
    speedObserved: '',
    speedLimit: '',
    cameraName: '',
    vehicleNumber: '',
    status: 'issued',
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (editing) {
      setForm({
        type: editing.type || 'speeding',
        location: editing.location || '',
        timestamp: toInputDateTime(editing.timestamp),
        speedObserved: editing.speedObserved ?? '',
        speedLimit: editing.speedLimit ?? '',
        cameraName: editing.cameraName || '',
        vehicleNumber: editing.vehicleNumber || '',
        status: editing.status || 'issued',
      });
    } else {
      setForm({
        type: 'speeding',
        location: '',
        timestamp: '',
        speedObserved: '',
        speedLimit: '',
        cameraName: '',
        vehicleNumber: '',
        status: 'issued',
      });
    }
  }, [editing]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.type || !form.location.trim()) {
      alert('Type and location are required');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        type: form.type,
        location: form.location.trim(),
        timestamp: toIsoOrUndefined(form.timestamp),
        cameraName: form.cameraName.trim() || undefined,
        vehicleNumber: form.vehicleNumber.trim() || undefined,
        status: form.status || undefined,
      };
      if (form.speedObserved !== '') payload.speedObserved = Number(form.speedObserved);
      if (form.speedLimit !== '') payload.speedLimit = Number(form.speedLimit);

      const headers = { Authorization: `Bearer ${user.token}` };

      if (editing) {
        const { data } = await axiosInstance.put(`/api/tasks/${editing._id}`, payload, { headers });
        setItems(items.map((x) => (x._id === data._id ? data : x)));
      } else {
        const { data } = await axiosInstance.post('/api/tasks', payload, { headers });
        setItems([data, ...items]);
      }
      setEditing(null);
    } catch (err) {
      alert(err?.response?.data?.message || 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const cancel = () => setEditing(null);

  return (
    <form onSubmit={submit} className="bg-white p-6 shadow-md rounded mb-6">
      <h1 className="text-2xl font-bold mb-4">{editing ? 'Edit Challan' : 'Add Challan'}</h1>

      <div className="grid md:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm">Violation Type</span>
          <select
            className="w-full mt-1 p-2 border rounded"
            value={form.type}
            onChange={(e) => setForm((s) => ({ ...s, type: e.target.value }))}
          >
            <option value="speeding">Speeding</option>
            <option value="red_light">Red light</option>
            <option value="signal_jump">Signal jump</option>
            <option value="lane_violation">Lane violation</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm">Status</span>
          <select
            className="w-full mt-1 p-2 border rounded"
            value={form.status}
            onChange={(e) => setForm((s) => ({ ...s, status: e.target.value }))}
          >
            <option value="issued">Issued</option>
            <option value="paid">Paid</option>
            <option value="contested">Contested</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label className="block md:col-span-2">
          <span className="text-sm">Location</span>
          <input
            className="w-full mt-1 p-2 border rounded"
            placeholder="Intersection or camera location"
            value={form.location}
            onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
            required
          />
        </label>

        <label className="block">
          <span className="text-sm">Camera</span>
          <input
            className="w-full mt-1 p-2 border rounded"
            placeholder="Camera name"
            value={form.cameraName}
            onChange={(e) => setForm((s) => ({ ...s, cameraName: e.target.value }))}
          />
        </label>

        <label className="block">
          <span className="text-sm">Vehicle</span>
          <input
            className="w-full mt-1 p-2 border rounded"
            placeholder="Plate number"
            value={form.vehicleNumber}
            onChange={(e) => setForm((s) => ({ ...s, vehicleNumber: e.target.value }))}
          />
        </label>

        <label className="block">
          <span className="text-sm">Observed Speed</span>
          <input
            type="number"
            className="w-full mt-1 p-2 border rounded"
            placeholder="e.g. 72"
            value={form.speedObserved}
            onChange={(e) => setForm((s) => ({ ...s, speedObserved: e.target.value }))}
          />
        </label>

        <label className="block">
          <span className="text-sm">Speed Limit</span>
          <input
            type="number"
            className="w-full mt-1 p-2 border rounded"
            placeholder="e.g. 60"
            value={form.speedLimit}
            onChange={(e) => setForm((s) => ({ ...s, speedLimit: e.target.value }))}
          />
        </label>

        <label className="block md:col-span-2">
          <span className="text-sm">Timestamp</span>
          <input
            type="datetime-local"
            className="w-full mt-1 p-2 border rounded"
            value={form.timestamp}
            onChange={(e) => setForm((s) => ({ ...s, timestamp: e.target.value }))}
          />
        </label>
      </div>

      <div className="flex gap-3 mt-4">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 bg-blue-600 text-white p-2 rounded disabled:opacity-60"
        >
          {busy ? (editing ? 'Updating…' : 'Adding…') : editing ? 'Update Challan' : 'Add Challan'}
        </button>
        {editing && (
          <button type="button" onClick={cancel} className="px-4 py-2 border rounded" disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
