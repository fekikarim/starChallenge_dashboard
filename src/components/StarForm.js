import React, { useState, useEffect } from "react";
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
  styled,
} from "@mui/material";
import api from "../utils/api";

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

const StarForm = ({ open, handleClose, handleSubmit, star }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    utilisateurId: "",
    raison: "",
    total: "",
    dateAttribution: "",
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);

  // Format date to YYYY-MM-DD for the date input
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const usersRes = await api.get("/utilisateurs");
        setUsers(usersRes.data);
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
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
        utilisateurId: star.utilisateurId || "",
        raison: star.raison || "",
        total: star.total || "",
        dateAttribution: formatDate(star.dateAttribution),
      });
    } else {
      setFormData({
        utilisateurId: "",
        raison: "",
        total: "",
        dateAttribution: formatDate(new Date()),
      });
    }
    setErrors({});
  }, [star, open]);

  /**
   * Handles input changes with validation
   * @param {Object} e - Event object
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for number inputs
    if (name === "total") {
      // Only allow positive integers
      const numValue = value === "" ? "" : parseInt(value, 10);
      if (value !== "" && (isNaN(numValue) || numValue < 0)) {
        return; // Don't update if invalid number
      }
      setFormData(prev => ({
        ...prev,
        [name]: numValue === 0 ? "" : (numValue || "") // Prevent leading zeros
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error for the current field when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  /**
   * Validates the form data against database schema and business rules
   * @returns {boolean} true if validation passes, false otherwise
   */
  const validate = () => {
    const newErrors = {};
    const today = new Date();
    const selectedDate = formData.dateAttribution ? new Date(formData.dateAttribution) : null;

    // Validate utilisateurId - Required, must be a valid user ID
    if (!formData.utilisateurId.trim()) {
      newErrors.utilisateurId = "Sélectionnez un utilisateur";
    } else if (!/^[A-Z0-9-]+$/.test(formData.utilisateurId)) {
      newErrors.utilisateurId = "ID d'utilisateur invalide";
    }

    // Validate raison - Optional but has a max length of 255 characters
    if (formData.raison && formData.raison.length > 255) {
      newErrors.raison = "La raison ne doit pas dépasser 255 caractères";
    }

    // Validate total - Required, must be a positive integer
    if (formData.total === "" || isNaN(formData.total)) {
      newErrors.total = "Le nombre d'étoiles est requis";
    } else if (!Number.isInteger(Number(formData.total)) || Number(formData.total) <= 0) {
      newErrors.total = "Veuillez entrer un nombre entier positif";
    } else if (Number(formData.total) > 1000) {
      newErrors.total = "Le nombre d'étoiles ne peut pas dépasser 1000";
    }

    // Validate dateAttribution - Required, must be a valid date not in the future
    if (!formData.dateAttribution) {
      newErrors.dateAttribution = "La date d'attribution est requise";
    } else if (isNaN(selectedDate.getTime())) {
      newErrors.dateAttribution = "Date invalide";
    } else if (selectedDate > today) {
      newErrors.dateAttribution = "La date ne peut pas être dans le futur";
    } else if (selectedDate < new Date(today.getFullYear() - 1, today.getMonth(), today.getDate())) {
      newErrors.dateAttribution = "La date ne peut pas être antérieure à un an";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handles form submission with validation
   * @param {Event} e - Form submission event
   */
  const onSubmit = (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validate()) {
      // If validation fails, scroll to the first error
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.querySelector(`[name="${firstErrorField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }
      return;
    }

    // Prepare payload with proper data types and formatting
    const payload = {
      id: star?.id || `ETOILE_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      total: parseInt(formData.total, 10),
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      raison: formData.raison ? formData.raison.trim() : null, // Optional field
      utilisateurId: formData.utilisateurId.trim(),
    };

    console.log("[StarForm] Payload validé:", payload);
    
    // Reset form after successful submission if it's a new star
    const resetForm = !star;
    
    // Call the parent's handleSubmit with the payload
    handleSubmit(payload, resetForm);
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
        {star ? "Modifier l'étoile" : "Nouvelle étoile"}
      </StyledDialogTitle>

      <form onSubmit={onSubmit} noValidate>
        <DialogContent sx={{ p: 3 }}>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <FormControl fullWidth error={!!errors.utilisateurId}>
                <InputLabel id="user-select-label">Utilisateur</InputLabel>
                <Select
                  labelId="user-select-label"
                  name="utilisateurId"
                  value={formData.utilisateurId}
                  onChange={handleChange}
                  label="Utilisateur"
                  sx={{
                    "& .MuiOutlinedInput-root": {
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
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 1, display: "block" }}
                  >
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
                helperText={errors.raison || " "}

                sx={{
                  "& .MuiOutlinedInput-root": {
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
                helperText={errors.total || "Entrez un nombre positif"}

                inputProps={{
                  min: 1,
                  step: 1,
                  inputMode: 'numeric',
                  pattern: '[0-9]*'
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
                  "& .MuiOutlinedInput-root": {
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
                helperText={errors.dateAttribution || " "}
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  max: new Date().toISOString().split('T')[0] // Prevent future dates
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            </Box>
          )}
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
            sx={{
              textTransform: "none",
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
              textTransform: "none",
              px: 3,
              py: 1,
              borderRadius: 2,
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.15)",
              },
            }}
          >
            {star ? "Mettre à jour" : "Ajouter"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default StarForm;
