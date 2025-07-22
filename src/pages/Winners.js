
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import WinnerForm from '../components/WinnerForm';

const Winners = () => {
  const [winners, setWinners] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(null);

  const fetchWinners = async () => {
    try {
      const response = await api.get('/gagnants');
      setWinners(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des gagnants :', error);
    }
  };

  useEffect(() => {
    fetchWinners();
  }, []);

  const handleOpen = (winner = null) => {
    setSelectedWinner(winner);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedWinner(null);
  };

  const handleSubmit = async (winnerData) => {
    try {
      if (selectedWinner) {
        console.log('[Winners.js] Payload envoyé (update):', winnerData);
        await api.put(`/gagnants/${selectedWinner.id}`, winnerData);
      } else {
        console.log('[Winners.js] Payload envoyé (create):', winnerData);
        await api.post('/gagnants', winnerData);
      }
      fetchWinners();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du gagnant :', error);
    }
  };

  const handleDelete = async (winnerId) => {
    try {
      console.log('[Winners.js] Suppression gagnant id:', winnerId);
      await api.delete(`/gagnants/${winnerId}`);
      fetchWinners();
    } catch (error) {
      console.error('Erreur lors de la suppression du gagnant :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Gagnants
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un Gagnant
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Utilisateur</TableCell>
              <TableCell>Challenge</TableCell>
              <TableCell>Classement</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {winners.map((winner) => (
              <TableRow key={winner.id}>
                <TableCell>{winner.utilisateurId}</TableCell>
                <TableCell>{winner.challengeId}</TableCell>
                <TableCell>{winner.classement}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(winner)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(winner.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <WinnerForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} winner={selectedWinner} />
    </div>
  );
};

export default Winners;
