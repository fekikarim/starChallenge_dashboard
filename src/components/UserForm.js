import React, { useState, useEffect } from "react";
import api from "../utils/api";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  IconButton,
  InputAdornment,
  FormHelperText,
  styled,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Alert,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";

// Styles personnalisés
const SubmitButton = styled(Button)(({ theme }) => ({
  backgroundColor: "#036955",
  color: "#fff",
  textTransform: "none",
  fontWeight: 500,
  padding: "8px 24px",
  borderRadius: 8,
  "&:hover": {
    backgroundColor: "#025546",
  },
  "&.Mui-disabled": {
    backgroundColor: "#e0e0e0",
  },
}));

const CancelButton = styled(Button)(({ theme }) => ({
  color: "#666",
  textTransform: "none",
  padding: "8px 16px",
  "&:hover": {
    backgroundColor: "rgba(0, 0, 0, 0.04)",
  },
}));

// Configuration des rôles autorisés
const ALLOWED_ROLES = ["admin", "utilisateur", "agent", "responsableRegionale"];

// Fonctions de validation
const validators = {
  nom: (value) => {
    if (!value || value.trim() === "") return "Le nom est requis";
    if (value.length < 2) return "Le nom doit contenir au moins 2 caractères";
    if (value.length > 100) return "Le nom ne peut pas dépasser 100 caractères";
    return "";
  },
  email: (value, isEditMode, currentEmail = '') => {
    if (!value) return "L'email est requis";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return "Format d'email invalide";
    if (value.length > 255) return "L'email ne peut pas dépasser 255 caractères";
    
    // En mode édition, on ne vérifie l'unicité que si l'email a changé
    if (isEditMode && value.toLowerCase() === currentEmail.toLowerCase()) {
      return "";
    }
    
    return "";
  },
  motDePasse: (value, isEditMode) => {
    if (isEditMode && (!value || value === "")) return "";
    if (!value || value === "") return "Le mot de passe est requis";
    if (value.length < 8) return "Le mot de passe doit contenir au moins 8 caractères";
    if (!/[A-Z]/.test(value)) return "Le mot de passe doit contenir au moins une majuscule";
    if (!/[a-z]/.test(value)) return "Le mot de passe doit contenir au moins une minuscule";
    if (!/[0-9]/.test(value)) return "Le mot de passe doit contenir au moins un chiffre";
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) 
      return "Le mot de passe doit contenir au moins un caractère spécial";
    return "";
  },
  role: (value) => {
    if (!value) return "Le rôle est requis";
    if (!ALLOWED_ROLES.includes(value)) return "Rôle invalide";
    return "";
  },
};

const UserForm = ({ open, handleClose, handleSubmit, user, error, loading, success }) => {
  const [formData, setFormData] = useState({
    nom: "",
    email: "",
    motDePasse: "",
    role: "utilisateur",
  });
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));
  
  // Réinitialiser le formulaire quand il s'ouvre
  useEffect(() => {
    if (open) {
      setServerError("");
      setTouched({});
      
      if (user) {
        setFormData({
          nom: user.nom || "",
          email: user.email || "",
          motDePasse: "",
          role: ALLOWED_ROLES.includes(user.role) ? user.role : "utilisateur",
        });
      } else {
        setFormData({
          nom: "",
          email: "",
          motDePasse: "",
          role: "utilisateur",
        });
      }
      setErrors({});
    }
  }, [open, user]);
  
  // Gérer les erreurs du serveur
  useEffect(() => {
    if (error) {
      setServerError(error);
    }
  }, [error]);
  
  // Réinitialiser le formulaire après une soumission réussie
  useEffect(() => {
    if (success) {
      setFormData({
        nom: "",
        email: "",
        motDePasse: "",
        role: "utilisateur",
      });
      setTouched({});
      setErrors({});
    }
  }, [success]);



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Valider le champ modifié uniquement s'il a déjà été touché
    if (touched[name]) {
      const error = validators[name] ? 
        validators[name](value, !!user) : "";
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
    
    // Effacer l'erreur serveur quand l'utilisateur modifie un champ
    if (serverError) {
      setServerError("");
    }
  };
  
  const handleBlur = (field) => (e) => {
    setTouched(prev => ({
      ...prev,
      [field]: true
    }));
    
    // Valider le champ lorsqu'il perd le focus
    const value = formData[field];
    const error = validators[field] ? 
      validators[field](value, !!user) : "";
      
    setErrors(prev => ({
      ...prev,
      [field]: error
    }));
  };

  // Vérifier si l'email existe déjà
  const checkEmailExists = async (email) => {
    try {
      // Si on est en mode édition, on inclut l'ID de l'utilisateur courant pour l'exclure de la vérification
      const url = user 
        ? `/utilisateurs/${user.id}/check-email?email=${encodeURIComponent(email)}`
        : `/utilisateurs/check-email?email=${encodeURIComponent(email)}`;
      
      const response = await api.get(url);
      return response.data.exists;
    } catch (error) {
      console.error("Erreur lors de la vérification de l'email:", error);
      // En cas d'erreur, on considère que l'email est valide pour ne pas bloquer l'utilisateur
      // La validation côté serveur interceptera l'erreur si nécessaire
      return false;
    }
  };

  // Validation complète du formulaire
  const validateForm = async () => {
    const newErrors = {};
    let isValid = true;
    
    // Valider tous les champs
    for (const field of Object.keys(formData)) {
      if (field === 'motDePasse' && user && !formData.motDePasse) {
        // Ne pas valider le mot de passe vide en mode édition
        continue;
      }
      
      if (validators[field]) {
        // Pour l'email, on passe l'email actuel en mode édition
        const currentEmail = user ? user.email : '';
        const error = field === 'email' 
          ? validators[field](formData[field], !!user, currentEmail)
          : validators[field](formData[field], !!user);
          
        if (error) {
          newErrors[field] = error;
          isValid = false;
        } else if (field === 'email' && formData[field] !== currentEmail) {
          // Vérifier l'unicité de l'email uniquement s'il a changé
          const emailExists = await checkEmailExists(formData[field]);
          if (emailExists) {
            newErrors.email = "Cet email est déjà utilisé par un autre utilisateur";
            isValid = false;
          }
        }
      }
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    // Marquer tous les champs comme touchés pour afficher les erreurs
    const newTouched = {};
    Object.keys(formData).forEach(field => {
      newTouched[field] = true;
    });
    setTouched(newTouched);
    
    // Valider le formulaire
    if (!(await validateForm())) {
      return;
    }
    
    // Préparer les données à envoyer
    const userData = {
      nom: formData.nom.trim(),
      email: formData.email.trim().toLowerCase(),
      role: formData.role,
    };
    
    // Ajouter l'ID pour la mise à jour
    if (user) {
      userData.id = user.id;
    } else {
      // Pour une création, générer un ID
      userData.id = `USR-${Date.now().toString().slice(-6)}`;
    }
    
    // Ajouter le mot de passe uniquement s'il est fourni et non vide
    if (formData.motDePasse && formData.motDePasse.trim() !== "") {
      userData.motDePasse = formData.motDePasse;
    } else if (!user) {
      // Le mot de passe est obligatoire pour une création
      setErrors(prev => ({
        ...prev,
        motDePasse: "Le mot de passe est requis"
      }));
      return;
    }
    
    // Appeler la fonction de soumission
    handleSubmit(userData);
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };
  
  // Vérifier si le formulaire est valide
  const isFormValid = () => {
    // Vérifier s'il y a des erreurs
    const hasErrors = Object.values(errors).some(error => error !== "");
    
    // Vérifier si tous les champs obligatoires sont remplis
    const requiredFields = ['nom', 'email', 'role'];
    const allRequiredFilled = requiredFields.every(
      field => formData[field] && formData[field].trim() !== ""
    );
    
    // Pour une création, vérifier que le mot de passe est fourni
    const isPasswordValid = user ? true : (formData.motDePasse && formData.motDePasse.trim() !== "");
    
    return !hasErrors && allRequiredFilled && isPasswordValid;
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      fullScreen={fullScreen}
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: theme.shadows[5],
          [theme.breakpoints.down('sm')]: {
            margin: '16px',
            width: 'calc(100% - 32px)',
          },
        },
      }}
      aria-labelledby="user-form-dialog-title"
    >
      <DialogTitle id="user-form-dialog-title">
        {user ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}
      </DialogTitle>

      {serverError && (
        <Alert 
          severity="error" 
          sx={{ 
            mx: 3, 
            mt: 2,
            '& .MuiAlert-message': {
              display: 'flex',
              alignItems: 'center',
            },
            '& .MuiAlert-icon': {
              alignItems: 'center',
            },
          }}
          iconMapping={{
            error: <ErrorIcon fontSize="inherit" />
          }}
        >
          {serverError}
        </Alert>
      )}
      
      {success && (
        <Alert 
          severity="success" 
          sx={{ 
            mx: 3, 
            mt: 2,
            '& .MuiAlert-message': {
              display: 'flex',
              alignItems: 'center',
            },
          }}
          iconMapping={{
            success: <CheckCircleIcon fontSize="inherit" />
          }}
        >
          {user ? "Utilisateur mis à jour avec succès" : "Utilisateur créé avec succès"}
        </Alert>
      )}
      
      <form onSubmit={onSubmit} noValidate>
        <DialogContent dividers sx={{ pt: 2 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <TextField
              margin="dense"
              id="nom"
              name="nom"
              label="Nom complet"
              type="text"
              fullWidth
              variant="outlined"
              value={formData.nom}
              onChange={handleChange}
              onBlur={handleBlur('nom')}
              error={!!errors.nom && touched.nom}
              helperText={touched.nom ? errors.nom : " "}
              required
              inputProps={{
                maxLength: 255,
              }}
              FormHelperTextProps={{
                component: 'div',
              }}
            />

            <TextField
              margin="dense"
              id="email"
              name="email"
              label="Adresse email"
              type="email"
              fullWidth
              variant="outlined"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur('email')}
              error={!!errors.email && touched.email}
              helperText={touched.email ? errors.email : " "}
              disabled={loading || !!user}
              inputProps={{
                maxLength: 255,
                autoComplete: "username",
              }}
              FormHelperTextProps={{
                component: 'div',
              }}
            />

            <FormControl 
              fullWidth 
              variant="outlined"
              margin="dense"
              error={!!errors.motDePasse && touched.motDePasse}
            >
              <TextField
                id="motDePasse"
                name="motDePasse"
                label={user ? "Nouveau mot de passe (laisser vide pour ne pas modifier)" : "Mot de passe"}
                type={showPassword ? "text" : "password"}
                fullWidth
                variant="outlined"
                value={formData.motDePasse}
                onChange={handleChange}
                onBlur={handleBlur('motDePasse')}
                disabled={loading}
                inputProps={{
                  autoComplete: user ? "new-password" : "new-password",
                  minLength: 8,
                  maxLength: 100,
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <FormHelperText component="div">
                {touched.motDePasse ? errors.motDePasse : 
                 user ? "Laisser vide pour conserver le mot de passe actuel" : 
                 "Doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial"}
              </FormHelperText>
            </FormControl>

            <FormControl
              fullWidth
              variant="outlined"
              margin="dense"
              error={!!errors.role && touched.role}
            >
              <InputLabel id="role-label">Rôle *</InputLabel>
              <Select
                labelId="role-label"
                name="role"
                value={formData.role}
                onChange={handleChange}
                label="Rôle"
                required
              >
                <MenuItem value="admin">
                  <Box display="flex" alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: 'primary.main',
                        mr: 1.5,
                      }}
                    />
                    <span>Administrateur</span>
                  </Box>
                </MenuItem>
                <MenuItem value="utilisateur">
                  <Box display="flex" alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: 'success.main',
                        mr: 1.5,
                      }}
                    />
                    <span>Utilisateur</span>
                  </Box>
                </MenuItem>
                <MenuItem value="agent">
                  <Box display="flex" alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: '#acd307',
                        mr: 1.5,
                      }}
                    />
                    <span>Agent</span>
                  </Box>
                </MenuItem>
                <MenuItem value="responsableRegionale">
                  <Box display="flex" alignItems="center">
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: 'warning.main',
                        mr: 1.5,
                      }}
                    />
                    <span>Responsable Régionale</span>
                  </Box>
                </MenuItem>
              </Select>
              {errors.role && <FormHelperText component="div">{errors.role}</FormHelperText>}
            </FormControl>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 2, gap: 1 }}>
          <CancelButton 
            onClick={handleClose}
            disabled={loading}
          >
            Annuler
          </CancelButton>
          <SubmitButton 
            type="submit" 
            variant="contained"
            disabled={!isFormValid() || loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {loading ? (user ? "Mise à jour..." : "Création...") : (user ? "Mettre à jour" : "Ajouter")}
          </SubmitButton>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default UserForm;
