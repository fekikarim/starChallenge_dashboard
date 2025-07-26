import React, { useState, useEffect } from "react";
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
} from "@mui/material";
// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

const TierForm = ({ open, handleClose, handleSubmit, tier }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const [formData, setFormData] = useState({
    nom: "",
    etoilesMin: "",
    description: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (tier) {
      setFormData({
        nom: tier.nom || "",
        etoilesMin: tier.etoilesMin || "",
        description: tier.description || "",
      });
    } else {
      setFormData({
        nom: "",
        etoilesMin: "",
        description: "",
      });
    }
    setErrors({});
  }, [tier, open]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.nom) newErrors.nom = "Nom requis";
    if (
      !formData.etoilesMin ||
      isNaN(formData.etoilesMin) ||
      Number(formData.etoilesMin) <= 0
    )
      newErrors.etoilesMin = "Nombre d'étoiles numérique positif requis";
    if (!formData.description) newErrors.description = "Description requise";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = {
      id:
        tier && tier.id
          ? tier.id
          : `PALIER_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom,
      etoilesMin: parseInt(formData.etoilesMin, 10),
      description: formData.description,
    };
    console.log("[TierForm] Payload envoyé:", payload);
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
        {tier ? "Modifier le Palier" : "Nouveau Palier"}
      </StyledDialogTitle>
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
              helperText={errors.nom || "Le nom du palier"}
              required
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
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
              helperText={
                errors.etoilesMin || "Nombre d'étoiles requis pour ce palier"
              }
              required
              inputProps={{ min: "1", step: "1" }}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: 2 } }}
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
              helperText={errors.description || "Description du palier"}
              required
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
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              minWidth: 120,
            }}
          >
            {tier ? "Mettre à jour" : "Créer le palier"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TierForm;
