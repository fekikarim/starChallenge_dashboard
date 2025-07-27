import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Tabs,
  Tab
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
  LineChart,
  Line
} from 'recharts';
import { styled } from '@mui/material/styles';
import StatisticsCard from '../components/StatisticsCard';
import statisticsService from '../services/statisticsService';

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

const ChartContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  height: '100%',
  borderRadius: 12,
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
  backgroundColor: theme.palette.background.paper,
  marginBottom: theme.spacing(3),
}));

// Color palette for charts
const CHART_COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'
];

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    overview: {
      totalUsers: 0,
      totalChallenges: 0,
      totalPerformances: 0,
      totalRewards: 0,
      userGrowth: 0,
      challengeGrowth: 0,
      performanceGrowth: 0,
      rewardGrowth: 0
    },
    challenges: [],
    performances: {
      weeklyTrend: [],
      topPerformers: [],
      scoreDistribution: []
    },
    rewards: {
      byType: [],
      monthlyTrend: []
    }
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Initialize with default/fallback data
        const defaultData = {
          overview: {
            totalUsers: 0,
            totalChallenges: 0,
            totalPerformances: 0,
            totalRewards: 0,
            userGrowth: 0,
            challengeGrowth: 0,
            performanceGrowth: 0,
            rewardGrowth: 0
          },
          challenges: [
            { name: 'Challenge 1', participants: 0, winners: 0 },
            { name: 'Challenge 2', participants: 0, winners: 0 }
          ],
          performances: {
            weeklyTrend: Array(7).fill(0).map((_, i) => ({
              week: `Week ${i + 1}`,
              value: 0
            })),
            topPerformers: [
              { name: 'User 1', score: 0 },
              { name: 'User 2', score: 0 },
              { name: 'User 3', score: 0 }
            ],
            scoreDistribution: [
              { range: '0-20', value: 0 },
              { range: '21-40', value: 0 },
              { range: '41-60', value: 0 },
              { range: '61-80', value: 0 },
              { range: '81-100', value: 0 }
            ]
          },
          rewards: {
            byType: [
              { type: 'Bronze', count: 0 },
              { type: 'Silver', count: 0 },
              { type: 'Gold', count: 0 }
            ],
            monthlyTrend: Array(6).fill(0).map((_, i) => ({
              month: new Date(0, new Date().getMonth() - 5 + i).toLocaleString('default', { month: 'short' }),
              count: 0
            }))
          }
        };

        try {
          // Log the JWT token for debugging
          const token = localStorage.getItem('jwt_token');
          console.log('JWT Token:', token ? 'Present' : 'Missing');
          
          // Try to fetch data from the API
          const [overview, challenges, performances, rewards] = await Promise.all([
            statisticsService.getOverview()
              .then(res => {
                console.log('Overview response:', res);
                return res;
              })
              .catch(err => {
                console.error('Error fetching overview:', err);
                return { data: defaultData.overview };
              }),
              
            statisticsService.getChallengesStats()
              .then(res => {
                console.log('Challenges response:', res);
                return res;
              })
              .catch(err => {
                console.error('Error fetching challenges:', err);
                return { data: defaultData.challenges };
              }),
              
            statisticsService.getPerformancesStats()
              .then(res => {
                console.log('Performances response:', res);
                return res;
              })
              .catch(err => {
                console.error('Error fetching performances:', err);
                return { data: defaultData.performances };
              }),
              
            statisticsService.getRewardsStats()
              .then(res => {
                console.log('Rewards response:', res);
                return res;
              })
              .catch(err => {
                console.error('Error fetching rewards:', err);
                return { data: defaultData.rewards };
              })
          ]);

          // Log the processed data before setting state
          console.log('Processed data:', {
            overview: overview?.data || overview || defaultData.overview,
            challenges: Array.isArray(challenges?.data) ? challenges.data : 
                       (Array.isArray(challenges) ? challenges : defaultData.challenges),
            performances: performances?.data || performances || defaultData.performances,
            rewards: rewards?.data || rewards || defaultData.rewards
          });

          setStats({
            overview: overview?.data || overview || defaultData.overview,
            challenges: Array.isArray(challenges?.data) ? challenges.data : 
                       (Array.isArray(challenges) ? challenges : defaultData.challenges),
            performances: performances?.data || performances || defaultData.performances,
            rewards: rewards?.data || rewards || defaultData.rewards
          });
          
          // Show a warning if we're using fallback data
          const hasError = !overview || !challenges || !performances || !rewards;
          if (hasError) {
            const errorMsg = 'Some data could not be loaded. Displaying sample data instead.';
            console.warn(errorMsg);
            setError(errorMsg);
          } else {
            setError(null);
          }
        } catch (err) {
          console.warn('Using fallback data due to API error:', err);
          setStats(defaultData);
          setError('Could not connect to the statistics service. Displaying sample data instead.');
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
        setError('An unexpected error occurred while loading dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Render error message as a banner if there's an error
  const ErrorBanner = error ? (
    <Box size={{ mb: 3 }} p={2} bgcolor="warning.light" borderRadius={1}>
      <Typography variant="body2" color="warning.contrastText">
        ⚠️ {error}
      </Typography>
    </Box>
  ) : null;

  // Render loading state
  if (loading) {
    return (
      <StyledContainer maxWidth="lg">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress />
        </Box>
      </StyledContainer>
    );
  }

  // Render a custom tooltip for charts
  const renderCustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <Paper elevation={3} sx={{ p: 2, backgroundColor: 'background.paper' }}>
          <Typography variant="subtitle2" color="textPrimary">{label}</Typography>
          {payload.map((entry, index) => (
            <Typography key={`tooltip-${index}`} variant="body2" color={entry.color}>
              {entry.name}: {entry.value}
            </Typography>
          ))}
        </Paper>
      );
    }
    return null;
  };

  return (
    <StyledContainer maxWidth="lg">
      {ErrorBanner}
      <Box mb={4}>
        <PageTitle variant="h4">Tableau de Bord Administrateur</PageTitle>
        <Typography variant="body1" color="textSecondary" paragraph>
          Visualisez et analysez les performances globales de la plateforme, des participants et des challenges.
        </Typography>
      </Box>

      {/* Tabs Navigation */}
      <Paper sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Vue d'ensemble" />
          <Tab label="Challenges" />
          <Tab label="Performances" />
          <Tab label="Récompenses" />
        </Tabs>
        <Box p={2} bgcolor="action.hover">
          <Typography variant="body2" color="textSecondary">
            {tabValue === 0 && "Statistiques globales de la plateforme et indicateurs clés de performance."}
            {tabValue === 1 && "Analyse détaillée des challenges : participation, gagnants et tendances."}
            {tabValue === 2 && "Métriques de performance des participants et distribution des scores."}
            {tabValue === 3 && "Répartition des récompenses par type et évolution mensuelle."}
          </Typography>
        </Box>
      </Paper>

      {tabValue === 0 && (
        <>
          <Box mb={4}>
            <Typography variant="h6" gutterBottom>Indicateurs Clés</Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              Statistiques globales de la plateforme, montrant l'activité et la croissance sur différentes métriques clés.
            </Typography>
          </Box>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 3, sm: 6 }}>
              <StatisticsCard
                title="Utilisateurs"
                subtitle="Total des comptes créés"
                value={stats.overview.totalUsers}
                icon="person"
                color="primary"
                trend={stats.overview.userGrowth >= 0 ? 'up' : 'down'}
                trendValue={Math.abs(stats.overview.userGrowth).toFixed(1)}
                description={
                  <>
                    <Box component="span" display="block">
                      {stats.overview.userGrowth >= 0 ? '↑' : '↓'} {Math.abs(stats.overview.userGrowth).toFixed(1)}% 
                      {stats.overview.userGrowth >= 0 ? 'd\'augmentation' : 'de baisse'} par rapport au mois précédent
                    </Box>
                    <Box component="span" display="block" mt={0.5}>
                      {stats.overview.monthlyData?.users?.current || 0} ce mois-ci vs {stats.overview.monthlyData?.users?.previous || 0} le mois dernier
                    </Box>
                  </>
                }
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3, sm: 6 }}>
              <StatisticsCard
                title="Challenges"
                subtitle="Total des challenges créés"
                value={stats.overview.totalChallenges}
                icon="flag"
                color="secondary"
                trend={stats.overview.challengeGrowth >= 0 ? 'up' : 'down'}
                trendValue={Math.abs(stats.overview.challengeGrowth).toFixed(1)}
                description={
                  <>
                    <Box component="span" display="block">
                      {stats.overview.challengeGrowth >= 0 ? '↑' : '↓'} {Math.abs(stats.overview.challengeGrowth).toFixed(1)}% 
                      {stats.overview.challengeGrowth >= 0 ? 'd\'augmentation' : 'de baisse'} par rapport au mois précédent
                    </Box>
                    <Box component="span" display="block" mt={0.5}>
                      {stats.overview.monthlyData?.challenges?.current || 0} ce mois-ci vs {stats.overview.monthlyData?.challenges?.previous || 0} le mois dernier
                    </Box>
                  </>
                }
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3, sm: 6 }}>
              <StatisticsCard
                title="Performances"
                subtitle="Total des performances soumises"
                value={stats.overview.totalPerformances}
                icon="trending_up"
                color="success"
                trend={stats.overview.performanceGrowth >= 0 ? 'up' : 'down'}
                trendValue={Math.abs(stats.overview.performanceGrowth).toFixed(1)}
                description={
                  <>
                    <Box component="span" display="block">
                      {stats.overview.performanceGrowth >= 0 ? '↑' : '↓'} {Math.abs(stats.overview.performanceGrowth).toFixed(1)}% 
                      {stats.overview.performanceGrowth >= 0 ? 'd\'augmentation' : 'de baisse'} par rapport au mois précédent
                    </Box>
                    <Box component="span" display="block" mt={0.5}>
                      {stats.overview.monthlyData?.performances?.current || 0} ce mois-ci vs {stats.overview.monthlyData?.performances?.previous || 0} le mois dernier
                    </Box>
                  </>
                }
              />
            </Grid>
            <Grid size={{ xs: 12, md: 3, sm: 6 }}>
              <StatisticsCard
                title="Récompenses"
                subtitle="Total des récompenses attribuées"
                value={stats.overview.totalRewards}
                icon="gift"
                color="warning"
                trend={stats.overview.rewardGrowth >= 0 ? 'up' : 'down'}
                trendValue={Math.abs(stats.overview.rewardGrowth).toFixed(1)}
                description={
                  <>
                    <Box component="span" display="block">
                      {stats.overview.rewardGrowth >= 0 ? '↑' : '↓'} {Math.abs(stats.overview.rewardGrowth).toFixed(1)}% 
                      {stats.overview.rewardGrowth >= 0 ? 'd\'augmentation' : 'de baisse'} par rapport au mois précédent
                    </Box>
                    <Box component="span" display="block" mt={0.5}>
                      {stats.overview.monthlyData?.rewards?.current || 0} ce mois-ci vs {stats.overview.monthlyData?.rewards?.previous || 0} le mois dernier
                    </Box>
                  </>
                }
              />
            </Grid>
          </Grid>
        </>
      )}

      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <ChartContainer>
              <Box mb={3}>
                <Typography variant="h6" gutterBottom>Participation aux Challenges</Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Suivez la participation et le succès de chaque challenge. Comparez le nombre de participants et de gagnants pour identifier les défis les plus populaires et engageants.
                </Typography>
              </Box>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  layout="vertical"
                  data={stats.challenges}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend />
                  <Bar dataKey="participants" name="Participants" fill="#8884d8" />
                  <Bar dataKey="winners" name="Gagnants" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Grid>
        </Grid>
      )}

      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom>Analyse des Performances</Typography>
            <Typography variant="body2" color="textSecondary" paragraph mb={3}>
              Analyse des performances des participants, y compris les tendances d'activité, les meilleurs performeurs et la distribution des scores.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <ChartContainer>
              <Box mb={3}>
                <Typography variant="h6" gutterBottom>Activité Hebdomadaire</Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Nombre d'évaluations de performances soumises chaque jour de la semaine. Aide à identifier les périodes d'activité les plus intenses.
                </Typography>
              </Box>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={stats.performances.weeklyTrend}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend />
                  <Line type="monotone" dataKey="value" name="Activité" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <ChartContainer>
              <Box mb={3}>
                <Typography variant="h6" gutterBottom>Meilleurs Performeurs</Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Liste des meilleurs performeurs, classés par leur score total.
                </Typography>
              </Box>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  layout="vertical"
                  data={stats.performances.topPerformers}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend />
                  <Bar dataKey="score" name="Score" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Grid>
        </Grid>
      )}

      {tabValue === 3 && (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom>Répartition des Récompenses</Typography>
            <Typography variant="body2" color="textSecondary" paragraph mb={3}>
              Répartition des récompenses par type et évolution mensuelle.
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ChartContainer>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>Répartition par Type</Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Répartition des récompenses par type, y compris les récompenses en cours et terminées.
                </Typography>
              </Box>
              <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                  <Pie
                    data={stats.rewards.byType}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="type"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.rewards.byType.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, name]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <ChartContainer>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>Évolution Mensuelle</Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                  Nombre de récompenses attribuées par mois au cours des 6 derniers mois.
                </Typography>
              </Box>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart
                  data={stats.rewards.monthlyTrend}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip content={renderCustomTooltip} />
                  <Legend />
                  <Line type="monotone" dataKey="count" name="Récompenses" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Grid>
        </Grid>
      )}
    </StyledContainer>
  );
};

export default Dashboard;
