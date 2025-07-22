
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import TierForm from '../components/TierForm';

const Tiers = () => {
  const [tiers, setTiers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);

  const fetchTiers = async () => {
    try {
      const response = await api.get('/paliers');
      setTiers(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des paliers :', error);
    }
  };

  useEffect(() => {
    fetchTiers();
  }, []);

  const handleOpen = (tier = null) => {
    setSelectedTier(tier);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedTier(null);
  };

  const handleSubmit = async (tierData) => {
    try {
      if (selectedTier) {
        console.log('[Tiers.js] Payload envoyé (update):', tierData);
        await api.put(`/paliers/${selectedTier.id}`, tierData);
      } else {
        console.log('[Tiers.js] Payload envoyé (create):', tierData);
        await api.post('/paliers', tierData);
      }
      fetchTiers();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du palier :', error);
    }
  };

  const handleDelete = async (tierId) => {
    try {
      console.log('[Tiers.js] Suppression palier id:', tierId);
      await api.delete(`/paliers/${tierId}`);
      fetchTiers();
    } catch (error) {
      console.error('Erreur lors de la suppression du palier :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Paliers
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un Palier
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Étoiles Requises</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {tiers.map((tier) => (
              <TableRow key={tier.id}>
                <TableCell>{tier.nom}</TableCell>
                <TableCell>{tier.etoilesMin}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(tier)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(tier.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TierForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} tier={selectedTier} />
    </div>
  );
};

export default Tiers;
