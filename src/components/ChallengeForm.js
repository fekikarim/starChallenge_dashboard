import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem, Snackbar, Alert } from '@mui/material';
import api from '../utils/api';

const ChallengeForm = ({ open, handleClose, handleSubmit, challenge }) => {
  const [formData, setFormData] = useState({
    nom: '',
    dateDebut: '',
    dateFin: '',
    createurId: '',
    statut: '',
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/utilisateurs');
        setUsers(response.data);
      } catch (error) {
        setErrorMsg("Erreur lors de la récupération des utilisateurs");
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (challenge) {
      setFormData({
        nom: challenge.nom || '',
        dateDebut: challenge.dateDebut ? new Date(challenge.dateDebut).toISOString().split('T')[0] : '',
        dateFin: challenge.dateFin ? new Date(challenge.dateFin).toISOString().split('T')[0] : '',
        createurId: challenge.createurId || '',
        statut: challenge.statut || '',
      });
    } else {
      setFormData({
        nom: '',
        dateDebut: '',
        dateFin: '',
        createurId: '',
        statut: '',
      });
    }
    setErrors({});
  }, [challenge, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    // Nom : 3-100 caractères, lettres, chiffres, espaces, tirets
    if (!formData.nom || formData.nom.trim().length < 3 || formData.nom.trim().length > 100) {
      newErrors.nom = 'Titre requis (3-100 caractères)';
    }
    // Dates : obligatoires et cohérentes
    if (!formData.dateDebut) newErrors.dateDebut = 'Date de début requise';
    if (!formData.dateFin) newErrors.dateFin = 'Date de fin requise';
    if (formData.dateDebut && formData.dateFin && formData.dateDebut > formData.dateFin) {
      newErrors.dateFin = 'La date de fin doit être après la date de début';
    }
    // Créateur : obligatoire
    if (!formData.createurId) newErrors.createurId = 'Créateur requis';
    // Statut : obligatoire, valeur valide
    const statutOptions = ['en cours', 'terminé', 'en attente'];
    if (!formData.statut || !statutOptions.includes(formData.statut)) {
      newErrors.statut = 'Statut requis (valeur valide)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    // Debug: log payload
    // Si modification, garder l'id d'origine, sinon générer un nouvel id
    const payload = {
      id: challenge && challenge.id ? challenge.id : `CH_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom,

      dateDebut: formData.dateDebut,
      dateFin: formData.dateFin,
      statut: formData.statut,
      createurId: String(formData.createurId)
    };
    console.log('[ChallengeForm] Payload envoyé:', payload);
    try {
      await handleSubmit(payload, {
        onSuccess: () => {
          setSuccess(true);
          setFormData({ nom: '', description: '', dateDebut: '', dateFin: '', createurId: '', statut: '' });
        },
        onError: (msg) => setErrorMsg(msg)
      });
    } catch (err) {
      setErrorMsg("Erreur lors de la sauvegarde du challenge");
    }
  };


  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{challenge ? 'Modifier le défi' : 'Ajouter un défi'}</DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          <FormControl fullWidth margin="dense" error={!!errors.createurId}>
            <InputLabel id="createur-label">Créateur</InputLabel>
            <Select
              labelId="createur-label"
              name="createurId"
              value={formData.createurId}
              onChange={handleChange}
              required
              label="Créateur"
            >
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.createurId && <span style={{ color: 'red', fontSize: 12 }}>{errors.createurId}</span>}
          </FormControl>
          <FormControl fullWidth margin="dense" error={!!errors.statut}>
            <InputLabel id="statut-label">Statut</InputLabel>
            <Select
              labelId="statut-label"
              name="statut"
              value={formData.statut}
              onChange={handleChange}
              required
              label="Statut"
            >
              <MenuItem value="en cours">En cours</MenuItem>
              <MenuItem value="terminé">Terminé</MenuItem>
              <MenuItem value="en attente">En attente</MenuItem>
            </Select>
            {errors.statut && <span style={{ color: 'red', fontSize: 12 }}>{errors.statut}</span>}
          </FormControl>
          <TextField
            autoFocus
            margin="dense"
            name="nom"
            label="Titre"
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
            name="dateDebut"
            label="Date de début"
            type="date"
            fullWidth
            value={formData.dateDebut}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            error={!!errors.dateDebut}
            helperText={errors.dateDebut}
            required
          />
          <TextField
            margin="dense"
            name="dateFin"
            label="Date de fin"
            type="date"
            fullWidth
            value={formData.dateFin}
            onChange={handleChange}
            InputLabelProps={{
              shrink: true,
            }}
            error={!!errors.dateFin}
            helperText={errors.dateFin}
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

export default ChallengeForm;