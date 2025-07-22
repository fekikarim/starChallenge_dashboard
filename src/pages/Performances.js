
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import PerformanceForm from '../components/PerformanceForm';

const Performances = () => {
  const [performances, setPerformances] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedPerformance, setSelectedPerformance] = useState(null);

  const fetchPerformances = async () => {
    try {
      const response = await api.get('/performances');
      setPerformances(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des performances :', error);
    }
  };

  useEffect(() => {
    fetchPerformances();
  }, []);

  const handleOpen = (performance = null) => {
    setSelectedPerformance(performance);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedPerformance(null);
  };

  const handleSubmit = async (performanceData) => {
    try {
      if (selectedPerformance) {
        console.log('[Performances.js] Payload envoyé (update):', performanceData);
        await api.put(`/performances/${selectedPerformance.id}`, performanceData);
      } else {
        console.log('[Performances.js] Payload envoyé (create):', performanceData);
        await api.post('/performances', performanceData);
      }
      fetchPerformances();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la performance :', error);
    }
  };

  const handleDelete = async (performanceId) => {
    try {
      console.log('[Performances.js] Suppression performance id:', performanceId);
      await api.delete(`/performances/${performanceId}`);
      fetchPerformances();
    } catch (error) {
      console.error('Erreur lors de la suppression de la performance :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Performances
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter une Performance
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Participant</TableCell>
              <TableCell>Critère</TableCell>
              <TableCell>Score</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {performances.map((performance) => (
              <TableRow key={performance.id}>
                <TableCell>{performance.participantId}</TableCell>
                <TableCell>{(() => { try { return JSON.parse(performance.details)?.critereId || ''; } catch { return ''; } })()}</TableCell>
                <TableCell>{performance.valeur}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(performance)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(performance.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <PerformanceForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} performance={selectedPerformance} />
    </div>
  );
};

export default Performances;
