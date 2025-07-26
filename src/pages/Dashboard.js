import React, { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import { AuthContext } from '../auth/authProvider';
import {
  Box,
  Card,
  CardContent,
  Container,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Divider,
  Chip
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import api from '../utils/api';
import styled from '@emotion/styled';

// Custom styled components
const StyledContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
}));

const PageTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  color: theme.palette.primary.main,
  fontWeight: 600,
  position: 'relative',
  '&:after': {
    content: '""',
    position: 'absolute',
    bottom: -8,
    left: 0,
    width: 60,
    height: 4,
    backgroundColor: theme.palette.secondary.main,
    borderRadius: 2,
  },
}));

const StatCard = styled(Card)(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 12,
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 25px 0 rgba(0,0,0,0.1)',
  },
}));

const StatCardContent = styled(CardContent)(({ theme }) => ({
  padding: theme.spacing(3),
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
}));

const ChartContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  height: '100%',
  borderRadius: 12,
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
  backgroundColor: theme.palette.background.paper,
}));

const Dashboard = () => {
  const { user } = React.useContext(AuthContext);
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    users: [],
    challenges: [],
    performances: [],
    rewards: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [usersRes, challengesRes, performancesRes, rewardsRes] = await Promise.all([
          api.get('/utilisateurs'),
          api.get('/challenges'),
          api.get('/performances'),
          api.get('/recompenses')
        ]);

        setStats({
          users: usersRes.data || [],
          challenges: challengesRes.data || [],
          performances: performancesRes.data || [],
          rewards: rewardsRes.data || []
        });
        setError(null);
      } catch (err) {
        console.error('Erreur lors de la récupération des données:', err);
        setError('Impossible de charger les données du tableau de bord. Veuillez réessayer.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Calculate statistics
  const totalUsers = stats.users.length;
  const totalChallenges = stats.challenges.length;
  const totalRewards = stats.rewards.length;
  const totalPerformances = stats.performances.length;

  // Users by role data
  const usersByRoleData = Object.entries(
    stats.users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // Challenges status data - Fixed and improved
  const challengesByStatus = stats.challenges.reduce(
    (acc, challenge) => {
      const now = new Date();
      const startDate = new Date(challenge.startDate);
      const endDate = new Date(challenge.endDate);
      
      if (now < startDate) {
        acc.planifies++;
      } else if (now >= startDate && now <= endDate) {
        acc.enCours++;
      } else {
        acc.termines++;
      }
      return acc;
    },
    { planifies: 0, enCours: 0, termines: 0 }
  );

  const challengesStatusData = [
    { name: 'Planifiés', value: challengesByStatus.planifies },
    { name: 'En cours', value: challengesByStatus.enCours },
    { name: 'Terminés', value: challengesByStatus.termines },
  ];

  // Performance trends (example: last 6 months)
  const getPerformanceTrend = () => {
    const months = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(now.getMonth() - i);
      months.push({
        name: date.toLocaleString('default', { month: 'short' }),
        performances: Math.floor(Math.random() * 50) // Replace with actual data
      });
    }
    return months;
  };

  const performanceTrendData = getPerformanceTrend();

  // Color scheme
  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
  ];

  // Render loading state
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  // Render error state
  if (error) {
    return (
      <Box textAlign="center" p={4}>
        <Typography color="error" variant="h6">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <StyledContainer maxWidth="xl">
      <PageTitle variant="h4">Bienvenue {user ? user.nom.charAt(0).toUpperCase() + user.nom.slice(1) : 'Admin'}</PageTitle>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard>
            <StatCardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography color="textSecondary" variant="subtitle2">
                  UTILISATEURS
                </Typography>
                <Chip label="+12%" size="small" color="success" variant="outlined" />
              </Box>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="h4">{totalUsers}</Typography>
                <Box
                  sx={{
                    backgroundColor: theme.palette.primary.light,
                    color: theme.palette.primary.contrastText,
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <i className="fas fa-users" style={{ fontSize: 20 }} />
                </Box>
              </Box>
              <Box mt={1}>
                <Typography variant="caption" color="textSecondary">
                  <Box component="span" color="success.main" mr={0.5}>
                    +12%
                  </Box>
                  par rapport au mois dernier
                </Typography>
              </Box>
            </StatCardContent>
          </StatCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard>
            <StatCardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography color="textSecondary" variant="subtitle2">
                  CHALLENGES
                </Typography>
                <Chip label={challengesByStatus.enCours} size="small" color="primary" />
              </Box>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="h4">{totalChallenges}</Typography>
                <Box
                  sx={{
                    backgroundColor: theme.palette.secondary.light,
                    color: theme.palette.secondary.contrastText,
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <i className="fas fa-trophy" style={{ fontSize: 20 }} />
                </Box>
              </Box>
              <Box mt={1}>
                <Typography variant="caption" color="textSecondary">
                  {challengesByStatus.enCours} en cours
                </Typography>
              </Box>
            </StatCardContent>
          </StatCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard>
            <StatCardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography color="textSecondary" variant="subtitle2">
                  PERFORMANCES
                </Typography>
                <Chip label="+24%" size="small" color="success" variant="outlined" />
              </Box>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="h4">{totalPerformances}</Typography>
                <Box
                  sx={{
                    backgroundColor: theme.palette.success.light,
                    color: theme.palette.success.contrastText,
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <i className="fas fa-chart-line" style={{ fontSize: 20 }} />
                </Box>
              </Box>
              <Box mt={1}>
                <Typography variant="caption" color="textSecondary">
                  <Box component="span" color="success.main" mr={0.5}>
                    +24%
                  </Box>
                  par rapport au mois dernier
                </Typography>
              </Box>
            </StatCardContent>
          </StatCard>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard>
            <StatCardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography color="textSecondary" variant="subtitle2">
                  RÉCOMPENSES
                </Typography>
                <Chip label="Nouveau" size="small" color="warning" />
              </Box>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Typography variant="h4">{totalRewards}</Typography>
                <Box
                  sx={{
                    backgroundColor: theme.palette.warning.light,
                    color: theme.palette.warning.contrastText,
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <i className="fas fa-award" style={{ fontSize: 20 }} />
                </Box>
              </Box>
              <Box mt={1}>
                <Typography variant="caption" color="textSecondary">
                  {stats.rewards.filter(r => r.statut === 'disponible').length} disponibles
                </Typography>
              </Box>
            </StatCardContent>
          </StatCard>
        </Grid>
      </Grid>

      {/* Charts Row 1 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartContainer>
            <Typography variant="h6" gutterBottom>
              Utilisateurs par Rôle
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ height: 350, mt: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usersByRoleData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill={theme.palette.primary.main}
                    dataKey="value"
                  >
                    {usersByRoleData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value, name, props) => [
                      value, 
                      `${name}: ${((value / totalUsers) * 100).toFixed(1)}%`
                    ]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </ChartContainer>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartContainer>
            <Typography variant="h6" gutterBottom>
              Statut des Challenges
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ height: 350, mt: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={challengesStatusData}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: theme.palette.text.secondary }}
                  />
                  <YAxis 
                    tick={{ fill: theme.palette.text.secondary }}
                    tickFormatter={(value) => Math.floor(value) === value ? value : ''}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 4,
                    }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill={theme.palette.primary.main}
                    radius={[4, 4, 0, 0]}
                    name="Nombre de challenges"
                  >
                    {challengesStatusData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </ChartContainer>
        </Grid>
      </Grid>

      {/* Charts Row 2 */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ChartContainer>
            <Typography variant="h6" gutterBottom>
              Tendance des Performances
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ height: 350, mt: 2 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={performanceTrendData}
                  margin={{
                    top: 10,
                    right: 30,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme.palette.info.main} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={theme.palette.info.main} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fill: theme.palette.text.secondary }}
                  />
                  <YAxis 
                    tick={{ fill: theme.palette.text.secondary }}
                    tickFormatter={(value) => Math.floor(value) === value ? value : ''}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 4,
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="performances" 
                    stroke={theme.palette.info.main}
                    fillOpacity={1} 
                    fill="url(#colorPerformance)"
                    name="Performances"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </ChartContainer>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <ChartContainer>
            <Typography variant="h6" gutterBottom>
              Dernières Activités
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ height: 350, overflowY: 'auto' }}>
              {[1, 2, 3, 4, 5].map((item) => (
                <Box 
                  key={item} 
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    py: 2,
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    '&:last-child': {
                      borderBottom: 'none',
                    },
                  }}
                >
                  <Box
                    sx={{
                      backgroundColor: theme.palette.primary.light,
                      color: theme.palette.primary.contrastText,
                      borderRadius: '50%',
                      width: 40,
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mr: 2,
                      flexShrink: 0,
                    }}
                  >
                    <i className="fas fa-user" style={{ fontSize: 16 }} />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle2">
                      Nouveau participant ajouté
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Il y a {item} heure{item > 1 ? 's' : ''}
                    </Typography>
                  </Box>
                  <Chip 
                    label="Voir" 
                    size="small" 
                    color="primary" 
                    variant="outlined"
                    onClick={() => {}}
                    sx={{ cursor: 'pointer' }}
                  />
                </Box>
              ))}
            </Box>
          </ChartContainer>
        </Grid>
      </Grid>
    </StyledContainer>
  );
};

export default Dashboard;