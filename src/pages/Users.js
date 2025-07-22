
import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Typography } from '@mui/material';
import UserForm from '../components/UserForm';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/utilisateurs');
      setUsers(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs :', error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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

  const handleDelete = async (userId) => {
    if (!userId) {
      console.error('Tentative de suppression sans ID utilisateur');
      alert('Erreur : ID utilisateur manquant');
      return;
    }

    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.')) {
      return; // Annuler si l'utilisateur ne confirme pas
    }

    try {
      console.log(`Tentative de suppression de l'utilisateur avec l'ID: ${userId}`);
      const response = await api.delete(`/utilisateurs/${userId}`);
      
      if (response.data && response.data.success) {
        console.log('Utilisateur supprimé avec succès:', response.data);
        // Afficher un message de succès
        alert('Utilisateur supprimé avec succès');
        // Actualiser la liste des utilisateurs
        await fetchUsers();
      } else {
        console.error('Réponse inattendue du serveur lors de la suppression:', response);
        alert('Erreur lors de la suppression de l\'utilisateur : Réponse inattendue du serveur');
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
      
      alert(`Erreur : ${errorMessage}`);
    }
  };

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Utilisateurs
      </Typography>
      <Button variant="contained" color="primary" style={{ marginBottom: '1rem' }} onClick={() => handleOpen()}>
        Ajouter un utilisateur
      </Button>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Rôle</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.filter(u => u && u.id).map((user) => (
              <TableRow key={user.id}>
                <TableCell>{user.nom}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.role}</TableCell>
                <TableCell>
                  <Button variant="outlined" color="primary" style={{ marginRight: '0.5rem' }} onClick={() => handleOpen(user)}>
                    Modifier
                  </Button>
                  <Button variant="outlined" color="secondary" onClick={() => handleDelete(user.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <UserForm open={open} handleClose={handleClose} handleSubmit={handleSubmit} user={selectedUser} />
    </div>
  );
};

export default Users;
