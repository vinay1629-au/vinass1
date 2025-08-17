import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../axiosConfig';

const Register = ({ appTitle = 'RoadWatch Admin' }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = `Create Account — ${appTitle}`; }, [appTitle]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axiosInstance.post('/api/auth/register', formData);
      alert('Registration successful. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      alert(err?.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md bg-white p-6 shadow rounded mt-6">
      <h1 className="text-2xl font-bold mb-4">Create your account</h1>
      <form onSubmit={handleSubmit}>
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
          type="password"
          placeholder="Password (min 6 chars)"
          className="w-full mb-4 p-2 border rounded"
          value={formData.password}
          onChange={(e) => setFormData((s) => ({ ...s, password: e.target.value }))}
          required
          minLength={6}
        />
        <button disabled={submitting} className="w-full bg-green-600 text-white p-2 rounded disabled:opacity-60">
          {submitting ? 'Creating…' : 'Create Account'}
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account? <Link to="/login" className="text-blue-600">Sign in</Link>
      </p>
    </div>
  );
};

export default Register;
