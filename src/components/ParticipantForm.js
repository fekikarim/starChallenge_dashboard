import React, { useState, useEffect } from 'react';
import { 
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
  Box,
  Typography,
  CircularProgress,
  InputAdornment,
  styled,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { 
  Person as PersonIcon, 
  EmojiEvents as ChallengeIcon,
  Score as ScoreIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import api from '../utils/api';

// Styles personnalisés
const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  padding: theme.spacing(2, 3),
  "& .MuiTypography-root": {
    fontWeight: 600,
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(3),
  '& .MuiFormControl-root': {
    marginBottom: theme.spacing(3),
  },
}));

const StyledButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  borderRadius: 8,
  padding: theme.spacing(1, 3),
  fontWeight: 600,
  '&.MuiButton-contained': {
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.1)',
    '&:hover': {
      boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
    },
  },
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 8,
  },
  '& .MuiInputLabel-root': {
    color: theme.palette.text.secondary,
  },
}));

const StyledSelect = styled(Select)(({ theme }) => ({
  '& .MuiSelect-select': {
    display: 'flex',
    alignItems: 'center',
  },
}));

const ParticipantForm = ({ open, handleClose, handleSubmit, participant }) => {
  const [loading, setLoading] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("md"));
  const [formData, setFormData] = useState({
    utilisateurId: '',
    challengeId: '',
    scoreTotal: ''
  });
  const [errors, setErrors] = useState({});
  const [users, setUsers] = useState([]);
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [usersRes, challengesRes] = await Promise.all([
          api.get('/utilisateurs'),
          api.get('/challenges')
        ]);
        setUsers(usersRes.data);
        setChallenges(challengesRes.data);
      } catch (error) {
        console.error('Erreur lors du chargement des données :', error);
      } finally {
        setLoading(false);
      }
    };

    if (open) {
      fetchData();
    }
  }, [open]);

  useEffect(() => {
    if (participant) {
      setFormData({
        utilisateurId: participant.utilisateurId || '',
        challengeId: participant.challengeId || '',
        scoreTotal: participant.scoreTotal !== undefined ? participant.scoreTotal : 0
      });
    } else {
      setFormData({
        utilisateurId: '',
        challengeId: '',
        scoreTotal: 0
      });
    }
    setErrors({});
  }, [participant]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.utilisateurId) newErrors.utilisateurId = 'Utilisateur requis';
    if (!formData.challengeId) newErrors.challengeId = 'Challenge requis';
    if (!participant && (formData.scoreTotal !== 0 && formData.scoreTotal !== '0')) formData.scoreTotal = 0;
    if (participant && (formData.scoreTotal === '' || isNaN(formData.scoreTotal))) newErrors.scoreTotal = 'Score total requis (nombre)';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      const payload = {
        id: participant?.id || `PART_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
        utilisateurId: formData.utilisateurId,
        challengeId: formData.challengeId,
        scoreTotal: participant ? parseFloat(formData.scoreTotal) : 0
      };
      
      await handleSubmit(payload);
    } catch (error) {
      console.error('Erreur lors de la soumission du formulaire :', error);
    } finally {
      setLoading(false);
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
        {participant ? "Modifier le participant" : "Ajouter un participant"}
      </StyledDialogTitle>
      
      <form onSubmit={onSubmit}>
        <StyledDialogContent>
          {loading && !participant ? (
            <Box display="flex" justifyContent="center" my={4}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <FormControl fullWidth error={!!errors.utilisateurId}>
                <InputLabel id="user-select-label">Utilisateur</InputLabel>
                <StyledSelect
                  labelId="user-select-label"
                  name="utilisateurId"
                  value={formData.utilisateurId}
                  onChange={handleChange}
                  required
                  startAdornment={
                    <InputAdornment position="start">
                      <PersonIcon color="action" />
                    </InputAdornment>
                  }
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 250,
                      },
                    },
                  }}
                >
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      <Box display="flex" alignItems="center">
                        <PersonIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{user.nom}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </StyledSelect>
                {errors.utilisateurId && (
                  <Typography variant="caption" color="error">
                    {errors.utilisateurId}
                  </Typography>
                )}
              </FormControl>

              <FormControl fullWidth error={!!errors.challengeId}>
                <InputLabel id="challenge-select-label">Challenge</InputLabel>
                <StyledSelect
                  labelId="challenge-select-label"
                  name="challengeId"
                  value={formData.challengeId}
                  onChange={handleChange}
                  required
                  startAdornment={
                    <InputAdornment position="start">
                      <ChallengeIcon color="action" />
                    </InputAdornment>
                  }
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 250,
                      },
                    },
                  }}
                >
                  {challenges.map((challenge) => (
                    <MenuItem key={challenge.id} value={challenge.id}>
                      <Box display="flex" alignItems="center">
                        <ChallengeIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        <Box>
                          <Typography variant="body1">{challenge.nom}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {challenge.statut}
                          </Typography>
                        </Box>
                      </Box>
                    </MenuItem>
                  ))}
                </StyledSelect>
                {errors.challengeId && (
                  <Typography variant="caption" color="error">
                    {errors.challengeId}
                  </Typography>
                )}
              </FormControl>

              {participant && (
                <StyledTextField
                  fullWidth
                  label="Score total"
                  name="scoreTotal"
                  type="number"
                  value={formData.scoreTotal}
                  onChange={handleChange}
                  error={!!errors.scoreTotal}
                  helperText={errors.scoreTotal}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScoreIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  inputProps={{
                    min: 0,
                    step: 0.01,
                  }}
                />
              )}
              
              {!participant && (
                <Box 
                  sx={{
                    p: 2,
                    bgcolor: 'action.hover',
                    borderRadius: 1,
                    border: '1px dashed',
                    borderColor: 'divider',
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="body2" color="textSecondary">
                    Le score sera initialisé à 0 lors de la création
                  </Typography>
                </Box>
              )}
            </>
          )}
        </StyledDialogContent>
        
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
          <StyledButton 
            onClick={handleClose} 
            disabled={loading}
            color="inherit"
          >
            Annuler
          </StyledButton>
          <StyledButton
            type="submit"
            variant="contained"
            color="primary"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
          >
            {participant ? 'Mettre à jour' : 'Créer'}
          </StyledButton>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ParticipantForm;