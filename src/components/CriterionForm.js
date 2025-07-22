import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from '../utils/api';

const CriterionForm = ({ open, handleClose, handleSubmit, criterion }) => {
  const [formData, setFormData] = useState({
    nom: '',
    poids: '',
    challengeId: '',
  });
  const [errors, setErrors] = useState({});
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const response = await api.get('/challenges');
        setChallenges(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des challenges :', error);
      }
    };
    fetchChallenges();
  }, []);

  useEffect(() => {
    if (criterion) {
      setFormData({
        nom: criterion.nom || '',
        poids: criterion.poids || '',
        challengeId: criterion.challengeId || '',
      });
    } else {
      setFormData({
        nom: '',
        poids: '',
        challengeId: '',
      });
    }
    setErrors({});
  }, [criterion]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.nom) newErrors.nom = 'Nom requis';
    if (!formData.poids || isNaN(formData.poids) || Number(formData.poids) <= 0) newErrors.poids = 'Poids numérique positif requis';
    if (!formData.challengeId) newErrors.challengeId = 'Challenge requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Générer un id unique si création
    let payload = {
      id: criterion && criterion.id ? criterion.id : `CRIT_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom,
      poids: parseFloat(formData.poids),
      challengeId: formData.challengeId
    };
    console.log('[CriterionForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{criterion ? 'Modifier le Critère' : 'Ajouter un Critère'}</DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="nom"
            label="Nom"
            type="text"
            fullWidth
            value={formData.nom}
            onChange={handleChange}
            error={!!errors.nom}
            helperText={errors.nom}
            required
          />
          <TextField
            margin="dense"
            name="poids"
            label="Poids"
            type="number"
            fullWidth
            value={formData.poids}
            onChange={handleChange}
            error={!!errors.poids}
            helperText={errors.poids}
            required
          />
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

export default CriterionForm;