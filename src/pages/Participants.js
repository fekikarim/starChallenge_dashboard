
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import ParticipantForm from '../components/ParticipantForm';

const Participants = () => {
  const [participants, setParticipants] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  const fetchParticipants = async () => {
    try {
      const response = await api.get('/participants');
      setParticipants(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des participants :', error);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  const handleOpen = (participant = null) => {
    setSelectedParticipant(participant);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedParticipant(null);
  };

  const handleSubmit = async (participantData) => {
    try {
      if (selectedParticipant) {
        console.log('[Participants.js] Payload envoyé (update):', participantData);
      await api.put(`/participants/${selectedParticipant.id}`, participantData);
      } else {
        await api.post('/participants', participantData);
      }
      fetchParticipants();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du participant :', error);
    }
  };

  const handleDelete = async (participantId) => {
    try {
      console.log('[Participants.js] Suppression participant id:', participantId);
      await api.delete(`/participants/${participantId}`);
      fetchParticipants();
    } catch (error) {
      console.error('Erreur lors de la suppression du participant :', error);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Participants
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un Participant
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Utilisateur</TableCell>
              <TableCell>Challenge</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {participants.map((participant) => (
              <TableRow key={participant.id}>
                <TableCell>{participant.utilisateurId}</TableCell>
                <TableCell>{participant.challengeId}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(participant)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(participant.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <ParticipantForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} participant={selectedParticipant} />
    </div>
  );
};

export default Participants;
