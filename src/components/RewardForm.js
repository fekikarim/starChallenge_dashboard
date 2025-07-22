import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from '../utils/api';

const RewardForm = ({ open, handleClose, handleSubmit, reward }) => {
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    palierId: '',
    dateAttribution: '',
  });
  const [errors, setErrors] = useState({});
  const [tiers, setTiers] = useState([]);

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const response = await api.get('/paliers');
        setTiers(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des paliers :', error);
      }
    };
    fetchTiers();
  }, []);

  useEffect(() => {
    if (reward) {
      setFormData({
        type: reward.type || '',
        description: reward.description || '',
        palierId: reward.palierId || '',
        dateAttribution: reward.dateAttribution ? new Date(reward.dateAttribution).toISOString().split('T')[0] : '',
      });
    } else {
      setFormData({
        type: '',
        description: '',
        palierId: '',
        dateAttribution: '',
      });
    }
    setErrors({});
  }, [reward]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = 'Type requis';
    if (!formData.description) newErrors.description = 'Description requise';
    if (!formData.palierId) newErrors.palierId = 'Palier requis';
    if (!formData.dateAttribution) newErrors.dateAttribution = 'Date d\'attribution requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id: reward && reward.id ? reward.id : `RECOMP_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      type: formData.type,
      description: formData.description,
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      palierId: formData.palierId
    };
    console.log('[RewardForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{reward ? 'Modifier la Récompense' : 'Ajouter une Récompense'}</DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            name="type"
            label="Type"
            type="text"
            fullWidth
            value={formData.type}
            onChange={handleChange}
            error={!!errors.type}
            helperText={errors.type}
            required
          />
          <TextField
            margin="dense"
            name="description"
            label="Description"
            type="text"
            fullWidth
            multiline
            rows={4}
            value={formData.description}
            onChange={handleChange}
            error={!!errors.description}
            helperText={errors.description}
            required
          />
          <FormControl fullWidth margin="dense" error={!!errors.palierId}>
            <InputLabel>Palier</InputLabel>
            <Select
              name="palierId"
              value={formData.palierId}
              onChange={handleChange}
              required
            >
              {tiers.map((tier) => (
                <MenuItem key={tier.id} value={tier.id}>
                  {tier.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.palierId && <span style={{ color: 'red', fontSize: 12 }}>{errors.palierId}</span>}
          </FormControl>
          <TextField
            margin="dense"
            name="dateAttribution"
            label="Date d'attribution"
            type="date"
            fullWidth
            value={formData.dateAttribution}
            onChange={handleChange}
            error={!!errors.dateAttribution}
            helperText={errors.dateAttribution}
            InputLabelProps={{ shrink: true }}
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

export default RewardForm;