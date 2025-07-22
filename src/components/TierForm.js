import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material';

const TierForm = ({ open, handleClose, handleSubmit, tier }) => {
  const [formData, setFormData] = useState({
    nom: '',
    etoilesMin: '',
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (tier) {
      setFormData({
        nom: tier.nom || '',
        etoilesMin: tier.etoilesMin || '',
        description: tier.description || '',
      });
    } else {
      setFormData({
        nom: '',
        etoilesMin: '',
        description: '',
      });
    }
    setErrors({});
  }, [tier]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.nom) newErrors.nom = 'Nom requis';
    if (!formData.etoilesMin || isNaN(formData.etoilesMin) || Number(formData.etoilesMin) <= 0) newErrors.etoilesMin = 'Nombre d\'étoiles numérique positif requis';
    if (!formData.description) newErrors.description = 'Description requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id: tier && tier.id ? tier.id : `PALIER_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom,
      etoilesMin: parseInt(formData.etoilesMin, 10),
      description: formData.description
    };
    console.log('[TierForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{tier ? 'Modifier le Palier' : 'Ajouter un Palier'}</DialogTitle>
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
            name="etoilesMin"
            label="Étoiles minimales"
            type="number"
            fullWidth
            value={formData.etoilesMin}
            onChange={handleChange}
            error={!!errors.etoilesMin}
            helperText={errors.etoilesMin}
            required
          />
          <TextField
            margin="dense"
            name="description"
            label="Description"
            type="text"
            fullWidth
            value={formData.description}
            onChange={handleChange}
            error={!!errors.description}
            helperText={errors.description}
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

export default TierForm;