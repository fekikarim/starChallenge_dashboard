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

const StarForm = ({ open, handleClose, handleSubmit, star }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    utilisateurId: '',
    raison: '',
    total: '',
    dateAttribution: '',
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  
  // Format date to YYYY-MM-DD for the date input
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const usersRes = await api.get('/utilisateurs');
        setUsers(usersRes.data);
      } catch (error) {
        console.error('Erreur lors du chargement des données :', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (star) {
      setFormData({
        utilisateurId: star.utilisateurId || '',
        raison: star.raison || '',
        total: star.total || '',
        dateAttribution: formatDate(star.dateAttribution),
      });
    } else {
      setFormData({
        utilisateurId: '',
        raison: '',
        total: '',
        dateAttribution: formatDate(new Date()),
      });
    }
    setErrors({});
  }, [star, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'total' ? (value === '' ? '' : parseInt(value, 10) || '') : value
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
    if (!formData.utilisateurId.trim()) newErrors.utilisateurId = 'Sélectionnez un utilisateur';
    if (!formData.raison.trim()) newErrors.raison = 'La raison est requise';
    if (formData.total === '' || isNaN(formData.total) || formData.total <= 0) {
      newErrors.total = 'Veuillez entrer un nombre positif';
    }
    if (!formData.dateAttribution) newErrors.dateAttribution = 'La date est requise';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    const payload = {
      id: star?.id || `ETOILE_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      total: parseInt(formData.total, 10),
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      raison: formData.raison.trim(),
      utilisateurId: formData.utilisateurId
    };
    
    console.log('[StarForm] Payload envoyé:', payload);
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
          {star ? "Modifier l'étoile" : 'Nouvelle étoile'}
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
      
      <form onSubmit={onSubmit}>
        <DialogContent sx={{ p: 3 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <FormControl fullWidth error={!!errors.utilisateurId}>
                <InputLabel id="user-select-label">Utilisateur</InputLabel>
                <Select
                  labelId="user-select-label"
                  name="utilisateurId"
                  value={formData.utilisateurId}
                  onChange={handleChange}
                  label="Utilisateur"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                >
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.nom}
                    </MenuItem>
                  ))}
                </Select>
                {errors.utilisateurId && (
                  <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                    {errors.utilisateurId}
                  </Typography>
                )}
              </FormControl>
              
              <TextField
                name="raison"
                label="Raison"
                type="text"
                fullWidth
                variant="outlined"
                value={formData.raison}
                onChange={handleChange}
                error={!!errors.raison}
                helperText={errors.raison || ' '}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />

              <TextField
                name="total"
                label="Nombre d'étoiles"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.total}
                onChange={handleChange}
                error={!!errors.total}
                helperText={errors.total || 'Entrez un nombre positif'}
                required
                inputProps={{
                  min: '1',
                  step: '1',
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Typography variant="body2" color="text.secondary">
                        étoile(s)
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
                name="dateAttribution"
                label="Date d'attribution"
                type="date"
                fullWidth
                variant="outlined"
                value={formData.dateAttribution}
                onChange={handleChange}
                error={!!errors.dateAttribution}
                helperText={errors.dateAttribution || ' '}
                InputLabelProps={{
                  shrink: true,
                }}
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={handleClose}
            sx={{
              textTransform: 'none',
              px: 3,
              py: 1,
              borderRadius: 2,
            }}
          >
            Annuler
          </Button>
          <Button 
            type="submit" 
            variant="contained"
            sx={{
              textTransform: 'none',
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
              }
            }}
          >
            {star ? 'Mettre à jour' : 'Ajouter'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default StarForm;