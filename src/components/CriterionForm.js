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
  Alert,
  Snackbar,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../utils/api";
import { useCallback } from "react";

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

// Validation schema using Yup
const validationSchema = Yup.object().shape({
  nom: Yup.string()
    .required("Le nom du critère est requis")
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .max(100, "Le nom ne peut pas dépasser 100 caractères"),
  poids: Yup.number()
    .typeError("Le poids doit être un nombre")
    .required("Le poids est requis")
    .positive("Le poids doit être un nombre positif")
    .max(1000, "Le poids ne peut pas dépasser 1000"),
  challengeId: Yup.string().required("Veuillez sélectionner un challenge"),
  type: Yup.string().optional(),
});

const CriterionForm = ({ open, handleClose, handleSubmit, criterion }) => {
  const theme = useTheme();
  // Remove unused fullScreen variable
  useMediaQuery(theme.breakpoints.down("md"));
  const [challenges, setChallenges] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleFormSubmit = useCallback(async (values, { setSubmitting, resetForm }) => {
    try {
      const payload = {
        id: criterion?.id || `CRIT_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        nom: values.nom.trim(),
        poids: parseFloat(values.poids),
        challengeId: values.challengeId,
        type: values.type || null,
      };

      console.log("[CriterionForm] Payload envoyé:", payload);
      await handleSubmit(payload);
      setSubmitSuccess(true);
      resetForm();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la soumission du formulaire:", error);
      setSubmitError("Une erreur est survenue lors de l'enregistrement du critère.");
    } finally {
      setSubmitting(false);
    }
  }, [criterion, handleSubmit, handleClose]);

  const formik = useFormik({
    initialValues: {
      nom: "",
      poids: "",
      challengeId: "",
      type: "",
    },
    validationSchema,
    onSubmit: handleFormSubmit,
  });

  // Memoize the form initialization logic
  const initializeForm = useCallback(() => {
    if (criterion) {
      return {
        nom: criterion.nom || "",
        poids: criterion.poids?.toString() || "",
        challengeId: criterion.challengeId || "",
        type: criterion.type || "",
      };
    }
    return {
      nom: "",
      poids: "",
      challengeId: "",
      type: "",
    };
  }, [criterion]);

  // Separate effect for fetching challenges
  useEffect(() => {
    if (!open) return;
    
    const fetchChallenges = async () => {
      setIsLoading(true);
      try {
        const response = await api.get("/challenges");
        setChallenges(response.data);
      } catch (error) {
        console.error("Erreur lors de la récupération des challenges :", error);
        setSubmitError("Impossible de charger la liste des challenges");
      } finally {
        setIsLoading(false);
      }
    };

    fetchChallenges();
  }, [open]);

  // Separate effect for form initialization
  useEffect(() => {
    if (!open) return;
    
    const initialValues = initializeForm();
    formik.setValues(initialValues);
    
    // We can safely disable the eslint warning here because we know what we're doing
    // and adding formik to the dependency array would cause an infinite loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, criterion, initializeForm]);

  const handleCloseSnackbar = () => {
    setSubmitError(null);
    setSubmitSuccess(false);
  };

  return (
    <>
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

        <form onSubmit={formik.handleSubmit}>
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
                  value={formik.values.nom}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.nom && Boolean(formik.errors.nom)}
                  helperText={
                    (formik.touched.nom && formik.errors.nom) || " "
                  }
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
                  value={formik.values.poids}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.poids && Boolean(formik.errors.poids)}
                  helperText={
                    (formik.touched.poids && formik.errors.poids) ||
                    "Le poids influence l'importance de ce critère dans l'évaluation"
                  }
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
                  error={formik.touched.challengeId && Boolean(formik.errors.challengeId)}
                >
                  <InputLabel id="challenge-select-label">Challenge</InputLabel>
                  <Select
                    labelId="challenge-select-label"
                    id="challengeId"
                    name="challengeId"
                    value={formik.values.challengeId}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    label="Challenge"
                    sx={{
                      borderRadius: 2,
                      textAlign: "left",
                    }}
                  >
                    <MenuItem value="">
                      <em>Sélectionner un challenge</em>
                    </MenuItem>
                    {challenges.map((challenge) => (
                      <MenuItem key={challenge.id} value={challenge.id}>
                        {challenge.nom}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.challengeId && formik.errors.challengeId && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ display: "block", mt: 1, ml: 2 }}
                    >
                      {formik.errors.challengeId}
                    </Typography>
                  )}
                </FormControl>

                <FormControl
                  fullWidth
                  variant="outlined"
                  error={formik.touched.type && Boolean(formik.errors.type)}
                >
                  <InputLabel id="type-select-label">Type de critère</InputLabel>
                  <Select
                    labelId="type-select-label"
                    id="type"
                    name="type"
                    value={formik.values.type}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    label="Type de critère"
                    sx={{
                      borderRadius: 2,
                      textAlign: "left",
                    }}
                  >
                    <MenuItem value="">
                      <em>Sélectionner un type</em>
                    </MenuItem>
                    <MenuItem value="quantitatif">Quantitatif</MenuItem>
                    <MenuItem value="qualitatif">Qualitatif</MenuItem>
                    <MenuItem value="binaire">Binaire</MenuItem>
                    <MenuItem value="ordinal">Ordinal</MenuItem>
                  </Select>
                  {formik.touched.type && formik.errors.type && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ display: "block", mt: 1, ml: 2 }}
                    >
                      {formik.errors.type}
                    </Typography>
                  )}
                </FormControl>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 3, pt: 0 }}>
            <Button
              onClick={handleClose}
              disabled={formik.isSubmitting}
              sx={{
                color: theme.palette.text.secondary,
                "&:hover": {
                  backgroundColor: theme.palette.action.hover,
                },
              }}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={formik.isSubmitting || !formik.dirty || !formik.isValid}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 3,
                py: 1,
                fontWeight: 600,
                minWidth: 120,
              }}
              startIcon={formik.isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
            >
              {formik.isSubmitting
                ? "Traitement..."
                : criterion
                  ? "Mettre à jour"
                  : "Ajouter"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Error Snackbar */}
      <Snackbar
        open={Boolean(submitError)}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {submitError}
        </Alert>
      </Snackbar>

      {/* Success Snackbar */}
      <Snackbar
        open={submitSuccess}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {criterion ? "Critère mis à jour avec succès !" : "Critère ajouté avec succès !"}
        </Alert>
      </Snackbar>
    </>
  );
};

export default CriterionForm;
