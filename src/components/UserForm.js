import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  FormHelperText,
  Divider,
  styled,
  useTheme
} from '@mui/material';
import { Close as CloseIcon, Visibility, VisibilityOff } from '@mui/icons-material';

// Custom styled components
const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: 12,
    width: '100%',
    maxWidth: 500,
    margin: theme.spacing(2),
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  margin: 0,
  padding: theme.spacing(3, 3, 2, 3),
  backgroundColor: '#036955',
  color: '#fff',
  '& .MuiTypography-root': {
    fontSize: '1.25rem',
    fontWeight: 600,
  },
}));

const CloseButton = styled(IconButton)(({ theme }) => ({
  position: 'absolute',
  right: theme.spacing(1),
  top: theme.spacing(1),
  color: 'rgba(255, 255, 255, 0.8)',
  '&:hover': {
    color: '#fff',
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(3),
  '& .MuiFormControl-root': {
    marginBottom: theme.spacing(2),
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(0, 3, 3, 3),
  justifyContent: 'flex-start',
  '& > *:not(:last-child)': {
    marginRight: theme.spacing(1),
  },
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  backgroundColor: '#036955',
  color: '#fff',
  textTransform: 'none',
  fontWeight: 500,
  padding: '8px 24px',
  borderRadius: 8,
  '&:hover': {
    backgroundColor: '#025546',
  },
  '&.Mui-disabled': {
    backgroundColor: '#e0e0e0',
  },
}));

const CancelButton = styled(Button)(({ theme }) => ({
  color: '#666',
  textTransform: 'none',
  padding: '8px 16px',
  '&:hover': {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
}));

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

  const [showPassword, setShowPassword] = useState(false);
  const theme = useTheme();

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  return (
    <StyledDialog 
      open={open} 
      onClose={handleClose}
      aria-labelledby="user-form-dialog-title"
    >
      <StyledDialogTitle id="user-form-dialog-title">
        {user ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
        <CloseButton aria-label="fermer" onClick={handleClose}>
          <CloseIcon />
        </CloseButton>
      </StyledDialogTitle>
      
      <form onSubmit={onSubmit}>
        <StyledDialogContent>
          <TextField
            autoFocus
            margin="normal"
            name="nom"
            label="Nom complet"
            type="text"
            fullWidth
            variant="outlined"
            value={formData.nom}
            onChange={handleChange}
            error={!!errors.nom}
            helperText={errors.nom || ' '}
            required
            sx={{ mb: 2 }}
          />
          
          <TextField
            margin="normal"
            name="email"
            label="Adresse e-mail"
            type="email"
            fullWidth
            variant="outlined"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email || ' '}
            required
            sx={{ mb: 2 }}
          />
          
          <TextField
            margin="normal"
            name="motDePasse"
            label={user ? 'Nouveau mot de passe (laisser vide pour ne pas changer)' : 'Mot de passe'}
            type={showPassword ? 'text' : 'password'}
            fullWidth
            variant="outlined"
            value={formData.motDePasse}
            onChange={handleChange}
            error={!!errors.motDePasse}
            helperText={errors.motDePasse || 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre'}
            required={!user}
            sx={{ mb: 2 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={handleClickShowPassword}
                    onMouseDown={handleMouseDownPassword}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          
          <FormControl 
            fullWidth 
            variant="outlined"
            margin="normal"
            error={!!errors.role}
            sx={{ mb: 2 }}
          >
            <InputLabel id="role-label">Rôle *</InputLabel>
            <Select
              labelId="role-label"
              name="role"
              value={formData.role}
              onChange={handleChange}
              label="Rôle"
              required
            >
              <MenuItem value="admin">
                <Box display="flex" alignItems="center">
                  <Box 
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: theme.palette.primary.main,
                      mr: 1.5,
                    }}
                  />
                  <span>Administrateur</span>
                </Box>
              </MenuItem>
              <MenuItem value="utilisateur">
                <Box display="flex" alignItems="center">
                  <Box 
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: theme.palette.success.main,
                      mr: 1.5,
                    }}
                  />
                  <span>Utilisateur</span>
                </Box>
              </MenuItem>
              <MenuItem value="agent">
                <Box display="flex" alignItems="center">
                  <Box 
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: '#acd307',
                      mr: 1.5,
                    }}
                  />
                  <span>Agent</span>
                </Box>
              </MenuItem>
              <MenuItem value="responsableRegionale">
                <Box display="flex" alignItems="center">
                  <Box 
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: theme.palette.warning.main,
                      mr: 1.5,
                    }}
                  />
                  <span>Responsable Régionale</span>
                </Box>
              </MenuItem>
            </Select>
            {errors.role && (
              <FormHelperText>{errors.role}</FormHelperText>
            )}
          </FormControl>
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <CancelButton 
              onClick={handleClose}
              sx={{ mr: 1 }}
            >
              Annuler
            </CancelButton>
            <SubmitButton 
              type="submit"
              variant="contained"
            >
              {user ? 'Mettre à jour' : 'Créer l\'utilisateur'}
            </SubmitButton>
          </Box>
        </StyledDialogContent>
      </form>
    </StyledDialog>
  );
};

export default UserForm;