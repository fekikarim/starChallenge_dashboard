import React, { useState, useEffect } from "react";
import { useTheme, styled } from "@mui/material/styles";
import api from "../utils/api";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  IconButton,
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
  Typography,
  Tooltip,
  Chip,
  Grid,
  TextField,
  InputAdornment,

} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import StarForm from "../components/StarForm";
import DeleteConfirmationDialog from "../components/DeleteConfirmationDialog";

// Custom styled components
const StyledContainer = styled(Container)(({ theme }) => ({
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
}));

const PageTitle = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  color: theme.palette.primary.main,
  fontWeight: 600,
  position: "relative",
  "&:after": {
    content: '""',
    position: "absolute",
    bottom: -8,
    left: 0,
    width: 60,
    height: 4,
    backgroundColor: theme.palette.secondary.main,
    borderRadius: 2,
  },
}));

const StyledTableHead = styled(TableHead)(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === "dark"
      ? "rgba(2, 85, 70, 0.8)" // starGreenDark with transparency
      : "rgba(3, 105, 85, 0.08)", // starGreen with low opacity
  "& th": {
    fontWeight: 600,
    color: theme.palette.mode === "dark" ? "#ffffff" : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: "transparent",
    padding: theme.spacing(1.5, 2),
    whiteSpace: 'nowrap',
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
  verticalAlign: 'middle',
  '&:first-of-type': {
    paddingLeft: theme.spacing(3),
  },
  '&:last-child': {
    paddingRight: theme.spacing(3),
  },
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  '&:nth-of-type(odd)': {
    backgroundColor: theme.palette.action.hover,
  },
  '&:hover': {
    backgroundColor: theme.palette.action.selected,
  },
}));

const SearchCard = styled(Card)(({ theme }) => ({
  borderRadius: 12,
  boxShadow: "none",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  marginBottom: theme.spacing(3),
  "& .MuiCardContent-root": {
    padding: theme.spacing(2, 3),
  },
}));

const Stars = () => {
  const theme = useTheme();
  const [stars, setStars] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [starToDelete, setStarToDelete] = useState(null);
  const [currentStar, setCurrentStar] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filteredStars, setFilteredStars] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchStars = async () => {
    try {
      const [starsRes, usersRes] = await Promise.all([
        api.get("/etoiles"),
        api.get("/utilisateurs")
      ]);

      // Enrichir les données des étoiles avec les noms des utilisateurs
      const enrichedStars = starsRes.data.map(star => {
        const user = usersRes.data.find(u => u.id === star.utilisateurId);
        return {
          ...star,
          userName: user ? user.nom : "Utilisateur inconnu"
        };
      });

      setStars(enrichedStars);
    } catch (error) {
      console.error("Erreur lors de la récupération des étoiles :", error);
    }
  };

  // Gestion du changement de nombre de lignes par page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Calcul des lignes vides pour maintenir une hauteur cohérente du tableau
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredStars.length) : 0;

  // Filtrer les étoiles selon le terme de recherche
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredStars(stars);
      setPage(0);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = stars.filter(star => 
      (star.utilisateurId?.toLowerCase() || '').includes(searchLower) ||
      (star.raison?.toLowerCase() || '').includes(searchLower)
    );

    setFilteredStars(filtered);
    setPage(0);
  }, [searchTerm, stars]);

  useEffect(() => {
    fetchStars();
  }, []);

  // Initialiser filteredStars avec les données chargées
  useEffect(() => {
    setFilteredStars(stars);
  }, [stars]);

  const handleOpenForm = (star = null) => {
    setCurrentStar(star);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setCurrentStar(null);
  };

  const handleSubmit = async (starData) => {
    try {
      if (currentStar) {
        console.log("[Stars.js] Payload envoyé (update):", starData);
        await api.put(`/etoiles/${currentStar.id}`, starData);
      } else {
        console.log("[Stars.js] Payload envoyé (create):", starData);
        await api.post("/etoiles", starData);
      }
      fetchStars();
      handleCloseForm();
    } catch (error) {
      console.error("Erreur lors de la soumission du formulaire :", error);
    }
  };

  const handleDeleteClick = (star) => {
    setStarToDelete(star);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!starToDelete) return;
    
    setIsDeleting(true);
    try {
      await api.delete(`/etoiles/${starToDelete.id}`);
      fetchStars();
      setIsDeleteDialogOpen(false);
      // Show success message or notification here if needed
    } catch (error) {
      console.error("Erreur lors de la suppression de l'étoile :", error);
      // Show error message or notification here if needed
    } finally {
      setIsDeleting(false);
      setStarToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteDialogOpen(false);
    setStarToDelete(null);
  };

  return (
    <StyledContainer maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            mb: 4,
          }}
        >
          <PageTitle variant="h4" component="h1">
            Gestion des Étoiles
          </PageTitle>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              py: 1,
              fontWeight: 600,
              boxShadow: "0 4px 14px rgba(0, 0, 0, 0.1)",
              "&:hover": {
                boxShadow: "0 6px 16px rgba(0, 0, 0, 0.15)",
              },
            }}
          >
            Nouvelle Étoile
          </Button>
        </Box>

        <SearchCard elevation={0}>
          <CardContent>
            <Grid
              container
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
            >
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher une étoile..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      backgroundColor: (theme) =>
                        theme.palette.background.paper,
                    },
                    "& .MuiOutlinedInput-input": {
                      py: 1.5,
                    },
                  }}
                />
              </Grid>
              <Grid
                size={{ xs: 12, md: 6 }}
                sx={{ textAlign: { xs: "left", md: "right" } }}
              >
                <Chip
                  label={`${filteredStars.length} ${
                    filteredStars.length > 1
                      ? "étoiles"
                      : "étoile"
                  }`}
                  color="primary"
                  variant="outlined"
                  sx={{
                    fontWeight: 500,
                    borderRadius: 1,
                    px: 1,
                    py: 0.5,
                    borderColor: "divider",
                    backgroundColor: (theme) =>
                      theme.palette.mode === "dark"
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(0, 0, 0, 0.04)",
                  }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </SearchCard>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 2,
            overflow: "hidden",
            border: `1px solid ${theme.palette.divider}`,
          }}
        >
          <TableContainer>
            <Table>
              <StyledTableHead>
                <TableRow>
                  <StyledTableCell width="25%">Utilisateur</StyledTableCell>
                  <StyledTableCell width="35%">Raison</StyledTableCell>
                  <StyledTableCell width="15%" align="center">Total</StyledTableCell>
                  <StyledTableCell width="15%">Date d'attribution</StyledTableCell>
                  <StyledTableCell width="10%" align="right">Actions</StyledTableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {filteredStars.length === 0 ? (
                  <StyledTableRow>
                    <StyledTableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <Typography color="textSecondary">
                          {searchTerm
                            ? "Aucune étoile trouvée"
                            : "Aucune étoile disponible"}
                        </Typography>
                        {searchTerm ? (
                          <Button
                            onClick={() => setSearchTerm("")}
                            color="primary"
                          >
                            Réinitialiser la recherche
                          </Button>
                        ) : (
                          <Button variant="contained" onClick={() => handleOpenForm()} startIcon={<AddIcon />}>
                            Ajouter une étoile
                          </Button>
                        )}
                      </Box>
                    </StyledTableCell>
                  </StyledTableRow>
                ) : (
                  filteredStars
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((star) => (
                      <StyledTableRow key={star.id}>
                        <StyledTableCell>{star.userName}</StyledTableCell>
                        <StyledTableCell>{star.raison}</StyledTableCell>
                        <StyledTableCell align="center">{star.total}</StyledTableCell>
                        <StyledTableCell>
                          {new Date(star.dateAttribution).toLocaleDateString('fr-FR', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </StyledTableCell>
                        <StyledTableCell align="right">
                          <Tooltip title="Modifier">
                            <IconButton
                              onClick={() => handleOpenForm(star)}
                              size="small"
                              color="primary"
                              sx={{ mr: 1 }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              color="error"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteClick(star);
                              }}
                              disabled={isDeleting}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </StyledTableCell>
                      </StyledTableRow>
                    ))
                )}
                {emptyRows > 0 && (
                  <StyledTableRow style={{ height: 53 * emptyRows }}>
                    <StyledTableCell colSpan={5} />
                  </StyledTableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

        {/* Pagination */}
        {filteredStars.length > 0 && (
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
                filteredStars.length > 0 ? page * rowsPerPage + 1 : 0
              }-${Math.min(
                (page + 1) * rowsPerPage,
                filteredStars.length
              )} sur ${filteredStars.length} étoile${
                filteredStars.length > 1 ? "s" : ""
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
                count={Math.ceil(filteredStars.length / rowsPerPage)}
                page={page + 1}
                onChange={(e, newPage) => setPage(newPage - 1)}
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
              />
            </Box>
          </Box>
        )}
      </Paper>
      
      <StarForm open={isFormOpen} handleClose={handleCloseForm} handleSubmit={handleSubmit} star={currentStar} />
      
      <DeleteConfirmationDialog
        open={isDeleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Supprimer l'étoile"
        content={
          <>
            Êtes-vous sûr de vouloir supprimer cette étoile ?
            <Box sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1, mt: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">
                <strong>Étoile :</strong> {starToDelete?.total} étoile(s)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                <strong>Date :</strong> {starToDelete?.dateAttribution ? new Date(starToDelete.dateAttribution).toLocaleDateString() : 'N/A'}
              </Typography>
              {starToDelete?.raison && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  <strong>Raison :</strong> {starToDelete.raison}
                </Typography>
              )}
            </Box>
            <Typography variant="body2" color="error" sx={{ mt: 2, fontWeight: 500 }}>
              Cette action est irréversible.
            </Typography>
          </>
        }
        confirmText="Supprimer"
        cancelText="Annuler"
        loading={isDeleting}
      />
    </Box>
  </StyledContainer>
  );
};

export default Stars;
