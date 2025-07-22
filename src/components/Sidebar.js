import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Drawer, List, ListItemText, Toolbar, Button, Box, ListItemButton } from '@mui/material';
import { AuthContext } from '../auth/authProvider';

const drawerWidth = 240;

const Sidebar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const menuItems = [
    { text: 'Tableau de bord', path: '/' },
    { text: 'Utilisateurs', path: '/utilisateurs' },
    { text: 'Défis', path: '/challenges' },
    { text: 'Critères', path: '/criteres' },
    { text: 'Participants', path: '/participants' },
    { text: 'Gagnants', path: '/gagnants' },
    { text: 'Performances', path: '/performances' },
    { text: 'Étoiles', path: '/etoiles' },
    { text: 'Paliers', path: '/paliers' },
    { text: 'Récompenses', path: '/recompenses' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' },
      }}
    >
      <div>
        <Toolbar />
        <List>
          {menuItems.map((item) => (
            <ListItemButton component={Link} to={item.path} key={item.text}>
              <ListItemText primary={item.text} />
            </ListItemButton>
          ))}
        </List>
      </div>
      <Box p={2}>
        <Button variant="outlined" color="secondary" fullWidth onClick={handleLogout}>
          Déconnexion
        </Button>
      </Box>
    </Drawer>
  );
};

export default Sidebar;