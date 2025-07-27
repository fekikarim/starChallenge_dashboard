import React, { useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  useTheme,
  useMediaQuery,
  styled,
  Typography,
  Alert,
} from "@mui/material";

// Custom styles
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

// Validation rules based on database schema
const VALIDATION_RULES = {
  nom: {
    required: true,
    maxLength: 100,
    validate: (value) => ({
      isValid: /^[\w\s-]+$/.test(value),
      message: "Ne doit contenir que des lettres, chiffres, espaces et tirets"
    })
  },
  etoilesMin: {
    required: true,
    validate: (value) => {
      const numValue = Number(value);
      return {
        isValid: !isNaN(numValue) && Number.isInteger(numValue) && numValue >= 0,
        message: "Doit être un nombre entier positif"
      };
    }
  },
  description: {
    required: false,
    maxLength: 500,
    validate: (value) => ({
      isValid: !value || value.length <= 500,
      message: "La description ne doit pas dépasser 500 caractères"
    })
  }
};

const TierForm = ({ open, handleClose, handleSubmit, tier, successMessage, errorMessage }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [formData, setFormData] = useState({
    nom: "",
    etoilesMin: "",
    description: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = useCallback(() => {
    setFormData({
      nom: "",
      etoilesMin: "",
      description: "",
    });
    setErrors({});
  }, []);

  useEffect(() => {
    if (tier) {
      setFormData({
        nom: tier.nom || "",
        etoilesMin: tier.etoilesMin !== undefined ? String(tier.etoilesMin) : "",
        description: tier.description || "",
      });
    } else if (open) {
      resetForm();
    }
  }, [tier, open, resetForm]);

  const validateField = (name, value) => {
    const rules = VALIDATION_RULES[name];
    if (!rules) return true;

    // Check required field
    if (rules.required && !value?.toString().trim()) {
      return "Ce champ est obligatoire";
    }

    // Check max length
    if (rules.maxLength && value?.length > rules.maxLength) {
      return `Ne doit pas dépasser ${rules.maxLength} caractères`;
    }

    // Run custom validation if exists
    if (rules.validate) {
      const { isValid, message } = rules.validate(value);
      if (!isValid) return message;
    }

    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Validate on change only if there's already an error for this field
    if (errors[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) {
        newErrors[field] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const payload = {
        id: tier?.id || `PALIER_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        nom: formData.nom.trim(),
        etoilesMin: parseInt(formData.etoilesMin, 10),
        description: formData.description?.trim() || "" // Always include description, even if empty
      };
      
      console.log("Form data before submission:", formData);
      console.log("Payload being sent:", payload);
      
      console.log("[TierForm] Payload envoyé:", payload);
      
      const success = await handleSubmit(payload);
      
      if (success && !tier) {
        resetForm();
      }
      
      return success;
    } catch (error) {
      console.error("Erreur lors de la soumission du formulaire:", error);
      setErrors(prev => ({
        ...prev,
        form: "Une erreur est survenue lors de la soumission du formulaire"
      }));
      return false;
    } finally {
      setIsSubmitting(false);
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
        {tier ? "Modifier le Palier" : "Nouveau Palier"}
      </StyledDialogTitle>
      <form onSubmit={onSubmit} noValidate>
        <DialogContent sx={{ p: 3 }}>
          {(errorMessage || errors.form) && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {errorMessage || errors.form}
            </Alert>
          )}
          {successMessage && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMessage}
            </Alert>
          )}
          <Box display="flex" flexDirection="column" gap={3}>
            <TextField
              name="nom"
              label="Nom du palier"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.nom}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!errors.nom}
              helperText={errors.nom || "Ex: Bronze, Argent, Or"}
              required
              inputProps={{ maxLength: VALIDATION_RULES.nom.maxLength }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            />
            <TextField
              name="etoilesMin"
              label="Nombre minimum d'étoiles"
              type="number"
              fullWidth
              variant="outlined"
              value={formData.etoilesMin}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!errors.etoilesMin}
              helperText={
                errors.etoilesMin || "Nombre minimum d'étoiles pour atteindre ce palier"
              }
              required
              inputProps={{ 
                min: "0", 
                step: "1"
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            />
            <TextField
              name="description"
              label="Description (optionnel)"
              type="text"
              fullWidth
              variant="outlined"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!errors.description}
              helperText={
                errors.description || 
                `${formData.description.length}/${VALIDATION_RULES.description.maxLength} caractères`
              }
              inputProps={{ 
                maxLength: VALIDATION_RULES.description.maxLength 
              }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
            />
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
              textTransform: "none",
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
            disabled={isSubmitting}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              minWidth: 120,
              '&.Mui-disabled': {
                backgroundColor: theme.palette.action.disabledBackground,
                color: theme.palette.action.disabled
              }
            }}
          >
            {isSubmitting 
              ? "Traitement..." 
              : tier ? "Mettre à jour" : "Créer le palier"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

// Prop types validation
TierForm.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  tier: PropTypes.shape({
    id: PropTypes.string,
    nom: PropTypes.string,
    etoilesMin: PropTypes.number,
    description: PropTypes.string,
  }),
  successMessage: PropTypes.string,
  errorMessage: PropTypes.string,
};

export default React.memo(TierForm);
