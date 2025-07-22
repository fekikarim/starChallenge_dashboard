
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography, Snackbar, Alert } from '@mui/material';
import ChallengeForm from '../components/ChallengeForm';

const Challenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(null);

  const fetchChallenges = async () => {
    try {
      const response = await api.get('/challenges');
      setChallenges(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des challenges :', error);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  const handleOpen = (challenge = null) => {
    setSelectedChallenge(challenge);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedChallenge(null);
  };

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const handleSubmit = async (challengeData, { onSuccess, onError } = {}) => {
    try {
      if (selectedChallenge) {
        await api.put(`/challenges/${selectedChallenge.id}`, challengeData);
        setSnackbar({ open: true, message: 'Challenge modifié avec succès', severity: 'success' });
      } else {
        await api.post('/challenges', challengeData);
        setSnackbar({ open: true, message: 'Challenge ajouté avec succès', severity: 'success' });
      }
      fetchChallenges();
      handleClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      const msg = error.response?.data?.message || 'Erreur lors de la sauvegarde du challenge';
      setSnackbar({ open: true, message: msg, severity: 'error' });
      if (onError) onError(msg);
      console.error('Erreur lors de la sauvegarde du challenge :', error);
    }
  };


  const handleDelete = async (challengeId) => {
    try {
      await api.delete(`/challenges/${challengeId}`);
      fetchChallenges();
    } catch (error) {
      console.error('Erreur lors de la suppression du challenge :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Challenges
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un Challenge
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Titre</TableCell>
              
              <TableCell>Date de Début</TableCell>
              <TableCell>Date de Fin</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {challenges.filter(c => c && c.id).map((challenge) => (
              <TableRow key={challenge.id}>
                <TableCell>{challenge.nom}</TableCell>
                
                <TableCell>{new Date(challenge.dateDebut).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(challenge.dateFin).toLocaleDateString()}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(challenge)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(challenge.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <ChallengeForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} challenge={selectedChallenge} />
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Challenges;
