import React, { useState, useEffect } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem, TextField } from '@mui/material';
import api from '../utils/api';

const WinnerForm = ({ open, handleClose, handleSubmit, winner }) => {
  const [formData, setFormData] = useState({
    utilisateurId: '',
    challengeId: '',
    classement: '',
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [rewards, setRewards] = useState([]);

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
    const fetchRewards = async () => {
      try {
        const response = await api.get('/recompenses');
        setRewards(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des récompenses :', error);
      }
    };
    fetchUsers();
    fetchChallenges();
    fetchRewards();
  }, []);

  useEffect(() => {
    if (winner) {
      setFormData({
        utilisateurId: winner.utilisateurId || '',
        challengeId: winner.challengeId || '',
        classement: winner.classement || '',
      });
    } else {
      setFormData({
        utilisateurId: '',
        challengeId: '',
        classement: '',
      });
    }
    setErrors({});
  }, [winner]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId) newErrors.utilisateurId = 'Utilisateur requis';
    if (!formData.challengeId) newErrors.challengeId = 'Challenge requis';
    if (!formData.classement || isNaN(formData.classement) || Number(formData.classement) <= 0) newErrors.classement = 'Classement numérique positif requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Générer un id unique si création
    let payload = {
      id: winner && winner.id ? winner.id : `GAGN_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      utilisateurId: formData.utilisateurId,
      challengeId: formData.challengeId,
      classement: parseInt(formData.classement, 10)
    };
    console.log('[WinnerForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{winner ? 'Modifier le Gagnant' : 'Ajouter un Gagnant'}</DialogTitle>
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
          <TextField
            margin="dense"
            name="classement"
            label="Classement"
            type="number"
            fullWidth
            value={formData.classement}
            onChange={handleChange}
            error={!!errors.classement}
            helperText={errors.classement}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button type="submit" color="primary">Soumettre</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default WinnerForm;