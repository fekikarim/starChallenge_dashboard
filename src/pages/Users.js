
import React, { useState, useEffect } from 'react';
import { useTheme } from '@mui/material/styles';
import api from '../utils/api';
import DeleteConfirmationDialog from '../components/DeleteConfirmationDialog';
import { 
  Box, 
  Button, 
  Card,
  CardContent,
  Chip,
  Container, 
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper, 
  Select,
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  TextField,
  Typography, 
  Tooltip,
  CircularProgress,
  Alert,
  styled
} from '@mui/material';
import { 
  Add as AddIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  Search as SearchIcon 
} from '@mui/icons-material';
import UserForm from '../components/UserForm';

// Custom styled components
const StyledContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
}));

const PageTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  color: theme.palette.primary.main,
  fontWeight: 600,
  position: 'relative',
  '&:after': {
    content: '""',
    position: 'absolute',
    bottom: -8,
    left: 0,
    width: 60,
    height: 4,
    backgroundColor: theme.palette.secondary.main,
    borderRadius: 2,
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' 
    ? 'rgba(2, 85, 70, 0.8)'  // starGreenDark with transparency
    : 'rgba(3, 105, 85, 0.08)', // starGreen with low opacity
  '& th': {
    fontWeight: 600,
    color: theme.palette.mode === 'dark' 
      ? '#ffffff' 
      : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: 'transparent',
  },
}));

const LoadingContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: 200,
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
}));

const SearchCard = styled(Card)(({ theme }) => ({
  borderRadius: 12,
  boxShadow: 'none',
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  marginBottom: theme.spacing(3),
  '& .MuiCardContent-root': {
    padding: theme.spacing(2, 3),
  },
}));

const Users = () => {
  const theme = useTheme();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [deleteInProgress, setDeleteInProgress] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.get('/utilisateurs');
      setUsers(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs :', error);
      setError('Erreur lors du chargement des utilisateurs. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Gestion du changement de nombre de lignes par page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Calcul des lignes vides pour l'affichage
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredUsers.length) : 0;

  // Filtrer les utilisateurs selon le terme de recherche
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      setPage(0);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = users.filter(user => 
      (user.nom?.toLowerCase() || '').includes(searchLower) ||
      (user.prenom?.toLowerCase() || '').includes(searchLower) ||
      (user.email?.toLowerCase() || '').includes(searchLower) ||
      (user.role?.toLowerCase() || '').includes(searchLower)
    );

    setFilteredUsers(filtered);
    setPage(0);
  }, [searchTerm, users]);

  const handleOpen = (user = null) => {
    setSelectedUser(user);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedUser(null);
  };

  const handleSubmit = async (userData) => {
    try {
      console.log('Données utilisateur à envoyer:', userData);
      
      if (selectedUser) {
        // Pour la modification, s'assurer que l'ID est correct
        const { id, ...updateData } = userData;
        // S'assurer que le mot de passe n'est pas une chaîne vide
        if (updateData.motDePasse === '') {
          delete updateData.motDePasse;
        }
        const response = await api.put(`/utilisateurs/${selectedUser.id}`, updateData);
        console.log('Réponse du serveur:', response.data);
      } else {
        // Pour la création, s'assurer que tous les champs requis sont présents
        if (!userData.motDePasse) {
          throw new Error('Le mot de passe est requis pour la création');
        }
        const response = await api.post('/utilisateurs', userData);
        console.log('Utilisateur créé:', response.data);
      }
      
      // Rafraîchir la liste des utilisateurs et fermer le formulaire
      await fetchUsers();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de l'utilisateur :", error);
      console.error("Détails de l'erreur:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
      // Ici, vous pourriez ajouter un système de notification pour l'utilisateur
      // par exemple avec un composant Snackbar de Material-UI
    }
  };

  const handleDeleteClick = (userId) => {
    setSelectedUserId(userId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedUserId) {
      console.error('Tentative de suppression sans ID utilisateur');
      setError('Erreur : ID utilisateur manquant');
      setDeleteDialogOpen(false);
      return;
    }

    setDeleteInProgress(true);
    
    try {
      console.log(`Tentative de suppression de l'utilisateur avec l'ID: ${selectedUserId}`);
      const response = await api.delete(`/utilisateurs/${selectedUserId}`);
      
      if (response.data && response.data.success) {
        console.log('Utilisateur supprimé avec succès:', response.data);
        // Actualiser la liste des utilisateurs
        await fetchUsers();
        setError('');
      } else {
        console.error('Réponse inattendue du serveur lors de la suppression:', response);
        setError('Erreur lors de la suppression de l\'utilisateur : Réponse inattendue du serveur');
      }
    } catch (error) {
      console.error("Erreur lors de la suppression de l'utilisateur :", error);
      
      let errorMessage = 'Une erreur est survenue lors de la suppression';
      
      if (error.response) {
        // La requête a été faite et le serveur a répondu avec un statut d'erreur
        console.error('Détails de l\'erreur:', {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });
        
        if (error.response.status === 404) {
          errorMessage = 'Utilisateur non trouvé';
        } else if (error.response.status === 409) {
          errorMessage = 'Impossible de supprimer cet utilisateur car il est référencé par d\'autres données';
        } else if (error.response.data && error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        console.error('Aucune réponse du serveur:', error.request);
        errorMessage = 'Aucune réponse du serveur. Vérifiez votre connexion.';
      }
      
      setError(errorMessage);
    } finally {
      setDeleteInProgress(false);
      setDeleteDialogOpen(false);
      setSelectedUserId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setSelectedUserId(null);
  };

  const formatRole = (role) => {
    const roles = {
      admin: 'Administrateur',
      utilisateur: 'Utilisateur',
      agent: 'Agent',
      responsableRegionale: 'Responsable Régionale'
    };
    return roles[role] || role;
  };

  return (
    <StyledContainer maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 4
        }}>
          <PageTitle variant="h4" component="h1">
            Gestion des Utilisateurs
          </PageTitle>
          
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
            sx={{ 
              textTransform: 'none',
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.1)',
              '&:hover': {
                boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
              }
            }}
          >
            Ajouter un utilisateur
          </Button>
        </Box>

        <SearchCard elevation={0}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher un utilisateur..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: (theme) => theme.palette.background.paper,
                    },
                    '& .MuiOutlinedInput-input': {
                      py: 1.5,
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  size="medium"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Chip 
                  label={`${filteredUsers.length} ${filteredUsers.length > 1 ? 'utilisateurs' : 'utilisateur'}`} 
                  color="primary" 
                  variant="outlined"
                  sx={{ 
                    fontWeight: 500,
                    borderRadius: 1,
                    px: 1,
                    py: 0.5,
                    borderColor: 'divider',
                    backgroundColor: (theme) => 
                      theme.palette.mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.08)' 
                        : 'rgba(0, 0, 0, 0.04)',
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </SearchCard>

        {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        )}

        <Paper 
        elevation={0} 
        sx={{ 
          width: '100%', 
          borderRadius: 2, 
          overflow: 'hidden', 
          border: '1px solid', 
          borderColor: 'divider',
          backgroundColor: (theme) => theme.palette.background.paper,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        <TableContainer>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>Nom</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rôle</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={4}>
                    <LoadingContainer>
                      <CircularProgress />
                    </LoadingContainer>
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                    <Typography color="textSecondary">Aucun utilisateur trouvé</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((user) => (
                    <TableRow 
                      key={user.id}
                      hover
                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                    >
                      <TableCell>
                        <Typography fontWeight={500}>{user.nom}</Typography>
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Box 
                          component="span" 
                          sx={{
                            display: 'inline-block',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                            backgroundColor: theme => 
                              user.role === 'admin' 
                                ? theme.palette.primary.light + '33' // 20% opacity
                                : theme.palette.action.selected,
                            color: theme => 
                              user.role === 'admin' 
                                ? theme.palette.primary.light
                                : theme.palette.text.primary,
                            fontSize: '0.75rem',
                            fontWeight: 500,
                          }}
                        >
                          {formatRole(user.role)}
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Modifier">
                          <IconButton 
                            onClick={() => handleOpen(user)}
                            size="small"
                            sx={{ color: 'primary.main' }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton 
                            onClick={() => handleDeleteClick(user.id)}
                            size="small"
                            sx={{ color: 'error.main' }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
              )}
              {emptyRows > 0 && (
                <TableRow style={{ height: 53 * emptyRows }}>
                  <TableCell colSpan={4} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Custom Pagination */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          p={2}
          flexWrap="wrap"
          gap={2}
          sx={{
            borderTop: `1px solid ${theme.palette.divider}`,
            "& > *": {
              my: 0.5,
            },
          }}
        >
          <Typography variant="body2" color="text.secondary">
            {`${
              filteredUsers.length > 0 ? page * rowsPerPage + 1 : 0
            }-${Math.min(
              (page + 1) * rowsPerPage,
              filteredUsers.length
            )} sur ${filteredUsers.length} utilisateur${
              filteredUsers.length > 1 ? "s" : ""
            }`}
          </Typography>

          <Box display="flex" alignItems="center" gap={2}>
            <Box display="flex" alignItems="center">
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mr: 1, whiteSpace: "nowrap" }}
              >
                Lignes par page :
              </Typography>
              <Select
                value={rowsPerPage}
                onChange={handleChangeRowsPerPage}
                size="small"
                variant="outlined"
                sx={{
                  "& .MuiSelect-select": {
                    py: "8px",
                    borderRadius: 2,
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "divider",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "primary.main",
                  },
                }}
              >
                {[5, 10, 25, 50].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </Box>
            <Pagination
              count={Math.ceil(filteredUsers.length / rowsPerPage)}
              page={page + 1}
              onChange={(e, newPage) => setPage(newPage - 1)}
              color="primary"
              shape="rounded"
              showFirstButton
              showLastButton
            />
          </Box>
        </Box>
      </Paper>
      </Box>

      <UserForm 
        open={open} 
        handleClose={handleClose} 
        handleSubmit={handleSubmit} 
        user={selectedUser} 
      />

      {/* Boîte de dialogue de confirmation de suppression */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Confirmer la suppression"
        message="Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible."
        confirmText={deleteInProgress ? 'Suppression en cours...' : 'Supprimer'}
        cancelText="Annuler"
        itemName={selectedUserId ? `ID: ${selectedUserId}` : ''}
        disabled={deleteInProgress}
      />
    </StyledContainer>
  );
};

export default Users;
