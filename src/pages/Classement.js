import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Switch,
  FormControlLabel,
  Alert,
  Breadcrumbs,
  Link
} from '@mui/material';
import { Home as HomeIcon, EmojiEvents as TrophyIcon } from '@mui/icons-material';
import ClassementTempsReel from '../components/ClassementTempsReel';

const Classement = () => {
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    try {
      setError(null);
      const response = await fetch('http://localhost:3000/api/challenges');
      
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setChallenges(data);
      
      // Sélectionner automatiquement le premier challenge s'il y en a
      if (data.length > 0 && !selectedChallenge) {
        setSelectedChallenge(data[0].id);
      }
    } catch (err) {
      console.error('Erreur lors de la récupération des challenges:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChallengeChange = (event) => {
    setSelectedChallenge(event.target.value);
  };

  const handleAutoRefreshChange = (event) => {
    setAutoRefresh(event.target.checked);
  };

  const selectedChallengeData = challenges.find(c => c.id === selectedChallenge);

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center' }}
          color="inherit"
          href="/"
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Accueil
        </Link>
        <Typography
          sx={{ display: 'flex', alignItems: 'center' }}
          color="text.primary"
        >
          <TrophyIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Classement
        </Typography>
      </Breadcrumbs>

      {/* En-tête */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          🏆 Classement en Temps Réel
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Suivez les performances des participants en temps réel
        </Typography>
      </Box>

      {/* Erreur */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Erreur lors du chargement des données: {error}
        </Alert>
      )}

      {/* Contrôles */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 3, alignItems: 'center', flexWrap: 'wrap' }}>
          <FormControl sx={{ minWidth: 300 }}>
            <InputLabel id="challenge-select-label">Sélectionner un Challenge</InputLabel>
            <Select
              labelId="challenge-select-label"
              id="challenge-select"
              value={selectedChallenge}
              label="Sélectionner un Challenge"
              onChange={handleChallengeChange}
              disabled={loading}
            >
              {challenges.map((challenge) => (
                <MenuItem key={challenge.id} value={challenge.id}>
                  <Box>
                    <Typography variant="body1">{challenge.nom}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(challenge.dateDebut).toLocaleDateString()} - {new Date(challenge.dateFin).toLocaleDateString()}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Switch
                checked={autoRefresh}
                onChange={handleAutoRefreshChange}
                color="primary"
              />
            }
            label="Actualisation automatique"
          />

          {selectedChallengeData && (
            <Box sx={{ ml: 'auto' }}>
              <Typography variant="body2" color="text.secondary">
                Challenge sélectionné:
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                {selectedChallengeData.nom}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Statut: {selectedChallengeData.statut}
              </Typography>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Classement */}
      {selectedChallenge ? (
        <ClassementTempsReel
          challengeId={selectedChallenge}
          autoRefresh={autoRefresh}
          refreshInterval={30000} // 30 secondes
        />
      ) : (
        <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
          <TrophyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Sélectionnez un challenge pour voir le classement
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Choisissez un challenge dans la liste déroulante ci-dessus
          </Typography>
        </Paper>
      )}
    </Container>
  );
};

export default Classement;
