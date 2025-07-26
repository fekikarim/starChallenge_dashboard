import React, { useState, useEffect } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  useTheme,
  useMediaQuery,
  styled,
} from "@mui/material";
import {
  Close as CloseIcon,
  Save as SaveIcon,
  Person as PersonIcon,
  EmojiEvents as ChallengeIcon,
} from "@mui/icons-material";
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

const WinnerForm = ({ open, handleClose, handleSubmit, winner }) => {
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));
  const [formData, setFormData] = useState({
    utilisateurId: "",
    challengeId: "",
    classement: "",
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingData(true);
      try {
        const [usersRes, challengesRes] = await Promise.all([
          api.get("/utilisateurs"),
          api.get("/challenges"),
        ]);

        setUsers(usersRes.data);
        setChallenges(challengesRes.data);
      } catch (error) {
        console.error("Erreur lors du chargement des données :", error);
      } finally {
        setLoadingData(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (winner) {
      setFormData({
        utilisateurId: winner.utilisateurId || "",
        challengeId: winner.challengeId || "",
        classement: winner.classement || "",
      });
    } else {
      setFormData({
        utilisateurId: "",
        challengeId: "",
        classement: "",
      });
    }
    setErrors({});
  }, [winner]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId) newErrors.utilisateurId = "Utilisateur requis";
    if (!formData.challengeId) newErrors.challengeId = "Challenge requis";
    if (
      !formData.classement ||
      isNaN(formData.classement) ||
      Number(formData.classement) <= 0
    )
      newErrors.classement = "Classement numérique positif requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        id:
          winner?.id ||
          `GAGN_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        utilisateurId: formData.utilisateurId,
        challengeId: formData.challengeId,
        classement: parseInt(formData.classement, 10),
      };

      await handleSubmit(payload);
    } catch (error) {
      console.error("Erreur lors de la soumission du formulaire :", error);
    } finally {
      setLoading(false);
    }
  };

  const getRankingColor = (rank) => {
    switch (rank) {
      case 1:
        return "#FFD700";
      case 2:
        return "#C0C0C0";
      case 3:
        return "#CD7F32";
      default:
        return "#e0e0e0";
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
      <StyledDialogTitle sx={{ "& .MuiTypography-root": { fontWeight: 600 } }}>
        {winner ? "Modifier le gagnant" : "Ajouter un gagnant"}
      </StyledDialogTitle>

      <form onSubmit={onSubmit}>
        <DialogContent>
          {loadingData ? (
            <Box display="flex" justifyContent="center" my={4}>
              <CircularProgress size={32} />
            </Box>
          ) : (
            <>
              <FormControl
                fullWidth
                variant="outlined"
                error={!!errors.utilisateurId}
                sx={{ mb: 3 }}
              >
                <InputLabel id="utilisateur-label">Utilisateur *</InputLabel>
                <Select
                  labelId="utilisateur-label"
                  name="utilisateurId"
                  value={formData.utilisateurId}
                  onChange={handleChange}
                  label="Utilisateur *"
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 300,
                      },
                    },
                  }}
                >
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      <PersonIcon fontSize="small" />
                      <Box>
                        <Box fontWeight={500}>{user.nom}</Box>
                        <Box fontSize="0.8rem" color="text.secondary">
                          {user.email}
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.utilisateurId && (
                  <FormHelperText>{errors.utilisateurId}</FormHelperText>
                )}
              </FormControl>

              <FormControl
                fullWidth
                variant="outlined"
                error={!!errors.challengeId}
                sx={{ mb: 3 }}
              >
                <InputLabel id="challenge-label">Challenge *</InputLabel>
                <Select
                  labelId="challenge-label"
                  name="challengeId"
                  value={formData.challengeId}
                  onChange={handleChange}
                  label="Challenge *"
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
                      <ChallengeIcon fontSize="small" />
                      <Box>
                        <Box fontWeight={500}>{challenge.titre}</Box>
                        <Box fontSize="0.8rem" color="text.secondary">
                          {new Date(challenge.dateDebut).toLocaleDateString()} -{" "}
                          {new Date(challenge.dateFin).toLocaleDateString()}
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.challengeId && (
                  <FormHelperText>{errors.challengeId}</FormHelperText>
                )}
              </FormControl>

              <FormControl
                fullWidth
                variant="outlined"
                error={!!errors.classement}
              >
                <InputLabel id="classement-label">Classement *</InputLabel>
                <Select
                  labelId="classement-label"
                  name="classement"
                  value={formData.classement}
                  onChange={handleChange}
                  label="Classement *"
                  renderValue={(value) => (
                    <Box display="flex" alignItems="center">
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          borderRadius: "50%",
                          backgroundColor: getRankingColor(parseInt(value)),
                          mr: 1.5,
                          border: "1px solid rgba(0,0,0,0.1)",
                        }}
                      />
                      {`${value}${value === "1" ? "er" : "ème"} place`}
                    </Box>
                  )}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <MenuItem key={num} value={num}>
                      <Box display="flex" alignItems="center">
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            backgroundColor: getRankingColor(num),
                            mr: 1.5,
                            border: "1px solid rgba(0,0,0,0.1)",
                          }}
                        />
                        {`${num}${num === 1 ? "er" : "ème"} place`}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {errors.classement && (
                  <FormHelperText>{errors.classement}</FormHelperText>
                )}
              </FormControl>
            </>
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
            disabled={loading}
            variant="outlined"
            startIcon={<CloseIcon fontSize="small" />}
            sx={{
              borderColor: "divider",
              color: "text.secondary",
              "&:hover": {
                borderColor: "text.secondary",
                backgroundColor: "transparent",
              },
            }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <SaveIcon fontSize="small" />
              )
            }
            sx={{
              "&.Mui-disabled": {
                backgroundColor: "action.disabledBackground",
                color: "action.disabled",
              },
            }}
          >
            {winner ? "Enregistrer les modifications" : "Ajouter le gagnant"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default WinnerForm;
