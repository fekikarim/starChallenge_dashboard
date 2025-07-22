import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AuthProvider from './auth/authProvider';
import PrivateRoute from './auth/PrivateRoute';
import Login from './pages/Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Challenges from './pages/Challenges';
import Criteria from './pages/Criteria';
import Participants from './pages/Participants';
import Winners from './pages/Winners';
import Performances from './pages/Performances';
import Stars from './pages/Stars';
import Tiers from './pages/Tiers';
import Rewards from './pages/Rewards';
// Import other pages here

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/utilisateurs" element={<Users />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/criteres" element={<Criteria />} />
              <Route path="/participants" element={<Participants />} />
              <Route path="/gagnants" element={<Winners />} />
              <Route path="/performances" element={<Performances />} />
              <Route path="/etoiles" element={<Stars />} />
              <Route path="/paliers" element={<Tiers />} />
              <Route path="/recompenses" element={<Rewards />} />
              {/* Add other routes here */}
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;