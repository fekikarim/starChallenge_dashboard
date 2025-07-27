import React, { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  useTheme,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  styled,
  MenuItem,
  DialogTitle,
  FormHelperText,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { fr } from 'date-fns/locale';
import PropTypes from 'prop-types';
import api from "../utils/api";

// Validation rules
const validateField = (name, value, formData) => {
  switch (name) {
    case 'type':
      if (!value) return 'Le type est requis';
      if (value.length < 3) return 'Le type doit contenir au moins 3 caractères';
      if (value.length > 50) return 'Le type ne doit pas dépasser 50 caractères';
      return '';
    case 'description':
      if (!value) return 'La description est requise';
      if (value.length < 10) return 'La description doit contenir au moins 10 caractères';
      if (value.length > 500) return 'La description ne doit pas dépasser 500 caractères';
      return '';
    case 'palierId':
      if (!value) return 'Le palier est requis';
      return '';
    case 'dateAttribution':
      if (!value) return 'La date d\'attribution est requise';
      if (new Date(value) < new Date().setHours(0, 0, 0, 0)) return 'La date ne peut pas être dans le passé';
      return '';
    default:
      return '';
  }
};

const validateForm = (formData) => {
  const errors = {};
  Object.keys(formData).forEach(field => {
    const error = validateField(field, formData[field], formData);
    if (error) errors[field] = error;
  });
  return errors;
};

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

const RewardForm = ({ open, handleClose, handleSubmit, reward }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [formData, setFormData] = useState({
    type: "",
    description: "",
    palierId: "",
    dateAttribution: null,
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [tiers, setTiers] = useState([]);

  useEffect(() => {
    const fetchTiers = async () => {
      try {
        const response = await api.get("/paliers");
        setTiers(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des paliers :", error);
      }
    };
    fetchTiers();
  }, []);

  useEffect(() => {
    if (reward) {
      setFormData({
        type: reward.type || "",
        description: reward.description || "",
        palierId: reward.palierId || "",
        dateAttribution: reward.dateAttribution
          ? new Date(reward.dateAttribution)
          : null,
      });
    } else {
      setFormData({
        type: "",
        description: "",
        palierId: "",
        dateAttribution: null,
      });
    }
    setErrors({});
    setTouched({});
  }, [reward]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Only validate if the field has been touched
    if (touched[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: validateField(name, value, { ...formData, [name]: value })
      }));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      dateAttribution: date
    }));
    
    if (touched.dateAttribution) {
      setErrors(prev => ({
        ...prev,
        dateAttribution: validateField('dateAttribution', date, { ...formData, dateAttribution: date })
      }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate the field when it loses focus
    setErrors(prev => ({
      ...prev,
      [name]: validateField(name, formData[name], formData)
    }));
  };

  const isFormValid = useCallback(() => {
    const formErrors = validateForm(formData);
    return Object.keys(formErrors).length === 0;
  }, [formData]);

  const onSubmit = (e) => {
    e.preventDefault();
    
    // Mark all fields as touched to show all errors
    const newTouched = {};
    Object.keys(formData).forEach(field => {
      newTouched[field] = true;
    });
    setTouched(newTouched);
    
    // Validate all fields
    const formErrors = validateForm(formData);
    setErrors(formErrors);
    
    if (Object.keys(formErrors).length > 0) {
      return; // Don't submit if there are errors
    }
    
    const payload = {
      id:
        reward && reward.id
          ? reward.id
          : `RECOMP_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      type: formData.type.trim(),
      description: formData.description.trim(),
      dateAttribution: formData.dateAttribution ? new Date(formData.dateAttribution).toISOString() : null,
      palierId: formData.palierId,
    };
    
    handleSubmit(payload);
    
    // Reset form if it's a new reward
    if (!reward) {
      setFormData({
        type: "",
        description: "",
        palierId: "",
        dateAttribution: null,
      });
      setTouched({});
      setErrors({});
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
        {reward ? "Modifier la Récompense" : "Ajouter une Récompense"}
      </StyledDialogTitle>

      <form onSubmit={onSubmit} autoComplete="off">
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            autoFocus
            margin="dense"
            name="type"
            label="Type *"
            type="text"
            fullWidth
            value={formData.type}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.type && !!errors.type}
            helperText={touched.type ? errors.type : " "}
            sx={{ mb: 2, borderRadius: 2 }}
          />
          <TextField
            margin="dense"
            name="description"
            label="Description *"
            type="text"
            fullWidth
            multiline
            rows={4}
            value={formData.description}
            onChange={handleChange}
            onBlur={handleBlur}
            error={touched.description && !!errors.description}
            helperText={touched.description ? errors.description : " "}
            sx={{ mb: 2, borderRadius: 2 }}
          />
          <FormControl
            fullWidth
            margin="dense"
            error={!!errors.palierId}
            sx={{ mb: 2 }}
          >
            <InputLabel>Palier</InputLabel>
            <Select
              name="palierId"
              value={formData.palierId}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.palierId && !!errors.palierId}
              label="Palier *"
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
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
            <DatePicker
              label="Date d'attribution *"
              value={formData.dateAttribution}
              onChange={handleDateChange}
              onBlur={() => handleBlur({ target: { name: 'dateAttribution' } })}
              slotProps={{
                textField: {
                  fullWidth: true,
                  margin: 'dense',
                  error: touched.dateAttribution && !!errors.dateAttribution,
                  helperText: touched.dateAttribution ? errors.dateAttribution : ' ',
                  sx: { mt: 1, mb: 1 }
                }
              }}
              minDate={new Date()}
              format="dd/MM/yyyy"
            />
          </LocalizationProvider>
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
            sx={{ borderRadius: 2, px: 3, fontWeight: 500 }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={!isFormValid()}
            sx={{ 
              borderRadius: 2, 
              px: 3, 
              fontWeight: 600,
              '&:disabled': {
                backgroundColor: theme.palette.action.disabled,
                color: theme.palette.text.disabled,
              },
            }}
          >
            Soumettre
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

RewardForm.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  reward: PropTypes.shape({
    id: PropTypes.string,
    type: PropTypes.string,
    description: PropTypes.string,
    palierId: PropTypes.string,
    dateAttribution: PropTypes.string,
  }),
};

export default RewardForm;
