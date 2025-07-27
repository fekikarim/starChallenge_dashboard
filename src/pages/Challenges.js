import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import {
  Alert,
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
  Snackbar,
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
  styled,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Event as EventIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import api from "../utils/api";
import ChallengeForm from "../components/ChallengeForm";
import DeleteConfirmationDialog from "../components/DeleteConfirmationDialog";

// Styles personnalisés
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
      ? "rgba(2, 85, 70, 0.8)"
      : "rgba(3, 105, 85, 0.08)",
  "& th": {
    fontWeight: 600,
    color:
      theme.palette.mode === "dark" ? "#ffffff" : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: "transparent",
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

const StatusChip = styled(Chip)(({ status, theme }) => ({
  fontWeight: 500,
  textTransform: "capitalize",
  ...(status === "en cours" && {
    backgroundColor:
      theme.palette.mode === "dark"
        ? "rgba(92, 184, 92, 0.2)"
        : "rgba(92, 184, 92, 0.1)",
    color: theme.palette.mode === "dark" ? "#5cb85c" : "#3d8b3d",
  }),
  ...(status === "terminé" && {
    backgroundColor:
      theme.palette.mode === "dark"
        ? "rgba(217, 83, 79, 0.2)"
        : "rgba(217, 83, 79, 0.1)",
    color: theme.palette.mode === "dark" ? "#d9534f" : "#b52b27",
  }),
  ...(status === "en attente" && {
    backgroundColor:
      theme.palette.mode === "dark"
        ? "rgba(240, 173, 78, 0.2)"
        : "rgba(240, 173, 78, 0.1)",
    color: theme.palette.mode === "dark" ? "#f0ad4e" : "#d58512",
  }),
}));

const Challenges = () => {
  // Format date to French locale
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return format(new Date(dateString), 'PP', { locale: fr });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };
  
  // State for delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [challengeToDelete, setChallengeToDelete] = useState(null);
  const theme = useTheme();
  const [challenges, setChallenges] = useState([]);
  const [filteredChallenges, setFilteredChallenges] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const fetchChallenges = async () => {
    setLoading(true);
    try {
      const response = await api.get("/challenges");
      setChallenges(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des challenges :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors du chargement des challenges",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
  }, []);

  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage - 1);
  };

  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Calculate empty rows for consistent table height
  const emptyRows =
    page > 0
      ? Math.max(0, (1 + page) * rowsPerPage - filteredChallenges.length)
      : 0;

  // Filter challenges based on search term
  const filteredAndPaginatedChallenges = React.useMemo(() => {
    const filtered =
      searchTerm.trim() === ""
        ? challenges
        : challenges.filter(
            (challenge) =>
              (challenge.nom?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
              ) ||
              (challenge.statut?.toLowerCase() || "").includes(
                searchTerm.toLowerCase()
              ) ||
              (challenge.dateDebut &&
                formatDate(challenge.dateDebut)
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase())) ||
              (challenge.dateFin &&
                formatDate(challenge.dateFin)
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()))
          );

    // Update filtered challenges for the counter
    setFilteredChallenges(filtered);

    // Apply pagination
    return filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [challenges, searchTerm, page, rowsPerPage]);

  // Reset to first page when search changes
  React.useEffect(() => {
    setPage(0);
  }, [searchTerm]);

  const handleOpen = (challenge = null) => {
    setSelectedChallenge(challenge);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedChallenge(null);
  };

  const handleSubmit = async (challengeData, { onSuccess, onError } = {}) => {
    try {
      if (selectedChallenge) {
        await api.put(`/challenges/${selectedChallenge.id}`, challengeData);
        setSnackbar({
          open: true,
          message: "Challenge modifié avec succès",
          severity: "success",
        });
      } else {
        await api.post("/challenges", challengeData);
        setSnackbar({
          open: true,
          message: "Challenge ajouté avec succès",
          severity: "success",
        });
      }
      fetchChallenges();
      handleClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        "Erreur lors de la sauvegarde du challenge";
      setSnackbar({ open: true, message: msg, severity: "error" });
      if (onError) onError(msg);
      console.error("Erreur lors de la sauvegarde du challenge :", error);
    }
  };

  const handleDeleteClick = (challengeId) => {
    const challenge = challenges.find(c => c.id === challengeId);
    if (challenge) {
      setChallengeToDelete(challenge);
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!challengeToDelete) return;
    
    try {
      await api.delete(`/challenges/${challengeToDelete.id}`);
      fetchChallenges();
      setSnackbar({
        open: true,
        message: "Challenge supprimé avec succès",
        severity: "success",
      });
    } catch (error) {
      console.error("Erreur lors de la suppression du challenge :", error);
      setSnackbar({
        open: true,
        message: error.response?.data?.message || "Erreur lors de la suppression du challenge",
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
      setChallengeToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setChallengeToDelete(null);
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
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
            Gestion des Challenges
          </PageTitle>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => handleOpen()}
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
            Nouveau Challenge
          </Button>
        </Box>

        <SearchCard elevation={0}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher un challenge..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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
              <Grid
                size={{ xs: 12, md: 6 }}
                sx={{ textAlign: { xs: "left", md: "right" } }}
              >
                <Box
                  display="flex"
                  justifyContent="flex-end"
                  gap={2}
                  alignItems="center"
                >
                  <Chip
                    label={`${filteredChallenges.length} ${
                      filteredChallenges.length > 1 ? "challenges" : "challenge"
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
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </SearchCard>
      </Box>

      <Paper
        elevation={0}
        sx={{
          width: "100%",
          borderRadius: 2,
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: (theme) => theme.palette.background.paper,
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
          mt: 3,
        }}
      >
        <TableContainer>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>Titre</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Date de Début</TableCell>
                <TableCell>Date de Fin</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : filteredChallenges.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignItems="center"
                      gap={2}
                    >
                      <Typography variant="body1" color="textSecondary">
                        {searchTerm
                          ? "Aucun challenge trouvé"
                          : "Aucun challenge disponible"}
                      </Typography>
                      {searchTerm ? (
                        <Button
                          onClick={() => setSearchTerm("")}
                          color="primary"
                        >
                          Réinitialiser la recherche
                        </Button>
                      ) : (
                        <Button
                          onClick={() => handleOpen()}
                          startIcon={<AddIcon />}
                          color="primary"
                        >
                          Ajouter un challenge
                        </Button>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndPaginatedChallenges
                  .filter((c) => c && c.id)
                  .map((challenge) => (
                    <TableRow
                      key={challenge.id}
                      hover
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      <TableCell>
                        <Typography fontWeight={500}>
                          {challenge.nom}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <StatusChip
                          label={challenge.statut || "Non défini"}
                          size="small"
                          status={challenge.statut?.toLowerCase()}
                        />
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <EventIcon color="action" fontSize="small" />
                          <Typography variant="body2">
                            {challenge.dateDebut
                              ? formatDate(challenge.dateDebut)
                              : "Non définie"}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <EventIcon color="action" fontSize="small" />
                          <Typography variant="body2">
                            {challenge.dateFin
                              ? formatDate(challenge.dateFin)
                              : "Non définie"}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Box display="flex" justifyContent="flex-end" gap={1}>
                          <Tooltip title="Modifier">
                            <IconButton
                              size="small"
                              onClick={() => handleOpen(challenge)}
                              sx={{ color: "primary.main" }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteClick(challenge.id)}
                              sx={{ color: "error.main" }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
              )}

              {/* Empty rows for consistent table height */}
              {emptyRows > 0 && (
                <TableRow style={{ height: 53 * emptyRows }}>
                  <TableCell colSpan={5} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {filteredChallenges.length > 0 && (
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
                filteredChallenges.length > 0 ? page * rowsPerPage + 1 : 0
              }-${Math.min(
                (page + 1) * rowsPerPage,
                filteredChallenges.length
              )} sur ${filteredChallenges.length} challenge${
                filteredChallenges.length > 1 ? "s" : ""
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

                {challenges.length > 0 && (
                  <Select
                    value={rowsPerPage}
                    onChange={handleChangeRowsPerPage}
                    size="small"
                    sx={{
                      "& .MuiSelect-select": {
                        py: 1,
                        px: 1.5,
                      },
                    }}
                  >
                    {[5, 10, 25, 50].map((option) => (
                      <MenuItem key={option} value={option}>
                        {`${option}`}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              </Box>
              <Pagination
                count={Math.ceil(filteredChallenges.length / rowsPerPage)}
                page={page + 1}
                onChange={handleChangePage}
                color="primary"
                shape="rounded"
                showFirstButton
                showLastButton
                size="medium"
                sx={{
                  "& .MuiPagination-ul": {
                    flexWrap: "nowrap",
                  },
                }}
              />
            </Box>
          </Box>
        )}
      </Paper>

      <ChallengeForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        challenge={selectedChallenge}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le challenge"
        message="Êtes-vous sûr de vouloir supprimer ce challenge ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        itemName={challengeToDelete ? `Challenge: ${challengeToDelete.nom}` : ''}
      />
    </StyledContainer>
  );
};

export default Challenges;
