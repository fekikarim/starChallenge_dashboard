
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import CriterionForm from '../components/CriterionForm';

const Criteria = () => {
  const [criteria, setCriteria] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedCriterion, setSelectedCriterion] = useState(null);

  const fetchCriteria = async () => {
    try {
      const response = await api.get('/criteres');
      setCriteria(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des critères :', error);
    }
  };

  useEffect(() => {
    fetchCriteria();
  }, []);

  const handleOpen = (criterion = null) => {
    setSelectedCriterion(criterion);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedCriterion(null);
  };

  const handleSubmit = async (criterionData) => {
    try {
      if (selectedCriterion) {
        await api.put(`/criteres/${selectedCriterion.id}`, criterionData);
      } else {
        await api.post('/criteres', criterionData);
      }
      fetchCriteria();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du critère :', error);
    }
  };

  const handleDelete = async (criterionId) => {
    try {
      await api.delete(`/criteres/${criterionId}`);
      fetchCriteria();
    } catch (error) {
      console.error('Erreur lors de la suppression du critère :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Critères
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un Critère
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Poids</TableCell>
              <TableCell>Challenge</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {criteria.filter(c => c && c.id).map((criterion) => (
              <TableRow key={criterion.id}>
                <TableCell>{criterion.nom}</TableCell>
                <TableCell>{criterion.poids}</TableCell>
                <TableCell>{criterion.challengeId}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(criterion)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(criterion.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <CriterionForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} criterion={selectedCriterion} />
    </div>
  );
};

export default Criteria;
