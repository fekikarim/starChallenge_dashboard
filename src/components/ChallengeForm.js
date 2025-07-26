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
  useTheme,
  FormHelperText,
  CircularProgress,
  styled,
  Alert
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { fr } from 'date-fns/locale';
import api from '../utils/api';

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  '& .MuiTypography-root': {
    fontWeight: 600,
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(2, 3),
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const StyledFormControl = styled(FormControl)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  width: '100%',
}));

const ChallengeForm = ({ open, handleClose, handleSubmit, challenge }) => {
  const theme = useTheme();
  const [formData, setFormData] = useState({
    nom: '',
    dateDebut: null,
    dateFin: null,
    createurId: '',
    statut: '',
  });
  
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Charger la liste des utilisateurs
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await api.get('/utilisateurs');
        setUsers(response.data);
        setApiError('');
      } catch (error) {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        setApiError('Impossible de charger la liste des utilisateurs');
      } finally {
        setLoading(false);
      }
    };
    
    if (open) {
      fetchUsers();
    }
  }, [open]);

  // Initialiser le formulaire quand il s'ouvre ou que le challenge change
  useEffect(() => {
    if (challenge) {
      setFormData({
        nom: challenge.nom || '',
        dateDebut: challenge.dateDebut ? new Date(challenge.dateDebut) : null,
        dateFin: challenge.dateFin ? new Date(challenge.dateFin) : null,
        createurId: challenge.createurId || '',
        statut: challenge.statut || 'en attente',
      });
    } else {
      setFormData({
        nom: '',
        dateDebut: null,
        dateFin: null,
        createurId: '',
        statut: 'en attente',
      });
    }
    setErrors({});
    setApiError('');
  }, [challenge, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleDateChange = (name) => (date) => {
    setFormData(prev => ({
      ...prev,
      [name]: date
    }));
    
    // Effacer l'erreur de date si elle existe
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Validation du nom
    if (!formData.nom || formData.nom.trim().length < 3) {
      newErrors.nom = 'Le titre doit contenir au moins 3 caractères';
    } else if (formData.nom.length > 100) {
      newErrors.nom = 'Le titre ne doit pas dépasser 100 caractères';
    }
    
    // Validation des dates
    if (!formData.dateDebut) {
      newErrors.dateDebut = 'La date de début est requise';
    }
    
    if (!formData.dateFin) {
      newErrors.dateFin = 'La date de fin est requise';
    } else if (formData.dateDebut && formData.dateFin < formData.dateDebut) {
      newErrors.dateFin = 'La date de fin doit être postérieure à la date de début';
    }
    
    // Validation du créateur
    if (!formData.createurId) {
      newErrors.createurId = 'Veuillez sélectionner un créateur';
    }
    
    // Validation du statut
    if (!['en cours', 'terminé', 'en attente'].includes(formData.statut)) {
      newErrors.statut = 'Veuillez sélectionner un statut valide';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Préparer les données pour l'API
    const payload = {
      id: challenge?.id || `CH_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom.trim(),
      dateDebut: formData.dateDebut.toISOString().split('T')[0],
      dateFin: formData.dateFin.toISOString().split('T')[0],
      statut: formData.statut,
      createurId: String(formData.createurId) // S'assurer que c'est une chaîne
    };
    
    console.log('[ChallengeForm] Soumission du formulaire:', payload);
    
    try {
      setLoading(true);
      await handleSubmit(payload);
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      setApiError(error.response?.data?.message || 'Une erreur est survenue lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };


  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Dialog 
        open={open} 
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: theme.shadows[5],
          },
        }}
      >
        <StyledDialogTitle>
          <Typography variant="h6">
            {challenge ? 'Modifier le défi' : 'Nouveau défi'}
          </Typography>
        </StyledDialogTitle>
        
        <form onSubmit={handleFormSubmit}>
          <DialogContent sx={{ pt: 3, pb: 0 }}>
            {apiError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {apiError}
              </Alert>
            )}
            
            <StyledFormControl error={!!errors.nom}>
              <TextField
                autoFocus
                name="nom"
                label="Titre du défi"
                type="text"
                fullWidth
                value={formData.nom}
                onChange={handleChange}
                error={!!errors.nom}
                helperText={errors.nom}
                variant="outlined"
                disabled={loading}
                required
              />
            </StyledFormControl>
            
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <StyledFormControl error={!!errors.dateDebut} sx={{ flex: 1 }}>
                <DatePicker
                  label="Date de début"
                  value={formData.dateDebut}
                  onChange={handleDateChange('dateDebut')}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      error={!!errors.dateDebut}
                      helperText={errors.dateDebut}
                      disabled={loading}
                      required
                    />
                  )}
                />
              </StyledFormControl>
              
              <StyledFormControl error={!!errors.dateFin} sx={{ flex: 1 }}>
                <DatePicker
                  label="Date de fin"
                  value={formData.dateFin}
                  onChange={handleDateChange('dateFin')}
                  minDate={formData.dateDebut || undefined}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      error={!!errors.dateFin}
                      helperText={errors.dateFin}
                      disabled={loading || !formData.dateDebut}
                      required
                    />
                  )}
                />
              </StyledFormControl>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <StyledFormControl error={!!errors.createurId} sx={{ flex: 1 }}>
                <InputLabel id="createur-label">Créateur</InputLabel>
                <Select
                  labelId="createur-label"
                  name="createurId"
                  value={formData.createurId}
                  onChange={handleChange}
                  label="Créateur"
                  disabled={loading || users.length === 0}
                  required
                >
                  {loading ? (
                    <MenuItem disabled>Chargement des utilisateurs...</MenuItem>
                  ) : users.length === 0 ? (
                    <MenuItem disabled>Aucun utilisateur disponible</MenuItem>
                  ) : (
                    users.map((user) => (
                      <MenuItem key={user.id} value={user.id}>
                        {user.nom} {user.prenom ? `(${user.prenom})` : ''}
                      </MenuItem>
                    ))
                  )}
                </Select>
                {errors.createurId && (
                  <FormHelperText>{errors.createurId}</FormHelperText>
                )}
              </StyledFormControl>
              
              <StyledFormControl error={!!errors.statut} sx={{ flex: 1 }}>
                <InputLabel id="statut-label">Statut</InputLabel>
                <Select
                  labelId="statut-label"
                  name="statut"
                  value={formData.statut}
                  onChange={handleChange}
                  label="Statut"
                  disabled={loading}
                  required
                >
                  <MenuItem value="en attente">En attente</MenuItem>
                  <MenuItem value="en cours">En cours</MenuItem>
                  <MenuItem value="terminé">Terminé</MenuItem>
                </Select>
                {errors.statut && (
                  <FormHelperText>{errors.statut}</FormHelperText>
                )}
              </StyledFormControl>
            </Box>
          </DialogContent>
          
          <StyledDialogActions>
            <Button 
              onClick={handleClose} 
              color="inherit"
              disabled={loading}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {challenge ? 'Mettre à jour' : 'Créer le défi'}
            </Button>
          </StyledDialogActions>
        </form>
      </Dialog>
    </LocalizationProvider>
  );
};

export default ChallengeForm;