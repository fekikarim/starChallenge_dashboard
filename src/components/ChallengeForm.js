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
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [apiError, setApiError] = useState('');

  // Charger la liste des utilisateurs
  useEffect(() => {
    let isMounted = true;
    
    const fetchUsers = async () => {
      setLoadingUsers(true);
      setUsersLoaded(false);
      try {
        // Fetch users
        const response = await api.get('/utilisateurs');
        const fetchedUsers = response.data || [];
        
        if (!isMounted) return;
        
        // Logs de débogage désactivés
        
        setUsers(fetchedUsers);
        setUsersLoaded(true);
        setApiError('');
      } catch (error) {
        console.error('Error fetching users:', error);
        setApiError('Erreur lors du chargement des utilisateurs');
      } finally {
        if (isMounted) {
          setLoadingUsers(false);
        }
      }
    };
    
    if (open) {
      fetchUsers();
    } else {
      // Reset users loaded state when closing the dialog
      setUsersLoaded(false);
    }
    
    return () => {
      isMounted = false;
    };
  }, [open]);
  
  // Reset form when closing
  useEffect(() => {
    if (!open) {
      setFormData({
        nom: '',
        dateDebut: null,
        dateFin: null,
        createurId: '',
        statut: 'en attente',
      });
      setErrors({});
      setApiError('');
    }
  }, [open]);

  // Initialiser le formulaire quand le challenge ou les utilisateurs changent
  useEffect(() => {
    if (!open || !usersLoaded) return;
    
    if (challenge) {
      const { nom, dateDebut, dateFin, createurId, statut } = challenge;
      
      // Vérifier si l'utilisateur existe dans la liste
      const userExists = users.some(user => String(user.id) === String(createurId));
      const validCreateurId = userExists ? createurId : '';
      
      if (createurId && !userExists) {
        console.warn(`User with ID ${createurId} not found in the users list`);
      }
      
      setFormData({
        nom: nom || '',
        dateDebut: dateDebut ? new Date(dateDebut) : null,
        dateFin: dateFin ? new Date(dateFin) : null,
        createurId: validCreateurId,
        statut: statut || 'en attente',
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
  }, [open, challenge, users, usersLoaded]);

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

  // Fonction de validation des champs
  const validateField = (name, value) => {
    switch (name) {
      case 'nom':
        if (!value || value.trim().length === 0) {
          return 'Le titre est requis';
        }
        if (value.trim().length < 3) {
          return 'Le titre doit contenir au moins 3 caractères';
        }
        if (value.length > 100) {
          return 'Le titre ne doit pas dépasser 100 caractères';
        }
        return '';
        
      case 'dateDebut':
        if (!value) {
          return 'La date de début est requise';
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (value < today) {
          return 'La date de début ne peut pas être dans le passé';
        }
        return '';
        
      case 'dateFin':
        if (!value) {
          return 'La date de fin est requise';
        }
        if (formData.dateDebut && value < formData.dateDebut) {
          return 'La date de fin doit être postérieure à la date de début';
        }
        return '';
        
      case 'createurId':
        if (!value) {
          return 'Veuillez sélectionner un créateur';
        }
        if (!users.some(user => user.id === value)) {
          return 'Créateur invalide';
        }
        return '';
        
      case 'statut':
        if (!['en cours', 'terminé', 'en attente'].includes(value)) {
          return 'Veuillez sélectionner un statut valide';
        }
        return '';
        
      default:
        return '';
    }
  };
  
  // Validation du formulaire complet
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Valider chaque champ
    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });
    
    // Validation croisée des dates
    if (formData.dateDebut && formData.dateFin && formData.dateFin < formData.dateDebut) {
      newErrors.dateFin = 'La date de fin doit être postérieure à la date de début';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setFormData({
      nom: '',
      dateDebut: null,
      dateFin: null,
      createurId: '',
      statut: 'en attente',
    });
    setErrors({});
    setApiError('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      // Faire défiler jusqu'au premier champ en erreur
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.querySelector(`[name="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus({ preventScroll: true });
        }
      }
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
      
      // Réinitialiser le formulaire après une soumission réussie
      if (!challenge) {
        resetForm();
      }
      
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
      
      // Gestion des erreurs spécifiques
      let errorMessage = 'Une erreur est survenue lors de la sauvegarde';
      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = 'Données invalides. Veuillez vérifier les champs.';
        } else if (error.response.status === 401 || error.response.status === 403) {
          errorMessage = 'Vous n\'êtes pas autorisé à effectuer cette action';
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        }
      }
      
      setApiError(errorMessage);
      
      // Faire défiler vers le haut pour afficher l'erreur
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
          {challenge ? 'Modifier le défi' : 'Nouveau défi'}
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

              />
            </StyledFormControl>
            
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <StyledFormControl error={!!errors.dateDebut} sx={{ flex: 1 }}>
                <DatePicker
                  label="Date de début"
                  value={formData.dateDebut}
                  onChange={handleDateChange('dateDebut')}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.dateDebut,
                      helperText: errors.dateDebut,
                      disabled: loading
                    }
                  }}
                />
              </StyledFormControl>
              
              <StyledFormControl error={!!errors.dateFin} sx={{ flex: 1 }}>
                <DatePicker
                  label="Date de fin"
                  value={formData.dateFin}
                  onChange={handleDateChange('dateFin')}
                  minDate={formData.dateDebut || undefined}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: !!errors.dateFin,
                      helperText: errors.dateFin,
                      disabled: loading || !formData.dateDebut
                    }
                  }}
                />
              </StyledFormControl>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <StyledFormControl error={!!errors.createurId} sx={{ flex: 1 }}>
                <InputLabel id="createur-label">Créateur</InputLabel>
                <Select
                  labelId="createur-label"
                  name="createurId"
                  value={usersLoaded ? formData.createurId : ''}
                  onChange={handleChange}
                  label="Créateur"
                  disabled={loading || loadingUsers || users.length === 0}
                  error={!!errors.createurId}
                  renderValue={(selected) => {
                    if (!selected) return <em>Sélectionner un créateur</em>;
                    const selectedUser = users.find(user => String(user.id) === String(selected));

                    if (!selectedUser) return 'Utilisateur inconnu';
                    // Vérifier si l'objet a une propriété 'utilisateur' imbriquée
                    if (selectedUser.utilisateur) {
                      const { nom, prenom } = selectedUser.utilisateur;
                      return `${nom || ''} ${prenom || ''}`.trim();
                    }
                    // Sinon, essayer directement sur l'objet
                    return `${selectedUser.nom || ''} ${selectedUser.prenom || ''}`.trim();
                  }}
                >
                  {loadingUsers ? (
                    <MenuItem disabled>Chargement des utilisateurs...</MenuItem>
                  ) : users.length === 0 ? (
                    <MenuItem disabled>Aucun utilisateur disponible</MenuItem>
                  ) : (
                    [
                      <MenuItem key="empty" value="">
                        <em>Sélectionner un créateur</em>
                      </MenuItem>,
                      ...users.map((user) => {

                        // Vérifier si l'utilisateur a une propriété 'utilisateur' imbriquée
                        const displayName = user.utilisateur 
                          ? `${user.utilisateur.nom || ''} ${user.utilisateur.prenom || ''}`.trim()
                          : `${user.nom || ''} ${user.prenom || ''}`.trim();
                        
                        return (
                          <MenuItem key={user.id} value={user.id}>
                            {displayName || `Utilisateur ${user.id}`}
                          </MenuItem>
                        );
                      })
                    ]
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