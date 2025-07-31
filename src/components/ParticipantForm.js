import React, { useState, useEffect } from 'react';
import { 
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
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
  styled,
  useTheme,
} from '@mui/material';
import { 
  Person as PersonIcon, 
  EmojiEvents as ChallengeIcon,
  Score as ScoreIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import api from '../utils/api';

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(3),
  '& .MuiFormControl-root': {
    marginBottom: theme.spacing(3),
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  borderRadius: 8,
  padding: theme.spacing(1, 3),
  fontWeight: 600,
  '&.MuiButton-contained': {
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.1)',
    '&:hover': {
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
    },
  },
}));

const StyledTextField = styled(TextField)(({ theme, error }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 8,
    '& fieldset': {
      borderColor: error ? theme.palette.error.main : 'rgba(0, 0, 0, 0.23)',
    },
    '&:hover fieldset': {
      borderColor: error ? theme.palette.error.main : 'rgba(0, 0, 0, 0.87)',
    },
    '&.Mui-focused fieldset': {
      borderColor: error ? theme.palette.error.main : theme.palette.primary.main,
    },
  },
  '& .MuiInputLabel-root': {
    color: error ? theme.palette.error.main : theme.palette.text.secondary,
    '&.Mui-focused': {
      color: error ? theme.palette.error.main : theme.palette.primary.main,
    },
  },
  '& .MuiFormHelperText-root': {
    marginLeft: 0,
    marginTop: theme.spacing(0.5),
    color: error ? theme.palette.error.main : theme.palette.text.secondary,
    fontSize: '0.75rem',
  },
  // Désactive la validation HTML5
  '& input': {
    '&[type=number]': {
      MozAppearance: 'textfield',
    },
    '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
      WebkitAppearance: 'none',
      margin: 0,
    },
  },
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  '& .MuiSelect-select': {
    display: 'flex',
    alignItems: 'center',
  },
}));

const ParticipantForm = ({ open, handleClose, handleSubmit, participant }) => {
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const [formData, setFormData] = useState({
    utilisateurId: '',
    challengeId: '',
    scoreTotal: '',
    isValidated: ''
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);

  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setIsDataLoaded(false);
      try {
        const [usersRes, challengesRes] = await Promise.all([
          api.get('/utilisateurs'),
          api.get('/challenges')
        ]);
        
        setUsers(usersRes.data);
        setChallenges(challengesRes.data);
        setIsDataLoaded(true);
        
      } catch (error) {
        console.error('Erreur lors du chargement des données :', error);
        setErrors(prev => ({
          ...prev,
          form: 'Erreur lors du chargement des données. Veuillez réessayer.'
        }));
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
    } else {
      // Reset form when dialog is closed
      setFormData({
        utilisateurId: '',
        challengeId: '',
        scoreTotal: 0,
        isValidated: ''
      });
      setErrors({});
      setIsDataLoaded(false);
    }
  }, [open]);

  // Mettre à jour le formulaire uniquement quand les données sont chargées et qu'on est en mode édition
  useEffect(() => {
    if (isDataLoaded && participant) {
      setFormData({
        utilisateurId: participant.utilisateurId || '',
        challengeId: participant.challengeId || '',
        scoreTotal: participant.scoreTotal !== undefined ? participant.scoreTotal : 0,
        isValidated: participant.isValidated || ''
      });
    }
  }, [participant, isDataLoaded]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Effacer l'erreur pour le champ modifié
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Validation professionnelle des champs
  const validate = () => {
    const newErrors = {};
    
    // Validation de l'utilisateur (obligatoire)
    if (!formData.utilisateurId) {
      newErrors.utilisateurId = 'Ce champ est obligatoire';
    } else if (!users.some(user => user.id === formData.utilisateurId)) {
      newErrors.utilisateurId = 'Utilisateur non valide';
    }

    // Validation du challenge (obligatoire)
    if (!formData.challengeId) {
      newErrors.challengeId = 'Ce champ est obligatoire';
    } else if (!challenges.some(challenge => challenge.id === formData.challengeId)) {
      newErrors.challengeId = 'Challenge non valide';
    }

    // Validation du score (uniquement en mode édition)
    if (participant) {
      const score = parseFloat(formData.scoreTotal);
      if (formData.scoreTotal === '') {
        newErrors.scoreTotal = 'Ce champ est obligatoire';
      } else if (isNaN(score)) {
        newErrors.scoreTotal = 'Veuillez entrer un nombre valide';
      } else if (score < 0) {
        newErrors.scoreTotal = 'Le score ne peut pas être négatif';
      } else if (score > 1000) {
        newErrors.scoreTotal = 'Le score maximum est de 1000';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      utilisateurId: '',
      challengeId: '',
      scoreTotal: '',
      isValidated: ''
    });
    setErrors({});
  };

  const onSubmit = async (e) => {
    // Désactivation complète de la validation HTML5
    e.preventDefault();
    e.stopPropagation();
    
    // Validation personnalisée
    if (!validate()) {
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        id: participant?.id || `PART_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        utilisateurId: formData.utilisateurId,
        challengeId: formData.challengeId,
        scoreTotal: participant ? parseFloat(formData.scoreTotal) : 0,
        isValidated: formData.isValidated || null
      };
      
      await handleSubmit(payload);
      
      // Réinitialisation du formulaire après soumission réussie
      if (!participant) {
        resetForm();
      } else {
        handleClose();
      }
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire :', error);
      // Gestion des erreurs spécifiques de l'API
      if (error.response?.data?.message) {
        setErrors(prev => ({
          ...prev,
          form: error.response.data.message
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          form: 'Une erreur est survenue lors de la soumission du formulaire'
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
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
      <StyledDialogTitle sx={{ '& .MuiTypography-root': { fontWeight: 600 } }}>
        {participant ? "Modifier le participant" : "Ajouter un participant"}
      </StyledDialogTitle>
      
      <form onSubmit={onSubmit} noValidate>
        <StyledDialogContent>
          {loading && !participant ? (
            <Box display="flex" justifyContent="center" my={4}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <FormControl fullWidth sx={{ mb: 3 }} error={!!errors.utilisateurId}>
                <InputLabel id="user-select-label">
                  Utilisateur *
                </InputLabel>
                <StyledSelect
                  labelId="user-select-label"
                  name="utilisateurId"
                  value={isDataLoaded ? formData.utilisateurId : ''}
                  onChange={handleChange}
                  disabled={!isDataLoaded || loading}
                  startAdornment={
                    <InputAdornment position="start">
                      <PersonIcon color={errors.utilisateurId ? 'error' : 'action'} />
                    </InputAdornment>
                  }
                  renderValue={(selected) => {
                    if (!selected) return '';
                    const user = users.find(u => u.id === selected);
                    return user ? user.nom : 'Chargement...';
                  }}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 250,
                      },
                    },
                  }}
                >
                  {!isDataLoaded ? (
                    <Box display="flex" justifyContent="center" p={2}>
                      <CircularProgress size={24} />
                    </Box>
                  ) : users.length > 0 ? (
                    users.map((user) => (
                      <MenuItem key={user.id} value={user.id}>
                        <Box display="flex" alignItems="center">
                          <PersonIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                          <Box>
                            <Typography variant="body1">{user.nom}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              {user.email}
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>Aucun utilisateur disponible</MenuItem>
                  )}
                </StyledSelect>
                {errors.utilisateurId && (
                  <Typography variant="caption" color="error">
                    {errors.utilisateurId}
                  </Typography>
                )}
              </FormControl>

              <FormControl fullWidth sx={{ mb: 3 }} error={!!errors.challengeId}>
                <InputLabel id="challenge-select-label">
                  Challenge *
                </InputLabel>
                <StyledSelect
                  labelId="challenge-select-label"
                  name="challengeId"
                  value={isDataLoaded ? formData.challengeId : ''}
                  onChange={handleChange}
                  disabled={!isDataLoaded || loading}
                  startAdornment={
                    <InputAdornment position="start">
                      <ChallengeIcon color={errors.challengeId ? 'error' : 'action'} />
                    </InputAdornment>
                  }
                  renderValue={(selected) => {
                    if (!selected) return '';
                    const challenge = challenges.find(c => c.id === selected);
                    return challenge ? challenge.nom : 'Chargement...';
                  }}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 250,
                      },
                    },
                  }}
                >
                  {!isDataLoaded ? (
                    <Box display="flex" justifyContent="center" p={2}>
                      <CircularProgress size={24} />
                    </Box>
                  ) : challenges.length > 0 ? (
                    challenges.map((challenge) => (
                      <MenuItem key={challenge.id} value={challenge.id}>
                        <Box display="flex" alignItems="center">
                          <ChallengeIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                          <Box>
                            <Typography variant="body1">{challenge.nom}</Typography>
                            <Typography variant="caption" color="textSecondary">
                              {challenge.statut}
                            </Typography>
                          </Box>
                        </Box>
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled>Aucun challenge disponible</MenuItem>
                  )}
                </StyledSelect>
                {errors.challengeId && (
                  <Typography variant="caption" color="error">
                    {errors.challengeId}
                  </Typography>
                )}
              </FormControl>

              {participant && (
                <Box>
                  <StyledTextField
                    fullWidth
                    label="Score total *"
                    name="scoreTotal"
                    type="text"
                    value={formData.scoreTotal}
                    onChange={(e) => {
                      // Validation manuelle des nombres
                      const value = e.target.value;
                      if (value === '' || /^\d*\.?\d*$/.test(value)) {
                        handleChange(e);
                      }
                    }}
                    error={!!errors.scoreTotal}
                    helperText={errors.scoreTotal || "Entrez un nombre entre 0 et 1000"}
                    FormHelperTextProps={{
                      component: 'div',
                      sx: { 
                        margin: 0,
                        color: errors.scoreTotal ? 'error.main' : 'text.secondary'
                      }
                    }}
                    inputProps={{
                      inputMode: 'decimal',
                      'aria-label': 'Score total',
                      'aria-invalid': !!errors.scoreTotal,
                      'aria-describedby': 'score-helper-text',
                      // Désactive la validation HTML5
                      'noValidate': true
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <ScoreIcon color={errors.scoreTotal ? 'error' : 'action'} />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Box sx={{ mt: 1, display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="caption" color="textSecondary">
                      Min: 0
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Max: 1000
                    </Typography>
                  </Box>
                </Box>
              )}

              <FormControl fullWidth sx={{ mb: 3 }} error={!!errors.isValidated}>
                <InputLabel id="validation-select-label">
                  Statut de validation
                </InputLabel>
                <StyledSelect
                  labelId="validation-select-label"
                  name="isValidated"
                  value={formData.isValidated}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <MenuItem value="">
                    <em>Non défini</em>
                  </MenuItem>
                  <MenuItem value="pending">En attente</MenuItem>
                  <MenuItem value="validated">Validé</MenuItem>
                  <MenuItem value="rejected">Rejeté</MenuItem>
                </StyledSelect>
                {errors.isValidated && (
                  <Typography variant="caption" color="error">
                    {errors.isValidated}
                  </Typography>
                )}
              </FormControl>

              {!participant && (
                <Box 
                  sx={{
                    p: 2,
                    bgcolor: 'action.hover',
                    borderRadius: 1,
                    border: '1px dashed',
                    borderColor: 'divider',
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="body2" color="textSecondary">
                    Le score sera initialisé à 0 lors de la création
                  </Typography>
                </Box>
              )}
            </>
          )}
        </StyledDialogContent>
        
        <DialogActions sx={{ p: 3, pt: 0, flexDirection: 'column', alignItems: 'flex-end' }}>
          {errors.form && (
            <Typography color="error" variant="body2" sx={{ width: '100%', mb: 2, textAlign: 'left' }}>
              {errors.form}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <StyledButton 
              onClick={handleClose} 
              color="inherit"
              disabled={loading}
            >
              Annuler
            </StyledButton>
            <StyledButton
              type="submit"
              variant="contained"
              color="primary"
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
              disabled={loading}
            >
              {participant ? 'Mettre à jour' : 'Ajouter'}
            </StyledButton>
          </Box>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ParticipantForm;