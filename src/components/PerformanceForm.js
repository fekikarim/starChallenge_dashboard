import React, { useState, useEffect } from 'react';
import { useClassement } from '../context/ClassementContext';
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
  InputAdornment,
  CircularProgress,
  useTheme,
  useMediaQuery,
  styled,
  Typography,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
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

const PerformanceForm = ({ open, handleClose, handleSubmit, performance }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Utiliser le contexte de classement pour notifier les changements
  const { notifyPerformanceChange } = useClassement();

  const [formData, setFormData] = useState({
    participantId: '',
    critereId: '',
    valeur: '',
    rang: '',
    details: '',
  });
  const [errors, setErrors] = useState({});
  const [participants, setParticipants] = useState([]);
  const [criteria, setCriteria] = useState([]);

  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [participantsRes, criteriaRes, usersRes] = await Promise.all([
          api.get('/participants'),
          api.get('/criteres'),
          api.get('/utilisateurs')
        ]);

        // Enrich participants with user names
        const enrichedParticipants = participantsRes.data.map(participant => {
          const user = usersRes.data.find(u => u.id === participant.utilisateurId);
          return {
            ...participant,
            userName: user ? user.nom : `Participant ${participant.id}`
          };
        });

        setParticipants(enrichedParticipants);
        setCriteria(criteriaRes.data);
      } catch (error) {
        console.error('Erreur lors du chargement des données :', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (performance) {
      let critereId = performance.critereId || '';
      let details = performance.details || '';

      // Fallback pour les anciennes données stockées dans details JSON
      if (!critereId && performance.details) {
        try {
          const parsedDetails = JSON.parse(performance.details);
          critereId = parsedDetails.critereId || '';
          // Si c'est du JSON, on garde seulement les parties lisibles
          details = parsedDetails.description || parsedDetails.notes || '';
        } catch {
          // Si ce n'est pas du JSON valide, on garde le texte tel quel
          details = performance.details || '';
        }
      }

      setFormData({
        participantId: performance.participantId || '',
        critereId: critereId,
        valeur: performance.valeur?.toString() || '',
        rang: performance.rang?.toString() || '',
        details: details,
      });
    } else {
      setFormData({
        participantId: '',
        critereId: '',
        valeur: '',
        rang: '',
        details: '',
      });
    }
    setErrors({});
  }, [performance]);

    // Validation rules
  const validateField = (name, value) => {
    switch (name) {
      case 'participantId':
        if (!value || (typeof value === 'string' && !value.trim())) {
          return 'Le participant est requis';
        }
        if (!participants.some(p => p.id === value)) {
          return 'Participant invalide';
        }
        return '';
        
      case 'critereId':
        if (!value || (typeof value === 'string' && !value.trim())) {
          return 'Le critère est requis';
        }
        if (!criteria.some(c => c.id === value)) {
          return 'Critère invalide';
        }
        return '';
        
      case 'valeur':
        if (value === '' || value === null || value === undefined) {
          return 'La valeur est requise';
        }
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          return 'Veuillez entrer un nombre valide';
        }
        if (numValue < 0) {
          return 'La valeur ne peut pas être négative';
        }
        return '';
        
      case 'rang':
        if (value === '' || value === null || value === undefined) {
          return 'Le rang est requis';
        }
        const intValue = parseInt(value, 10);
        if (isNaN(intValue) || !Number.isInteger(parseFloat(value))) {
          return 'Le rang doit être un nombre entier';
        }
        if (intValue <= 0) {
          return 'Le rang doit être supérieur à zéro';
        }
        return '';
        
      default:
        return '';
    }
  };

  // Validate all fields
  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    // Validate each field
    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });
    
    // Additional cross-field validation can be added here
    
    setErrors(newErrors);
    return isValid;
  };
  
  // Validate single field
  const validateFieldOnBlur = (name) => {
    const error = validateField(name, formData[name]);
    setErrors(prev => ({
      ...prev,
      [name]: error || ''
    }));
  };

  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      participantId: '',
      critereId: '',
      valeur: '',
      rang: '',
    });
    setErrors({});
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const payload = {
        id: performance?.id || `PERF_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        participantId: formData.participantId,
        valeur: parseFloat(formData.valeur),
        rang: parseInt(formData.rang, 10),
        critereId: formData.critereId,
        details: formData.details.trim() || null
      };
      
      console.log('[PerformanceForm] Payload envoyé:', payload);
      await handleSubmit(payload);

      // Notifier le contexte de classement qu'une performance a été modifiée
      const action = performance ? 'update' : 'create';
      notifyPerformanceChange(formData.participantId, action);

      resetForm(); // Reset form after successful submission
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for number fields
    let processedValue = value;
    if (name === 'valeur' || name === 'rang') {
      // Allow empty string for controlled input, otherwise parse as number
      processedValue = value === '' ? '' : value;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue
    }));
    
    // Clear error for the current field if it exists
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onClose={handleClose}>
        <DialogContent sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={40} thickness={4} sx={{ mb: 2 }} />
          <Typography variant="body1" color="textSecondary">
            Chargement des données...
          </Typography>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: 2,
          [theme.breakpoints.down('sm')]: {
            m: 1,
            width: '100%',
            maxWidth: '100%',
            height: '100%',
            maxHeight: '100%',
            borderRadius: 0,
          },
        },
      }}
    >
      <StyledDialogTitle sx={{ '& .MuiTypography-root': { fontWeight: 600 } }}>
        {performance ? "Modifier la performance" : "Ajouter une performance"}
      </StyledDialogTitle>
      
      <form onSubmit={handleFormSubmit} noValidate>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth error={!!errors.participantId} required>
              <InputLabel>Participant</InputLabel>
              <Select
                name="participantId"
                value={formData.participantId}
                onChange={handleInputChange}
                onBlur={() => validateFieldOnBlur('participantId')}
                label="Participant"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              >
                <MenuItem value="">
                  <em>Sélectionner un participant</em>
                </MenuItem>
                {participants.map((participant) => (
                  <MenuItem key={participant.id} value={participant.id}>
                    {participant.userName}
                  </MenuItem>
                ))}
              </Select>
              {errors.participantId && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                  {errors.participantId}
                </Typography>
              )}
            </FormControl>

            <FormControl fullWidth error={!!errors.critereId} required>
              <InputLabel>Critère</InputLabel>
              <Select
                name="critereId"
                value={formData.critereId}
                onChange={handleInputChange}
                onBlur={() => validateFieldOnBlur('critereId')}
                label="Critère"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              >
                <MenuItem value="">
                  <em>Sélectionner un critère</em>
                </MenuItem>
                {criteria.map((critere) => (
                  <MenuItem key={critere.id} value={critere.id}>
                    {critere.nom} (Poids: {critere.poids})
                  </MenuItem>
                ))}
              </Select>
              {errors.critereId && (
                <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                  {errors.critereId}
                </Typography>
              )}
            </FormControl>

            <TextField
              name="valeur"
              label="Valeur"
              type="number"
              value={formData.valeur}
              onChange={handleInputChange}
              onBlur={() => validateFieldOnBlur('valeur')}
              error={!!errors.valeur}
              helperText={errors.valeur || 'Entrez une valeur numérique positive'}
              InputProps={{
                endAdornment: <InputAdornment position="end">points</InputAdornment>,
                inputProps: {
                  step: '0.01',
                  min: '0',
                },
              }}
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />

            <TextField
              name="rang"
              label="Rang"
              type="number"
              value={formData.rang}
              onChange={handleInputChange}
              onBlur={() => validateFieldOnBlur('rang')}
              error={!!errors.rang}
              helperText={errors.rang || 'Entrez un nombre entier positif'}
              InputProps={{
                inputProps: {
                  min: '1',
                  step: '1',
                },
              }}
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />

            <TextField
              name="details"
              label="Détails"
              multiline
              rows={3}
              value={formData.details}
              onChange={handleInputChange}
              placeholder="Ajoutez des détails ou commentaires sur cette performance..."
              helperText="Champ optionnel pour ajouter des informations supplémentaires"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
          </Box>
        </DialogContent>
        
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            gap: 1,
          }}
        >
          <Button 
            onClick={handleClose}
            color="inherit"
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 500,
            }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            color="primary"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              minWidth: 120,
            }}
          >
            {performance ? 'Mettre à jour' : 'Créer la performance'}
          </Button>
        </DialogActions>
      </form>      
    </Dialog>
  );
};

export default PerformanceForm;