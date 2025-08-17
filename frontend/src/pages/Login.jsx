import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../axiosConfig';

const Login = ({ appTitle = 'RoadWatch Admin' }) => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { document.title = `Sign In — ${appTitle}`; }, [appTitle]);
  useEffect(() => { if (user?.token) navigate('/tasks', { replace: true }); }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await axiosInstance.post('/api/auth/login', formData);
      login(data);
      navigate('/tasks', { replace: true });
    } catch (err) {
      alert(err?.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md bg-white p-6 shadow rounded mt-6">
      <h1 className="text-2xl font-bold mb-4">Welcome back</h1>
      <form onSubmit={handleSubmit}>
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
          placeholder="Password"
          className="w-full mb-4 p-2 border rounded"
          value={formData.password}
          onChange={(e) => setFormData((s) => ({ ...s, password: e.target.value }))}
          required
        />
        <button disabled={submitting} className="w-full bg-blue-600 text-white p-2 rounded disabled:opacity-60">
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
      <p className="mt-4 text-sm">
        New here? <Link to="/register" className="text-blue-600">Create an account</Link>
      </p>
    </div>
  );
};

export default Login;
