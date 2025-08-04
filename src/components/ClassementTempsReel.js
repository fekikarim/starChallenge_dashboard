import React, { useState, useEffect, useCallback } from 'react';
import { useClassement } from '../context/ClassementContext';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Box,
  Chip,
  Avatar,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import {
  EmojiEvents as TrophyIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  People as PeopleIcon,
  Star as StarIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';

const StyledTableRow = styled(TableRow)(({ theme, rank }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  ...(rank === 1 && {
    backgroundColor: '#fff3e0',
    '& .MuiTableCell-root': {
      fontWeight: 'bold',
    },
  }),
  ...(rank === 2 && {
    backgroundColor: '#f3e5f5',
  }),
  ...(rank === 3 && {
    backgroundColor: '#e8f5e8',
  }),
}));

const ClassementTempsReel = ({ challengeId, autoRefresh = true, refreshInterval = 30000 }) => {
  const [classement, setClassement] = useState([]);
  const [statistiques, setStatistiques] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  // Utiliser le contexte de classement pour les mises à jour en temps réel
  const { updateTrigger } = useClassement();

  const fetchClassement = useCallback(async () => {
    if (!challengeId) return;
    
    try {
      setError(null);
      const response = await fetch(`http://localhost:3000/api/classement/${challengeId}`);
      
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setClassement(data.classement || []);
      setLastUpdate(new Date(data.timestamp));
    } catch (err) {
      console.error('Erreur lors de la récupération du classement:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [challengeId]);

  const fetchStatistiques = useCallback(async () => {
    if (!challengeId) return;
    
    try {
      const response = await fetch(`http://localhost:3000/api/classement/${challengeId}/stats`);
      
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setStatistiques(data.statistiques);
    } catch (err) {
      console.error('Erreur lors de la récupération des statistiques:', err);
    }
  }, [challengeId]);

  useEffect(() => {
    fetchClassement();
    fetchStatistiques();
  }, [fetchClassement, fetchStatistiques]);

  // Écouter les mises à jour du contexte pour actualiser le classement
  useEffect(() => {
    if (updateTrigger > 0) {
      console.log('[ClassementTempsReel] Mise à jour déclenchée par le contexte');
      fetchClassement();
      fetchStatistiques();
    }
  }, [updateTrigger, fetchClassement, fetchStatistiques]);

  useEffect(() => {
    if (!autoRefresh || !challengeId) return;

    const interval = setInterval(() => {
      fetchClassement();
      fetchStatistiques();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchClassement, fetchStatistiques, challengeId]);

  const handleRefresh = () => {
    setLoading(true);
    fetchClassement();
    fetchStatistiques();
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return <TrophyIcon sx={{ color: '#FFD700', fontSize: 24 }} />;
      case 2:
        return <TrophyIcon sx={{ color: '#C0C0C0', fontSize: 22 }} />;
      case 3:
        return <TrophyIcon sx={{ color: '#CD7F32', fontSize: 20 }} />;
      default:
        return <Typography variant="h6" sx={{ fontWeight: 'bold', minWidth: 24 }}>{rank}</Typography>;
    }
  };

  const getRankChip = (rank) => {
    if (rank <= 3) {
      const colors = { 1: 'warning', 2: 'default', 3: 'success' };
      const labels = { 1: '1er', 2: '2ème', 3: '3ème' };
      return (
        <Chip
          label={labels[rank]}
          color={colors[rank]}
          size="small"
          variant="filled"
        />
      );
    }
    return (
      <Chip
        label={`${rank}ème`}
        variant="outlined"
        size="small"
      />
    );
  };

  if (loading && classement.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Chargement du classement...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Erreur lors du chargement du classement: {error}
      </Alert>
    );
  }

  return (
    <Box>
      {/* Statistiques */}
      {statistiques && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }} >
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <PeopleIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" component="div">
                  {statistiques.totalParticipants}
                </Typography>
                <Typography color="text.secondary">
                  Participants
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }} >
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUpIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" component="div">
                  {statistiques.scoreMax.toFixed(1)}
                </Typography>
                <Typography color="text.secondary">
                  Score Max
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <StarIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" component="div">
                  {statistiques.scoreMoyen.toFixed(1)}
                </Typography>
                <Typography color="text.secondary">
                  Score Moyen
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: 21.5 }}>
                  Dernière MAJ
                </Typography>
                <Typography variant="body1" sx={{ fontSize: 22 }}>
                  {lastUpdate ? lastUpdate.toLocaleTimeString() : 'N/A'}
                </Typography>
                <Tooltip title="Actualiser">
                  <IconButton onClick={handleRefresh} sx={{ fontSize: 40 }}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tableau de classement */}
      <Paper elevation={3}>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" component="h2">
            🏆 Classement en Temps Réel
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {autoRefresh && (
              <Chip
                label="Auto-refresh"
                color="success"
                size="small"
                variant="outlined"
              />
            )}
            <Tooltip title="Actualiser maintenant">
              <IconButton onClick={handleRefresh} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Rang</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Participant</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Score Total</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Statut</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {classement.map((participant) => (
                <StyledTableRow key={participant.participantId} rank={participant.rang}>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {getRankIcon(participant.rang)}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {participant.nom.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                          {participant.nom}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {participant.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {participant.scoreTotal.toFixed(1)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    {getRankChip(participant.rang)}
                  </TableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {classement.length === 0 && !loading && (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="body1" color="text.secondary">
              Aucun participant trouvé pour ce challenge.
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ClassementTempsReel;
