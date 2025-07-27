import React, { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import { AuthContext } from '../auth/authProvider';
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
  AreaChart,
  Area,
  LineChart,
  Line,
  RadialBarChart,
  RadialBar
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
  const { user } = React.useContext(AuthContext);
  const theme = useTheme();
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
        
        // Fetch all statistics in parallel
        const [overview, challenges, performances, rewards] = await Promise.all([
          statisticsService.getOverview(),
          statisticsService.getChallengesStats(),
          statisticsService.getPerformancesStats(),
          statisticsService.getRewardsStats()
        ]);

        setStats({
          overview: overview.data || {},
          challenges: challenges.data || [],
          performances: performances.data || {},
          rewards: rewards.data || {}
        });
        
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Unable to load dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Render error state
  if (error) {
    return (
      <StyledContainer maxWidth="lg">
        <Box p={3} textAlign="center">
          <Typography color="error" variant="h6">
            {error}
          </Typography>
        </Box>
      </StyledContainer>
    );
  }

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
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <PageTitle variant="h4">
          Dashboard Overview
        </PageTitle>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Overview" />
          <Tab label="Challenges" />
          <Tab label="Performances" />
          <Tab label="Rewards" />
        </Tabs>
      </Box>

      {tabValue === 0 && (
        <>
          {/* Overview Stats */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={3}>
              <StatisticsCard
                title="Total Users"
                value={stats.overview.totalUsers || 0}
                icon="equalizer"
                color="primary"
                trend="up"
                trendValue={stats.overview.userGrowth || 0}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatisticsCard
                title="Total Challenges"
                value={stats.overview.totalChallenges || 0}
                icon="equalizer"
                color="secondary"
                trend="up"
                trendValue={stats.overview.challengeGrowth || 0}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatisticsCard
                title="Total Performances"
                value={stats.overview.totalPerformances || 0}
                icon="trending_up"
                color="success"
                trend="up"
                trendValue={stats.overview.performanceGrowth || 0}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatisticsCard
                title="Total Rewards"
                value={stats.overview.totalRewards || 0}
                icon="trending_up"
                color="warning"
                trend="up"
                trendValue={stats.overview.rewardGrowth || 0}
                loading={loading}
              />
            </Grid>
          </Grid>

          {/* Charts Row 1 */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <ChartContainer>
                <Typography variant="h6" gutterBottom>Performance Overview</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={stats.performances.weeklyTrend || []}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="week" />
                      <YAxis />
                      <CartesianGrid strokeDasharray="3 3" />
                      <Tooltip content={renderCustomTooltip} />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        name="Performance" 
                        stroke={theme.palette.primary.main}
                        fillOpacity={1} 
                        fill="url(#colorPerformance)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </ChartContainer>
            </Grid>
            <Grid item xs={12} md={4}>
              <ChartContainer>
                <Typography variant="h6" gutterBottom>Rewards Distribution</Typography>
                <Box height={300}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.rewards.byType || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                        nameKey="type"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {(stats.rewards.byType || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value, name) => [value, name]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              </ChartContainer>
            </Grid>
          </Grid>
        </>
      )}

      {tabValue === 1 && (
        <ChartContainer>
          <Typography variant="h6" gutterBottom>Challenges Statistics</Typography>
          <Box height={400}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.challenges}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip content={renderCustomTooltip} />
                <Legend />
                <Bar dataKey="participants" name="Participants" fill={CHART_COLORS[0]} />
                <Bar dataKey="winners" name="Winners" fill={CHART_COLORS[1]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </ChartContainer>
      )}

      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ChartContainer>
              <Typography variant="h6" gutterBottom>Top Performers</Typography>
              <Box height={400}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={stats.performances.topPerformers || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={150} />
                    <Tooltip content={renderCustomTooltip} />
                    <Legend />
                    <Bar dataKey="score" name="Performance Score" fill={CHART_COLORS[2]} />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </ChartContainer>
          </Grid>
          <Grid item xs={12} md={6}>
            <ChartContainer>
              <Typography variant="h6" gutterBottom>Performance Distribution</Typography>
              <Box height={400}>
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart 
                    innerRadius="20%" 
                    outerRadius="80%" 
                    data={stats.performances.scoreDistribution || []}
                    startAngle={180}
                    endAngle={0}
                  >
                    <RadialBar 
                      label={{ position: 'insideStart', fill: theme.palette.text.primary }} 
                      background 
                      dataKey="value" 
                      nameKey="range"
                      fill={CHART_COLORS[3]}
                    />
                    <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
                    <Tooltip formatter={(value, name) => [value, name]} />
                  </RadialBarChart>
                </ResponsiveContainer>
              </Box>
            </ChartContainer>
          </Grid>
        </Grid>
      )}

      {tabValue === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <ChartContainer>
              <Typography variant="h6" gutterBottom>Monthly Rewards</Typography>
              <Box height={400}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={stats.rewards.monthlyTrend || []}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip content={renderCustomTooltip} />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      name="Rewards Given" 
                      stroke={CHART_COLORS[4]} 
                      activeDot={{ r: 8 }} 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </ChartContainer>
          </Grid>
        </Grid>
      )}
    </StyledContainer>
  );
};

export default Dashboard;
