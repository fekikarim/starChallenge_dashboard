import React, { useState, useEffect } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from '../utils/api';

const ParticipantForm = ({ open, handleClose, handleSubmit, participant }) => {
  const [formData, setFormData] = useState({
    utilisateurId: '',
    challengeId: '',
    scoreTotal: ''
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/utilisateurs');
        setUsers(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des utilisateurs :', error);
      }
    };
    const fetchChallenges = async () => {
      try {
        const response = await api.get('/challenges');
        setChallenges(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des challenges :', error);
      }
    };
    fetchUsers();
    fetchChallenges();
  }, []);

  useEffect(() => {
    if (participant) {
      setFormData({
        utilisateurId: participant.utilisateurId || '',
        challengeId: participant.challengeId || '',
        scoreTotal: participant.scoreTotal !== undefined ? participant.scoreTotal : 0
      });
    } else {
      setFormData({
        utilisateurId: '',
        challengeId: '',
        scoreTotal: 0
      });
    }
    setErrors({});
  }, [participant]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId) newErrors.utilisateurId = 'Utilisateur requis';
    if (!formData.challengeId) newErrors.challengeId = 'Challenge requis';
    if (!participant && (formData.scoreTotal !== 0 && formData.scoreTotal !== '0')) formData.scoreTotal = 0;
    if (participant && (formData.scoreTotal === '' || isNaN(formData.scoreTotal))) newErrors.scoreTotal = 'Score total requis (nombre)';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Générer un id unique si création
    let payload = {
      id: participant && participant.id ? participant.id : `PART_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      utilisateurId: formData.utilisateurId,
      challengeId: formData.challengeId,
      scoreTotal: participant ? parseFloat(formData.scoreTotal) : 0
    };
    console.log('[ParticipantForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{participant ? 'Modifier le Participant' : 'Ajouter un Participant'}</DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          <FormControl fullWidth margin="dense" error={!!errors.utilisateurId}>
            <InputLabel>Utilisateur</InputLabel>
            <Select
              name="utilisateurId"
              value={formData.utilisateurId}
              onChange={handleChange}
              required
            >
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.utilisateurId && <span style={{ color: 'red', fontSize: 12 }}>{errors.utilisateurId}</span>}
          </FormControl>
          <FormControl fullWidth margin="dense" error={!!errors.challengeId}>
            <InputLabel>Challenge</InputLabel>
          </FormControl>
          {participant ? (
            <FormControl fullWidth margin="dense" error={!!errors.scoreTotal}>
              <InputLabel shrink>Score Total</InputLabel>
              <input
                type="number"
                name="scoreTotal"
                value={formData.scoreTotal}
                onChange={handleChange}
                style={{ width: '100%', padding: 8, marginTop: 8, marginBottom: 4, borderRadius: 4, border: '1px solid #ccc' }}
                required
              />
              {errors.scoreTotal && <span style={{ color: 'red', fontSize: 12 }}>{errors.scoreTotal}</span>}
            </FormControl>
          ) : (
            <FormControl fullWidth margin="dense">
              <InputLabel shrink>Score Total</InputLabel>
              <input
                type="number"
                name="scoreTotal"
                value={formData.scoreTotal}
                disabled
                style={{ width: '100%', padding: 8, marginTop: 8, marginBottom: 4, borderRadius: 4, border: '1px solid #ccc', background: '#f5f5f5' }}
              />
              <span style={{ color: '#888', fontSize: 12 }}>Score initialisé à 0 à la création</span>
            </FormControl>
          )}
          <FormControl fullWidth margin="dense" error={!!errors.challengeId}>
            <InputLabel>Challenge</InputLabel>
            <Select
              name="challengeId"
              value={formData.challengeId}
              onChange={handleChange}
              required
            >
              {challenges.map((challenge) => (
                <MenuItem key={challenge.id} value={challenge.id}>
                  {challenge.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.challengeId && <span style={{ color: 'red', fontSize: 12 }}>{errors.challengeId}</span>}
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button type="submit" color="primary">Soumettre</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ParticipantForm;