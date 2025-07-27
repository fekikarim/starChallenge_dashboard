import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../auth/authProvider';
import { 
  Box, 
  AppBar, 
  Toolbar, 
  IconButton, 
  Typography, 
  Avatar, 
  Menu, 
  MenuItem, 
  Divider, 
  ListItemIcon, 
  ListItemText,
  Tooltip,
  useScrollTrigger,
  Slide,
  alpha,
  useTheme
} from '@mui/material';
import { 
  Menu as MenuIcon,
  Search as SearchIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';
import Sidebar from './Sidebar';

// Hide on scroll behavior
function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

const Layout = () => {
  const { user } = React.useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const theme = useTheme();
  const appBarRef = useRef(null);

  const pageTitles = {
    '/': 'Tableau de bord',
    '/utilisateurs': 'Utilisateurs',
    '/challenges': 'Défis',
    '/criteres': 'Critères',
    '/participants': 'Participants',
    '/gagnants': 'Gagnants',
    '/performances': 'Performances',
    '/etoiles': 'Étoiles',
    '/paliers': 'Paliers',
    '/recompenses': 'Récompenses',
  };

  const currentTitle = pageTitles[location.pathname] || 'Tableau de bord';

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    document.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  // Effet pour gérer le style overflow du body de manière plus robuste
  useEffect(() => {
    // Ne rien faire côté serveur
    if (typeof window === 'undefined') return;
    
    // Fonction pour gérer le style du body
    const updateBodyStyle = (isOpen) => {
      if (isOpen && window.innerWidth < 600) {
        // Si le menu est ouvert sur mobile, on empêche le scroll du body
        document.body.style.overflow = 'hidden';
        // On ajoute une classe pour faciliter le débogage
        document.body.classList.add('menu-open-no-scroll');
      } else {
        // Sinon, on laisse le navigateur gérer le scroll
        document.body.style.overflow = '';
        document.body.classList.remove('menu-open-no-scroll');
      }
    };
    
    // Mettre à jour le style initial
    updateBodyStyle(mobileOpen);
    
    // Nettoyer lors du démontage
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open-no-scroll');
    };
  }, [mobileOpen]);

  const handleDrawerToggle = useCallback(() => {
    setMobileOpen(prev => !prev);
  }, []);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar 
        mobileOpen={mobileOpen} 
        onDrawerToggle={handleDrawerToggle} 
      />
      
      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          transition: theme.transitions.create(['margin', 'width'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {/* Header */}
        <HideOnScroll>
          <AppBar 
            position="fixed" 
            elevation={scrolled ? 4 : 0}
            sx={{
              width: { sm: `calc(100% - 280px)` },
              ml: { sm: `280px` },
              backgroundColor: 'background.paper',
              color: 'text.primary',
              borderBottom: `1px solid ${theme.palette.divider}`,
              backdropFilter: 'blur(8px)',
              background: scrolled 
                ? alpha(theme.palette.background.paper, 0.8) 
                : 'background.paper',
              transition: 'all 0.3s ease',
            }}
            ref={appBarRef}
          >
            <Toolbar 
              sx={{ 
                minHeight: 64,
                px: { xs: 2, sm: 3 },
                justifyContent: 'space-between',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="start"
                  onClick={handleDrawerToggle}
                  sx={{ 
                    mr: 2,
                    display: { sm: 'none' },
                    color: 'text.primary',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    },
                  }}
                >
                  <MenuIcon />
                </IconButton>
                <Typography 
                  variant="h6" 
                  noWrap 
                  component="div" 
                  sx={{ 
                    fontWeight: 700,
                    fontSize: '1.25rem',
                    background: 'linear-gradient(90deg, #036955, #acd307)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {currentTitle}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Tooltip title="Rechercher">
                  <IconButton
                    size="large"
                    aria-label="search"
                    color="inherit"
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        color: 'primary.main',
                      },
                    }}
                  >
                    <SearchIcon />
                  </IconButton>
                </Tooltip>
                
                <Tooltip title="Notifications">
                  <IconButton
                    size="large"
                    aria-label="show notifications"
                    color="inherit"
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        color: 'primary.main',
                      },
                    }}
                  >
                    <NotificationsIcon />
                  </IconButton>
                </Tooltip>
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Box
                    onClick={handleMenuOpen}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      p: 1,
                      borderRadius: 2,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      },
                      userSelect: 'none',
                      WebkitTapHighlightColor: 'transparent',
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        mr: { xs: 0, sm: 1.5 },
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        flexShrink: 0,
                      }}
                    >
                      {user.nom.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ 
                      display: { xs: 'none', sm: 'block' },
                      mr: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      <Typography variant="subtitle2" sx={{ 
                        fontWeight: 600, 
                        lineHeight: 1.2,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {user.nom.charAt(0).toUpperCase() + user.nom.slice(1)}
                      </Typography>
                      <Typography 
                        variant="caption" 
                        color="text.secondary"
                        sx={{
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                      </Typography>
                    </Box>
                    <Box sx={{ 
                      display: { xs: 'none', sm: 'flex' },
                      alignItems: 'center',
                      ml: 0.5
                    }}>
                      {anchorEl ? <ChevronLeftIcon /> : <ChevronRightIcon />}
                    </Box>
                  </Box>
                </Box>
              </Box>
              
              {/* User Menu */}
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                onClick={(e) => {
                  // Ne pas fermer le menu si on clique sur un sous-élément
                  if (e.target.closest('.MuiMenuItem-root, .MuiListItemIcon-root, .MuiTypography-root')) {
                    return;
                  }
                  handleMenuClose();
                }}
                transitionDuration={0}
                disableScrollLock={false}
                disablePortal={false}
                disableAutoFocusItem={false}
                disableAutoFocus={false}
                disableEnforceFocus={false}
                MenuListProps={{
                  'aria-labelledby': 'user-menu-button',
                  sx: {
                    p: 1,
                  },
                }}
                PaperProps={{
                  elevation: 4,
                  sx: {
                    overflow: 'visible',
                    mt: 1.5,
                    minWidth: 200,
                    borderRadius: 2,
                    '& .MuiAvatar-root': {
                      width: 32,
                      height: 32,
                      ml: -0.5,
                      mr: 1,
                    },
                    '&:before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      bgcolor: 'background.paper',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                      borderTop: '1px solid',
                      borderLeft: '1px solid',
                      borderColor: 'divider',
                    },
                  },
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                sx={{
                  '& .MuiPaper-root': {
                    transform: 'none !important',
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography variant="subtitle2" fontWeight={600}>Admin User</Typography>
                  <Typography variant="caption" color="text.secondary">admin@example.com</Typography>
                </Box>
                <Divider sx={{ my: 1 }} />
                <MenuItem>
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Profil</ListItemText>
                </MenuItem>
                <MenuItem>
                  <ListItemIcon>
                    <SettingsIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Paramètres</ListItemText>
                </MenuItem>
                <Divider />
                <MenuItem>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>Déconnexion</ListItemText>
                </MenuItem>
              </Menu>
            </Toolbar>
          </AppBar>
        </HideOnScroll>
        
        {/* Main Content Area */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, sm: 3 },
            pt: { xs: '80px', sm: '88px' },
            backgroundColor: 'background.default',
            minHeight: '100vh',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;