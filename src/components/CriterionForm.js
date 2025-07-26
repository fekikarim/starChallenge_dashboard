import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  InputAdornment,
  CircularProgress,
  useTheme,
  useMediaQuery,
  IconButton
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import api from '../utils/api';

const CriterionForm = ({ open, handleClose, handleSubmit, criterion }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [formData, setFormData] = useState({
    nom: '',
    poids: '',
    challengeId: '',
  });
  const [errors, setErrors] = useState({});
  const [challenges, setChallenges] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchChallenges = async () => {
      setIsLoading(true);
      try {
        const response = await api.get('/challenges');
        setChallenges(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des challenges :', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (open) {
      fetchChallenges();
    }
  }, [open]);

  useEffect(() => {
    if (criterion) {
      setFormData({
        nom: criterion.nom || '',
        poids: criterion.poids || '',
        challengeId: criterion.challengeId || '',
      });
    } else {
      setFormData({
        nom: '',
        poids: '',
        challengeId: '',
      });
    }
    setErrors({});
  }, [criterion, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'poids' ? (value === '' ? '' : parseFloat(value) || '') : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (formData.poids === '' || isNaN(formData.poids) || formData.poids <= 0) {
      newErrors.poids = 'Veuillez entrer un poids valide (nombre positif)';
    }
    if (!formData.challengeId) newErrors.challengeId = 'Veuillez sélectionner un challenge';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    const payload = {
      id: criterion?.id || `CRIT_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom.trim(),
      poids: parseFloat(formData.poids),
      challengeId: formData.challengeId
    };
    
    console.log('[CriterionForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };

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
      <DialogTitle sx={{ 
        m: 0, 
        p: 3,
        borderBottom: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
          {criterion ? 'Modifier le critère' : 'Nouveau critère'}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <form onSubmit={handleFormSubmit}>
        <DialogContent sx={{ p: 3 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                autoFocus
                name="nom"
                label="Nom du critère"
                type="text"
                fullWidth
                variant="outlined"
                value={formData.nom}
                onChange={handleChange}
                error={!!errors.nom}
                helperText={errors.nom || ' '}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />

              <TextField
                name="poids"
                label="Poids"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.poids}
                onChange={handleChange}
                error={!!errors.poids}
                helperText={errors.poids || 'Le poids influence l\'importance de ce critère dans l\'évaluation'}
                required
                inputProps={{
                  step: '0.1',
                  min: '0.1',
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

              <FormControl 
                fullWidth 
                variant="outlined"
                error={!!errors.challengeId}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              >
                <InputLabel>Challenge associé</InputLabel>
                <Select
                  name="challengeId"
                  value={formData.challengeId}
                  onChange={handleChange}
                  label="Challenge associé"
                  required
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  }}
                >
                  {challenges.map((challenge) => (
                    <MenuItem key={challenge.id} value={challenge.id}>
                      {challenge.nom}
                    </MenuItem>
                  ))}
                </Select>
                {errors.challengeId && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5, display: 'block' }}>
                    {errors.challengeId}
                  </Typography>
                )}
              </FormControl>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ 
          p: 3, 
          pt: 0,
          borderTop: '1px solid',
          borderColor: 'divider',
          justifyContent: 'space-between',
          [theme.breakpoints.down('sm')]: {
            position: 'sticky',
            bottom: 0,
            backgroundColor: 'background.paper',
            zIndex: 1,
            boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.05)'
          }
        }}>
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
            variant="contained"
            color="primary"
            disabled={isLoading}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              minWidth: 120,
            }}
          >
            {isLoading ? (
              <CircularProgress size={24} color="inherit" />
            ) : criterion ? (
              'Mettre à jour'
            ) : (
              'Créer le critère'
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CriterionForm;