import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../auth/authProvider';
import api from '../utils/api';
import { 
  TextField, 
  Button, 
  Container, 
  Typography, 
  Box, 
  Paper,
  InputAdornment,
  IconButton,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { Visibility, VisibilityOff, Brightness4, Brightness7 } from '@mui/icons-material';
import { useTheme as useAppTheme } from '../context/ThemeContext';

const logoLight = process.env.PUBLIC_URL + '/assets/logo-light.svg';
const logoDark = process.env.PUBLIC_URL + '/assets/logo-dark.svg';

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  maxWidth: 450,
  margin: '0 auto',
  borderRadius: 12,
  boxShadow: theme.shadows[3],
  position: 'relative',
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(3),
    boxShadow: 'none',
    width: '100%',
  },
}));

const ThemeToggleButton = styled(IconButton)({
  position: 'absolute',
  top: 16,
  right: 16,
});

const StyledForm = styled('form')({
  width: '100%',
  marginTop: (theme) => theme.spacing(3),
});

const SubmitButton = styled(Button)(({ theme }) => ({
  margin: theme.spacing(3, 0, 2),
  padding: theme.spacing(1.5),
  borderRadius: 8,
  fontWeight: 600,
  textTransform: 'none',
  fontSize: '1rem',
}));

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const { darkMode, toggleTheme } = useAppTheme();
  const theme = useTheme();
  const navigate = useNavigate();

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const response = await api.post('/utilisateurs/login', { 
        email, 
        motDePasse: password 
      });
      
      const success = await login(response.data.token);
      if (success) {
        navigate('/');
      } else {
        setError('Erreur lors de la connexion. Veuillez réessayer.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Email ou mot de passe invalide');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.palette.mode === 'dark' 
          ? 'linear-gradient(135deg, #1a1a1a 0%, #2c3e50 100%)' 
          : 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
        p: 2,
      }}
    >
      <Container component="main" maxWidth="xs">
        <StyledPaper elevation={3}>
          <ThemeToggleButton 
            onClick={toggleTheme} 
            color="inherit"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Brightness7 /> : <Brightness4 />}
          </ThemeToggleButton>
          <Box
            component="img"
            src={darkMode ? logoDark : logoLight}
            alt="STAR Challenge Logo"
            sx={{
              height: 80,
              width: 'auto',
              mb: 3,
              maxWidth: '100%',
              objectFit: 'contain',
              transition: 'opacity 0.3s ease-in-out',
              '&:hover': {
                opacity: 0.9,
              },
            }}
          />
          
          <Typography 
            component="h1" 
            variant="h4" 
            sx={{
              fontWeight: 700,
              color: theme.palette.primary.main,
              mb: 1,
            }}
          >
            STAR Challenge
          </Typography>
          
          <Typography 
            variant="subtitle1" 
            color="textSecondary"
            sx={{ mb: 4 }}
          >
            Tableau de bord d'administration
          </Typography>
          
          <StyledForm onSubmit={handleSubmit}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Adresse email"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              variant="outlined"
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
            
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              variant="outlined"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      onMouseDown={handleMouseDownPassword}
                      edge="end"
                      size="large"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            {error && (
              <Typography 
                color="error" 
                variant="body2"
                sx={{ mt: 1, textAlign: 'center' }}
              >
                {error}
              </Typography>
            )}
            
            <SubmitButton
              type="submit"
              fullWidth
              variant="contained"
              color="primary"
              disabled={isLoading}
              size="large"
            >
              {isLoading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Se connecter'
              )}
            </SubmitButton>
          </StyledForm>
          
          <Box mt={2} textAlign="center">
            <Typography 
              variant="body2" 
              color="textSecondary"
              sx={{ fontSize: '0.8rem' }}
            >
              © {new Date().getFullYear()} STAR Challenge. Tous droits réservés.
            </Typography>
          </Box>
        </StyledPaper>
      </Container>
    </Box>
  );
}

export default Login;