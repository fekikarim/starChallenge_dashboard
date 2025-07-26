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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "total"
          ? value === ""
            ? ""
            : parseInt(value, 10) || ""
          : value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId.trim())
      newErrors.utilisateurId = "Sélectionnez un utilisateur";
    if (!formData.raison.trim()) newErrors.raison = "La raison est requise";
    if (formData.total === "" || isNaN(formData.total) || formData.total <= 0) {
      newErrors.total = "Veuillez entrer un nombre positif";
    }
    if (!formData.dateAttribution)
      newErrors.dateAttribution = "La date est requise";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      id:
        star?.id || `ETOILE_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      total: parseInt(formData.total, 10),
      dateAttribution: new Date(formData.dateAttribution).toISOString(),
      raison: formData.raison.trim(),
      utilisateurId: formData.utilisateurId,
    };

    console.log("[StarForm] Payload envoyé:", payload);
    handleSubmit(payload);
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

      <form onSubmit={onSubmit}>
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
                required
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
                required
                inputProps={{
                  min: "1",
                  step: "1",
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
                required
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
