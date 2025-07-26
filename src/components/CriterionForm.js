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

const CriterionForm = ({ open, handleClose, handleSubmit, criterion }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));
  const [formData, setFormData] = useState({
    nom: "",
    poids: "",
    challengeId: "",
  });
  const [errors, setErrors] = useState({});
  const [challenges, setChallenges] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchChallenges = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/challenges");
        setChallenges(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des challenges :", error);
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
        nom: criterion.nom || "",
        poids: criterion.poids || "",
        challengeId: criterion.challengeId || "",
      });
    } else {
      setFormData({
        nom: "",
        poids: "",
        challengeId: "",
      });
    }
    setErrors({});
  }, [criterion, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "poids"
          ? value === ""
            ? ""
            : parseFloat(value) || ""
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
    if (!formData.nom.trim()) newErrors.nom = "Le nom est requis";
    if (formData.poids === "" || isNaN(formData.poids) || formData.poids <= 0) {
      newErrors.poids = "Veuillez entrer un poids valide (nombre positif)";
    }
    if (!formData.challengeId)
      newErrors.challengeId = "Veuillez sélectionner un challenge";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      id:
        criterion?.id ||
        `CRIT_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      nom: formData.nom.trim(),
      poids: parseFloat(formData.poids),
      challengeId: formData.challengeId,
    };

    console.log("[CriterionForm] Payload envoyé:", payload);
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
      <StyledDialogTitle sx={{ "& .MuiTypography-root": { fontWeight: 600 } }}>
        {criterion ? "Modifier le critère" : "Ajouter un critère"}
      </StyledDialogTitle>

      <form onSubmit={handleFormSubmit}>
        <DialogContent sx={{ p: 3 }}>
          {isLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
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
                helperText={errors.nom || " "}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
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
                helperText={
                  errors.poids ||
                  "Le poids influence l'importance de ce critère dans l'évaluation"
                }
                required
                inputProps={{
                  step: "0.1",
                  min: "0.1",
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
                  "& .MuiOutlinedInput-root": {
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
                  "& .MuiOutlinedInput-root": {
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
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ mt: 0.5, ml: 1.5, display: "block" }}
                  >
                    {errors.challengeId}
                  </Typography>
                )}
              </FormControl>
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
            disabled={isLoading}
            sx={{
              textTransform: "none",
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
              "Mettre à jour"
            ) : (
              "Créer le critère"
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CriterionForm;
