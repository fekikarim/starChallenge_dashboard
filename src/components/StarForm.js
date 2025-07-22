import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from '../utils/api';

const StarForm = ({ open, handleClose, handleSubmit, etoiles }) => {
  const [formData, setFormData] = useState({
    utilisateurId: '',
    raison: '',
    total: '',
    dateAttribution: '',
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
    if (etoiles) {
      setFormData({
        utilisateurId: etoiles.utilisateurId || '',
        raison: etoiles.raison || '',
        total: etoiles.total || '',
        dateAttribution: etoiles.dateAttribution ? new Date(etoiles.dateAttribution).toISOString().split('T')[0] : '',
      });
    } else {
      setFormData({
        utilisateurId: '',
        raison: '',
        total: '',
        dateAttribution: '',
      });
    }
    setErrors({});
  }, [etoiles]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId) newErrors.utilisateurId = 'Utilisateur requis';
    if (!formData.raison) newErrors.raison = 'Raison requise';
    if (!formData.total || isNaN(formData.total) || Number(formData.total) <= 0) newErrors.total = 'Total numérique positif requis';
    if (!formData.dateAttribution) newErrors.dateAttribution = 'Date requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id: etoiles && etoiles.id ? etoiles.id : `ETOILE_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      total: parseInt(formData.total, 10),
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      raison: formData.raison,
      utilisateurId: formData.utilisateurId
    };
    console.log('[StarForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{etoiles ? "Modifier l'Étoile" : 'Ajouter une Étoile'}</DialogTitle>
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
          
          <TextField
            margin="dense"
            name="raison"
            label="Raison"
            type="text"
            fullWidth
            value={formData.raison}
            onChange={handleChange}
            error={!!errors.raison}
            helperText={errors.raison}
            required
          />
          <TextField
            margin="dense"
            name="total"
            label="Total"
            type="number"
            fullWidth
            value={formData.total}
            onChange={handleChange}
            error={!!errors.total}
            helperText={errors.total}
            required
          />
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

export default StarForm;