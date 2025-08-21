import React, { useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider as StyledThemeProvider } from '@emotion/react';
import { ThemeProvider as AppThemeProvider, useTheme } from './context/ThemeContext';
import { ClassementProvider } from './context/ClassementContext';
import { lightTheme, darkTheme } from './theme';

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
import Classement from './pages/Classement';
import MockOffers from './pages/MockOffers';

// Use the centralized theme configuration
const getTheme = (darkMode) => darkMode ? darkTheme : lightTheme;

function App() {
  return (
    <AppThemeProvider>
      <AppContent />
    </AppThemeProvider>
  );
}

function AppContent() {
  const { darkMode } = useTheme();
  const theme = useMemo(() => getTheme(darkMode), [darkMode]);
  
  return (
    <MuiThemeProvider theme={theme}>
      <StyledThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <ClassementProvider>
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
                  <Route path="/classement" element={<Classement />} />
                  <Route path="/etoiles" element={<Stars />} />
                  <Route path="/paliers" element={<Tiers />} />
                  <Route path="/recompenses" element={<Rewards />} />
                  <Route path="/mock/offres" element={<MockOffers />} />
                </Route>
              </Route>
              </Routes>
            </Router>
          </ClassementProvider>
        </AuthProvider>
      </StyledThemeProvider>
    </MuiThemeProvider>
  );
}

export default App;