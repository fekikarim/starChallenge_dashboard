import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const UserForm = ({ open, handleClose, handleSubmit, user }) => {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    motDePasse: '',
    role: 'participant',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const allowedRoles = ['admin', 'utilisateur', 'agent', 'responsableRegionale'];
    if (user) {
      let safeRole = allowedRoles.includes(user.role) ? user.role : 'utilisateur';
      setFormData({
        nom: user.nom || '',
        email: user.email || '',
        motDePasse: '', // Le mot de passe ne doit pas être pré-rempli
        role: safeRole,
      });
    } else {
      setFormData({
        nom: '',
        email: '',
        motDePasse: '',
        role: 'utilisateur',
      });
    }
    setErrors({});
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.email.match(/^\S+@\S+\.\S+$/)) newErrors.email = "L'email n'est pas valide";
    if (!user && (!formData.motDePasse || formData.motDePasse.length < 8 || !/[A-Z]/.test(formData.motDePasse) || !/[0-9]/.test(formData.motDePasse))) {
      newErrors.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre';
    }
    if (!formData.role) newErrors.role = 'Le rôle est requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    // Préparer les données à envoyer
    const userToSubmit = { ...formData };
    
    // Pour une création, générer un ID
    if (!user) {
      userToSubmit.id = Date.now().toString();
      // Pour une création, le mot de passe est obligatoire
      handleSubmit(userToSubmit);
    } else {
      // Pour une modification, toujours envoyer l'ID de l'utilisateur
      userToSubmit.id = user.id;
      
      // Si un nouveau mot de passe est fourni, l'envoyer tel quel
      if (userToSubmit.motDePasse && userToSubmit.motDePasse.trim() !== '') {
        // S'assurer que le mot de passe est conforme aux règles
        if (userToSubmit.motDePasse.length < 8 || 
            !/[A-Z]/.test(userToSubmit.motDePasse) || 
            !/[0-9]/.test(userToSubmit.motDePasse)) {
          setErrors({
            ...errors,
            motDePasse: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre'
          });
          return;
        }
        // Créer un nouvel objet avec uniquement les champs nécessaires
        const { email, nom, role, motDePasse } = userToSubmit;
        console.log('Envoi des données avec mot de passe:', { email, nom, role, motDePasse: '***' });
        handleSubmit({ email, nom, role, motDePasse, id: userToSubmit.id });
      } else {
        // Si pas de nouveau mot de passe, ne pas l'envoyer
        const { email, nom, role } = userToSubmit;
        console.log('Envoi des données sans mot de passe:', { email, nom, role });
        handleSubmit({ email, nom, role, id: userToSubmit.id });
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{user ? "Modifier l'utilisateur" : 'Ajouter un utilisateur'}</DialogTitle>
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
            name="email"
            label="Adresse e-mail"
            type="email"
            fullWidth
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            required
          />
          <TextField
            margin="dense"
            name="motDePasse"
            label="Mot de passe"
            type="password"
            fullWidth
            value={formData.motDePasse}
            onChange={handleChange}
            error={!!errors.motDePasse}
            helperText={errors.motDePasse}
            required={!user} // Le mot de passe est requis uniquement pour les nouveaux utilisateurs
          />
          <FormControl fullWidth margin="dense" error={!!errors.role}>
            <InputLabel>Rôle</InputLabel>
            <Select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <MenuItem value="admin">Administrateur</MenuItem>
              <MenuItem value="utilisateur">Utilisateur</MenuItem>
              <MenuItem value="agent">Agent</MenuItem>
              <MenuItem value="responsableRegionale">ResponsableRegionale</MenuItem>
            </Select>
            {errors.role && <span style={{ color: 'red', fontSize: 12 }}>{errors.role}</span>}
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

export default UserForm;