import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import RewardForm from '../components/RewardForm';

const Rewards = () => {
  const [rewards, setRewards] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedReward, setSelectedReward] = useState(null);

  const fetchRewards = async () => {
    try {
      const response = await api.get('/recompenses');
      setRewards(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des récompenses :', error);
    }
  };

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleOpen = (reward = null) => {
    setSelectedReward(reward);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedReward(null);
  };

  const handleSubmit = async (rewardData) => {
    try {
      if (selectedReward) {
        console.log('[Rewards.js] Payload envoyé (update):', rewardData);
        await api.put(`/recompenses/${selectedReward.id}`, rewardData);
      } else {
        console.log('[Rewards.js] Payload envoyé (create):', rewardData);
        await api.post('/recompenses', rewardData);
      }
      fetchRewards();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la récompense :', error);
    }
  };

  const handleDelete = async (rewardId) => {
    try {
      console.log('[Rewards.js] Suppression récompense id:', rewardId);
      await api.delete(`/recompenses/${rewardId}`);
      fetchRewards();
    } catch (error) {
      console.error('Erreur lors de la suppression de la récompense :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Récompenses
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter une récompense
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Palier</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rewards.map((reward) => (
              <TableRow key={reward.id}>
                <TableCell>{reward.type}</TableCell>
                <TableCell>{reward.description}</TableCell>
                <TableCell>{reward.palierId}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(reward)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(reward.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <RewardForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} reward={selectedReward} />
    </div>
  );
};

export default Rewards;