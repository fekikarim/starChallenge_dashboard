import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  useTheme,
  useMediaQuery,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import api from '../utils/api';

const RewardForm = ({ open, handleClose, handleSubmit, reward }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    palierId: '',
    dateAttribution: '',
  });
  const [errors, setErrors] = useState({});
  const [tiers, setTiers] = useState([]);

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const response = await api.get('/paliers');
        setTiers(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des paliers :', error);
      }
    };
    fetchTiers();
  }, []);

  useEffect(() => {
    if (reward) {
      setFormData({
        type: reward.type || '',
        description: reward.description || '',
        palierId: reward.palierId || '',
        dateAttribution: reward.dateAttribution ? new Date(reward.dateAttribution).toISOString().split('T')[0] : '',
      });
    } else {
      setFormData({
        type: '',
        description: '',
        palierId: '',
        dateAttribution: '',
      });
    }
    setErrors({});
  }, [reward]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.type) newErrors.type = 'Type requis';
    if (!formData.description) newErrors.description = 'Description requise';
    if (!formData.palierId) newErrors.palierId = 'Palier requis';
    if (!formData.dateAttribution) newErrors.dateAttribution = 'Date d\'attribution requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id: reward && reward.id ? reward.id : `RECOMP_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      type: formData.type,
      description: formData.description,
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      palierId: formData.palierId
    };
    handleSubmit(payload);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullScreen={fullScreen}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: fullScreen ? 0 : 3,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1,
          pl: 3,
          pt: 2.5,
          pb: 1.5,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {reward ? 'Modifier la Récompense' : 'Ajouter une Récompense'}
        </Typography>
        <IconButton onClick={handleClose} sx={{ ml: 2 }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <form onSubmit={onSubmit} autoComplete="off">
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            autoFocus
            margin="dense"
            name="type"
            label="Type"
            type="text"
            fullWidth
            value={formData.type}
            onChange={handleChange}
            error={!!errors.type}
            helperText={errors.type}
            required
            sx={{ mb: 2, borderRadius: 2 }}
          />
          <TextField
            margin="dense"
            name="description"
            label="Description"
            type="text"
            fullWidth
            multiline
            rows={4}
            value={formData.description}
            onChange={handleChange}
            error={!!errors.description}
            helperText={errors.description}
            required
            sx={{ mb: 2, borderRadius: 2 }}
          />
          <FormControl fullWidth margin="dense" error={!!errors.palierId} sx={{ mb: 2 }}>
            <InputLabel>Palier</InputLabel>
            <Select
              name="palierId"
              value={formData.palierId}
              onChange={handleChange}
              required
              label="Palier"
            >
              {tiers.map((tier) => (
                <MenuItem key={tier.id} value={tier.id}>
                  {tier.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.palierId && (
              <Typography variant="caption" color="error" sx={{ pl: 2 }}>
                {errors.palierId}
              </Typography>
            )}
          </FormControl>
          <TextField
            margin="dense"
            name="dateAttribution"
            label="Date d'attribution"
            type="date"
            fullWidth
            value={formData.dateAttribution}
            onChange={handleChange}
            error={!!errors.dateAttribution}
            helperText={errors.dateAttribution}
            InputLabelProps={{ shrink: true }}
            required
            sx={{ borderRadius: 2 }}
          />
        </DialogContent>
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
            position: fullScreen ? 'fixed' : 'sticky',
            bottom: 0,
            right: 0,
            left: 0,
            backgroundColor: fullScreen ? theme.palette.background.paper : 'inherit',
            zIndex: 10,
          }}
        >
          <Button
            onClick={handleClose}
            color="inherit"
            sx={{ borderRadius: 2, px: 3, fontWeight: 500 }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            sx={{ borderRadius: 2, px: 3, fontWeight: 600 }}
          >
            Soumettre
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default RewardForm;