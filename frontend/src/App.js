import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Tasks from './pages/Tasks';
import { useAuth } from './context/AuthContext';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user?.token ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <Router>
      <Navbar brand="RoadWatch Admin" />
      <div className="container mx-auto p-4 max-w-4xl">
        <Routes>
          <Route path="/" element={<Navigate to="/tasks" replace />} />
          <Route path="/login" element={<Login appTitle="RoadWatch Admin" />} />
          <Route path="/register" element={<Register appTitle="RoadWatch Admin" />} />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile appTitle="RoadWatch Admin" />
              </PrivateRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <PrivateRoute>
                <Tasks appTitle="RoadWatch Admin" />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<div className="p-8 text-center">Page not found</div>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
