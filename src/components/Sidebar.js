import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Drawer, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Toolbar, 
  Box, 
  Button, 
  Divider,
  Typography,
  IconButton,
  Tooltip,
  useTheme,
  Avatar
} from '@mui/material';
// Using MUI icons for better compatibility
import HomeIcon from '@mui/icons-material/HomeOutlined';
import PeopleIcon from '@mui/icons-material/PeopleOutlined';
import EmojiEventsIcon from '@mui/icons-material/EmojiEventsOutlined';
import ChecklistIcon from '@mui/icons-material/ChecklistRounded';
import GroupIcon from '@mui/icons-material/GroupOutlined';
import StarIcon from '@mui/icons-material/StarBorderOutlined';
import BarChartIcon from '@mui/icons-material/BarChartOutlined';
import ScaleIcon from '@mui/icons-material/ScaleOutlined';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcardOutlined';
import LocalOfferIcon from '@mui/icons-material/LocalOfferOutlined';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import LogoutIcon from '@mui/icons-material/LogoutOutlined';
import { AuthContext } from '../auth/authProvider';
import { useTheme as useAppTheme } from '../context/ThemeContext';
import { alpha } from '@mui/material/styles';

const drawerWidth = 280;

const menuItems = [
  { text: 'Tableau de bord', path: '/', icon: HomeIcon },
  { text: 'Utilisateurs', path: '/utilisateurs', icon: PeopleIcon },
  { text: 'Défis', path: '/challenges', icon: EmojiEventsIcon },
  { text: 'Critères', path: '/criteres', icon: ChecklistIcon },
  { text: 'Participants', path: '/participants', icon: GroupIcon },
  { text: 'Gagnants', path: '/gagnants', icon: StarIcon },
  { text: 'Performances', path: '/performances', icon: BarChartIcon },
  { text: 'Classement', path: '/classement', icon: EmojiEventsIcon },
  { text: 'Étoiles', path: '/etoiles', icon: StarIcon },
  { text: 'Paliers', path: '/paliers', icon: ScaleIcon },
  { text: 'Récompenses', path: '/recompenses', icon: CardGiftcardIcon },
  { text: 'Offres', path: '/mock/offres', icon: LocalOfferIcon },
];

const Sidebar = ({ mobileOpen, onDrawerToggle }) => {
  const { user } = useContext(AuthContext);
  const { logout } = useContext(AuthContext);
  const { darkMode, toggleTheme } = useAppTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = theme.breakpoints.down('sm');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const drawer = (
    <>
      <Toolbar>
        <Typography 
          variant="h6" 
          component="div" 
          sx={{ 
            flexGrow: 1, 
            fontWeight: 700,
            background: 'linear-gradient(90deg, #036955, #acd307)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textFillColor: 'transparent',
            fontSize: '1.25rem',
            lineHeight: 1.2,
          }}
        >
          STAR Challenge
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ p: 1, flex: 1, overflowY: 'auto' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          
          return (
            <ListItem 
              key={item.text} 
              disablePadding 
              sx={{ 
                mb: 0.5,
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : 'transparent',
                '&:hover': {
                  bgcolor: active 
                    ? alpha(theme.palette.primary.main, 0.15) 
                    : alpha(theme.palette.primary.main, 0.05),
                },
                transition: 'all 0.2s ease-in-out',
              }}
            >
              <ListItemButton 
                component={Link} 
                to={item.path}
                onClick={isMobile ? onDrawerToggle : undefined}
                sx={{
                  py: 1.5,
                  px: 3,
                  '&:hover': {
                    bgcolor: 'transparent',
                  },
                }}
              >
                <ListItemIcon 
                  sx={{
                    minWidth: 36,
                    color: active ? 'primary.main' : 'text.secondary',
                    transition: 'color 0.2s ease-in-out',
                  }}
                >
                  <Icon />
                </ListItemIcon>
                <ListItemText 
                  primary={item.text} 
                  primaryTypographyProps={{
                    fontWeight: active ? 600 : 400,
                    color: active ? 'text.primary' : 'text.secondary',
                    variant: 'body2',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      
      <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1.5,
            borderRadius: 2,
            bgcolor: 'background.default',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar 
              sx={{ 
                width: 40, 
                height: 40, 
                mr: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                fontWeight: 600,
              }}
            >
              {user.nom.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {user.nom.charAt(0).toUpperCase() + user.nom.slice(1)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Typography>
            </Box>
          </Box>
          <Tooltip title={darkMode ? 'Mode clair' : 'Mode sombre'}>
            <IconButton 
              onClick={toggleTheme} 
              size="small"
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  bgcolor: alpha(theme.palette.primary.main, 0.1)
                }
              }}
            >
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
        </Box>
        
        <Button
          fullWidth
          variant="outlined"
          color="inherit"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            justifyContent: 'flex-start',
            py: 1,
            color: 'error.main',
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'error.main',
              bgcolor: alpha(theme.palette.error.main, 0.04)
            },
          }}
        >
          Déconnexion
        </Button>
      </Box>
    </>
  );

  return (
    <Box
      component="nav"
      sx={{
        width: { sm: drawerWidth },
        flexShrink: { sm: 0 },
      }}
    >
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: 'none',
            bgcolor: 'background.paper',
          },
        }}
      >
        {drawer}
      </Drawer>
      
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: 'none',
            bgcolor: 'background.paper',
            boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
          },
        }}
        open
      >
        {drawer}
    </Drawer>
  </Box>
  );
};

export default Sidebar;