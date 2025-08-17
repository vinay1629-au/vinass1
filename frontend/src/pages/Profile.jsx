import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../axiosConfig';

const Profile = ({ appTitle = 'RoadWatch Admin' }) => {
  const { user, login } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', university: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { document.title = `My Profile — ${appTitle}`; }, [appTitle]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await axiosInstance.get('/api/auth/profile', {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        setFormData({
          name: data.name || '',
          email: data.email || '',
          university: data.university || '',
          address: data.address || '',
        });
      } catch (err) {
        alert(err?.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await axiosInstance.put('/api/auth/profile', formData, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      // refresh context user (token may be re-signed)
      login({ ...user, name: data.name, email: data.email, token: data.token });
      alert('Profile updated');
    } catch (err) {
      alert(err?.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6">Loading…</div>;

  return (
    <div className="mx-auto max-w-xl bg-white p-6 shadow rounded mt-6">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>
      <form onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Full name"
          className="w-full mb-3 p-2 border rounded"
          value={formData.name}
          onChange={(e) => setFormData((s) => ({ ...s, name: e.target.value }))}
          required
        />
        <input
          type="email"
          placeholder="Email"
          className="w-full mb-3 p-2 border rounded"
          value={formData.email}
          onChange={(e) => setFormData((s) => ({ ...s, email: e.target.value }))}
          required
        />
        <input
          type="text"
          placeholder="University"
          className="w-full mb-3 p-2 border rounded"
          value={formData.university}
          onChange={(e) => setFormData((s) => ({ ...s, university: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Address"
          className="w-full mb-4 p-2 border rounded"
          value={formData.address}
          onChange={(e) => setFormData((s) => ({ ...s, address: e.target.value }))}
        />
        <button disabled={saving} className="w-full bg-blue-600 text-white p-2 rounded disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default Profile;
