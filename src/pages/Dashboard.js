import React, { useState, useEffect } from 'react';
import { Typography, Grid, Paper } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../utils/api';

const Dashboard = () => {
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [performances, setPerformances] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersResponse = await api.get('/utilisateurs');
        setUsers(usersResponse.data);

        const challengesResponse = await api.get('/challenges');
        setChallenges(challengesResponse.data);

        const performancesResponse = await api.get('/performances');
        setPerformances(performancesResponse.data);

      } catch (error) {
        console.error('Erreur lors de la récupération des données du tableau de bord :', error);
      }
    };
    fetchData();
  }, []);

  // Exemple de données pour les graphiques (à adapter avec vos données réelles)
  const usersByRoleData = Object.entries(users.reduce((acc, user) => {
    acc[user.role] = (acc[user.role] || 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  const challengesStatusData = [
    { name: 'Actifs', value: challenges.filter(c => new Date(c.endDate) > new Date()).length },
    { name: 'Terminés', value: challenges.filter(c => new Date(c.endDate) <= new Date()).length },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Tableau de Bord
      </Typography>
      <Grid container spacing={3}>
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Utilisateurs par Rôle
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={usersByRoleData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {usersByRoleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid xs={12} md={6}>
          <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h6" gutterBottom>
              Statut des Challenges
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={challengesStatusData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        {/* Vous pouvez ajouter d'autres graphiques ici, par exemple pour les performances */}
      </Grid>
    </div>
  );
};

export default Dashboard;