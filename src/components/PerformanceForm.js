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
  const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [formData, setFormData] = useState({
    participantId: '',
    critereId: '',
    valeur: '',
    rang: '',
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
        const [participantsRes, criteriaRes] = await Promise.all([
          api.get('/participants'),
          api.get('/criteres')
        ]);
        setParticipants(participantsRes.data);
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
      let critereId = '';
      if (performance.details) {
        try {
          critereId = JSON.parse(performance.details).critereId || '';
        } catch {
          console.warn('Erreur lors de l\'analyse des détails de la performance');
        }
      }
      setFormData({
        participantId: performance.participantId || '',
        critereId: critereId,
        valeur: performance.valeur?.toString() || '',
        rang: performance.rang?.toString() || '',
      });
    } else {
      setFormData({
        participantId: '',
        critereId: '',
        valeur: '',
        rang: '',
      });
    }
    setErrors({});
  }, [performance]);

  // Form validation
  const validate = () => {
    const newErrors = {};
    
    if (!formData.participantId || (typeof formData.participantId === 'string' && !formData.participantId.trim())) {
      newErrors.participantId = 'Veuillez sélectionner un participant';
    }
    
    if (!formData.critereId || (typeof formData.critereId === 'string' && !formData.critereId.trim())) {
      newErrors.critereId = 'Veuillez sélectionner un critère';
    }
    
    const valeur = parseFloat(formData.valeur);
    if (isNaN(valeur) || valeur <= 0) {
      newErrors.valeur = 'Veuillez entrer une valeur valide (nombre positif)';
    }
    
    const rang = parseInt(formData.rang);
    if (isNaN(rang) || rang <= 0 || !Number.isInteger(rang)) {
      newErrors.rang = 'Veuillez entrer un rang valide (nombre entier positif)';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const payload = {
        id: performance?.id || `PERF_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        participantId: formData.participantId,
        valeur: parseFloat(formData.valeur),
        rang: parseInt(formData.rang, 10),
        details: JSON.stringify({ critereId: formData.critereId })
      };
      
      console.log('[PerformanceForm] Payload envoyé:', payload);
      await handleSubmit(payload);
      handleClose();
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire:', error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'valeur' || name === 'rang' ? (value === '' ? '' : parseFloat(value) || '') : value
    }));
    
    // Clear error when user starts typing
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
      
      <form onSubmit={handleFormSubmit}>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl 
              fullWidth 
              variant="outlined"
              error={!!errors.participantId}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            >
              <InputLabel>Participant</InputLabel>
              <Select
                name="participantId"
                value={formData.participantId}
                onChange={handleInputChange}
                label="Participant"
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                    },
                  },
                }}
              >
                {participants.map((participant) => (
                  <MenuItem key={participant.id} value={participant.id}>
                    <Box>
                      <Typography variant="body1">
                        {participant.nom} {participant.prenom}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {participant.id}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
              {errors.participantId && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5, display: 'block' }}>
                  {errors.participantId}
                </Typography>
              )}
            </FormControl>

            <FormControl 
              fullWidth 
              variant="outlined"
              error={!!errors.critereId}
              required
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            >
              <InputLabel>Critère</InputLabel>
              <Select
                name="critereId"
                value={formData.critereId}
                onChange={handleInputChange}
                label="Critère"
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 300,
                    },
                  },
                }}
              >
                {criteria.map((critere) => (
                  <MenuItem key={critere.id} value={critere.id}>
                    <Box>
                      <Typography variant="body1">
                        {critere.nom}
                      </Typography>
                      {critere.description && (
                        <Typography variant="caption" color="text.secondary">
                          {critere.description.substring(0, 60)}{critere.description.length > 60 ? '...' : ''}
                        </Typography>
                      )}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
              {errors.critereId && (
                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5, display: 'block' }}>
                  {errors.critereId}
                </Typography>
              )}
            </FormControl>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                name="valeur"
                label="Valeur"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.valeur}
                onChange={handleInputChange}
                error={!!errors.valeur}
                helperText={errors.valeur || 'La note attribuée au participant pour ce critère'}
                required
                inputProps={{
                  step: '0.1',
                  min: '0',
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography variant="caption" color="text.secondary">
                        points
                      </Typography>
                    </InputAdornment>
                  ),
                }}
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
                fullWidth
                variant="outlined"
                value={formData.rang}
                onChange={handleInputChange}
                error={!!errors.rang}
                helperText={errors.rang || 'Position du participant pour ce critère'}
                required
                inputProps={{
                  min: '1',
                  step: '1',
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography variant="caption" color="text.secondary">
                        #
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Box>
          </Box>
        </DialogContent>
        
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
            position: fullScreen ? "fixed" : "sticky",
            bottom: 0,
            right: 0,
            left: 0,
            backgroundColor: fullScreen
              ? theme.palette.background.paper
              : "inherit",
            zIndex: 10,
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