
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import StarForm from '../components/StarForm';

const Stars = () => {
  const [stars, setStars] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedStar, setSelectedStar] = useState(null);

  const fetchStars = async () => {
    try {
      const response = await api.get('/etoiles');
      setStars(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des étoiles :', error);
    }
  };

  useEffect(() => {
    fetchStars();
  }, []);

  const handleOpen = (star = null) => {
    setSelectedStar(star);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedStar(null);
  };

  const handleSubmit = async (starData) => {
    try {
      if (selectedStar) {
        console.log('[Stars.js] Payload envoyé (update):', starData);
        await api.put(`/etoiles/${selectedStar.id}`, starData);
      } else {
        console.log('[Stars.js] Payload envoyé (create):', starData);
        await api.post('/etoiles', starData);
      }
      fetchStars();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de l'étoile :", error);
    }
  };

  const handleDelete = async (starId) => {
    try {
      console.log('[Stars.js] Suppression étoile id:', starId);
      await api.delete(`/etoiles/${starId}`);
      fetchStars();
    } catch (error) {
      console.error("Erreur lors de la suppression de l'étoile :", error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Étoiles
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter une Étoile
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Utilisateur</TableCell>
              <TableCell>Challenge</TableCell>
              <TableCell>Compte</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stars.map((star) => (
              <TableRow key={star.id}>
                <TableCell>{star.utilisateurId}</TableCell>
                <TableCell>{star.raison}</TableCell>
                <TableCell>{star.total}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(star)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(star.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <StarForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} star={selectedStar} />
    </div>
  );
};

export default Stars;
