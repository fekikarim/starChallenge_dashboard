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
  styled
} from '@mui/material';
import { 
  Person as PersonIcon, 
  EmojiEvents as ChallengeIcon,
  Score as ScoreIcon,
  Close as CloseIcon,
  Save as SaveIcon
} from '@mui/icons-material';
import { IconButton } from '@mui/material';
import api from '../utils/api';

// Styled components
const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: 12,
    width: '100%',
    maxWidth: 500,
    backgroundColor: theme.palette.background.paper,
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: theme.spacing(2, 3),
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.common.white,
  '& .MuiTypography-root': {
    fontWeight: 600,
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(3),
  '& .MuiFormControl-root': {
    marginBottom: theme.spacing(3),
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(2, 3),
  borderTop: `1px solid ${theme.palette.divider}`,
  justifyContent: 'space-between',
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
    <StyledDialog open={open} onClose={!loading ? handleClose : null}>
      <StyledDialogTitle>
        {participant ? 'Modifier le participant' : 'Ajouter un participant'}
        <IconButton 
          edge="end" 
          color="inherit" 
          onClick={handleClose} 
          disabled={loading}
          aria-label="fermer"
        >
          <CloseIcon />
        </IconButton>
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
        
        <StyledDialogActions>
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
        </StyledDialogActions>
      </form>
    </StyledDialog>
  );
};

export default ParticipantForm;