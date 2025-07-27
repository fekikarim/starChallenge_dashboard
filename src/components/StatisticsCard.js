import React from 'react';
import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';
import { styled } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import EqualizerIcon from '@mui/icons-material/Equalizer';

const StyledCard = styled(Card)(({ theme, color = 'primary' }) => ({
  height: '100%',
  borderRadius: 12,
  background: theme.palette.mode === 'dark' 
    ? 'linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)' 
    : 'linear-gradient(135deg, #f5f7fa 0%, #eef2f7 100%)',
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.05)',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 25px 0 rgba(0,0,0,0.1)',
  },
  borderLeft: `4px solid ${theme.palette[color].main}`,
}));

const StatIconWrapper = styled(Box)(({ theme, color = 'primary' }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 48,
  height: 48,
  borderRadius: '50%',
  backgroundColor: theme.palette[color].light,
  color: theme.palette[color].dark,
  marginBottom: theme.spacing(2),
}));

const StatisticsCard = ({ title, value, icon, color = 'primary', trend, trendValue, loading = false }) => {
  const theme = useTheme();
  
  const renderIcon = () => {
    switch (icon) {
      case 'trending_up':
        return <TrendingUpIcon />;
      case 'trending_down':
        return <TrendingDownIcon />;
      case 'equalizer':
      default:
        return <EqualizerIcon />;
    }
  };

  const renderTrend = () => {
    if (!trend) return null;
    
    const isPositive = trend === 'up';
    const trendColor = isPositive ? 'success' : 'error';
    const TrendIcon = isPositive ? TrendingUpIcon : TrendingDownIcon;
    
    return (
      <Box display="flex" alignItems="center" mt={1} color={`${trendColor}.main`}>
        <TrendIcon fontSize="small" />
        <Typography variant="caption" color="inherit" ml={0.5}>
          {trendValue}% {isPositive ? 'increase' : 'decrease'} from last period
        </Typography>
      </Box>
    );
  };

  return (
    <StyledCard color={color}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            {loading ? (
              <Box height={36} display="flex" alignItems="center">
                <div className="MuiSkeleton-root MuiSkeleton-text" style={{ width: '60%', height: 32 }} />
              </Box>
            ) : (
              <Typography variant="h4" component="div" color="textPrimary">
                {value}
              </Typography>
            )}
            {renderTrend()}
          </Box>
          <StatIconWrapper color={color}>
            {renderIcon()}
          </StatIconWrapper>
        </Box>
      </CardContent>
    </StyledCard>
  );
};

export default StatisticsCard;
