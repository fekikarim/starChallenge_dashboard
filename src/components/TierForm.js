import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  useTheme,
  useMediaQuery,
  IconButton
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

const TierForm = ({ open, handleClose, handleSubmit, tier }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [formData, setFormData] = useState({
    nom: '',
    etoilesMin: '',
    description: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (tier) {
      setFormData({
        nom: tier.nom || '',
        etoilesMin: tier.etoilesMin || '',
        description: tier.description || '',
      });
    } else {
      setFormData({
        nom: '',
        etoilesMin: '',
        description: '',
      });
    }
    setErrors({});
  }, [tier, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.nom) newErrors.nom = 'Nom requis';
    if (!formData.etoilesMin || isNaN(formData.etoilesMin) || Number(formData.etoilesMin) <= 0) newErrors.etoilesMin = 'Nombre d\'étoiles numérique positif requis';
    if (!formData.description) newErrors.description = 'Description requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id: tier && tier.id ? tier.id : `PALIER_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom,
      etoilesMin: parseInt(formData.etoilesMin, 10),
      description: formData.description
    };
    console.log('[TierForm] Payload envoyé:', payload);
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
          {tier ? 'Modifier le Palier' : 'Nouveau Palier'}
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
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              name="nom"
              label="Nom"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.nom}
              onChange={handleChange}
              error={!!errors.nom}
              helperText={errors.nom || 'Le nom du palier'}
              required
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              name="etoilesMin"
              label="Étoiles minimales"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.etoilesMin}
              onChange={handleChange}
              error={!!errors.etoilesMin}
              helperText={errors.etoilesMin || 'Nombre d\'étoiles requis pour ce palier'}
              required
              inputProps={{ min: '1', step: '1' }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
            <TextField
              name="description"
              label="Description"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.description}
              onChange={handleChange}
              error={!!errors.description}
              helperText={errors.description || 'Description du palier'}
              required
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Box>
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
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              minWidth: 120,
            }}
          >
            {tier ? 'Mettre à jour' : 'Créer le palier'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TierForm;