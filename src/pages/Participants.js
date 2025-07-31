import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import api from "../utils/api";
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
  Snackbar,
  styled,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import ParticipantForm from "../components/ParticipantForm";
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

const Participants = () => {
  const theme = useTheme();
  const [participants, setParticipants] = useState([]);
  const [filteredParticipants, setFilteredParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  
  // État pour la boîte de dialogue de suppression
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: null,
    loading: false,
  });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const [participantsRes, usersRes, challengesRes] = await Promise.all([
        api.get("/participants"),
        api.get("/utilisateurs"),
        api.get("/challenges"),
      ]);

      // Enrich participants with user and challenge data
      const enrichedParticipants = participantsRes.data.map((participant) => ({
        ...participant,
        userName:
          usersRes.data.find((u) => u.id === participant.utilisateurId)?.nom ||
          "Utilisateur inconnu",
        challengeName:
          challengesRes.data.find((c) => c.id === participant.challengeId)
            ?.nom || "Challenge inconnu",
      }));

      setParticipants(enrichedParticipants);
      setFilteredParticipants(enrichedParticipants);
    } catch (error) {
      console.error("Erreur lors de la récupération des participants :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors du chargement des participants",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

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
      ? Math.max(0, (1 + page) * rowsPerPage - filteredParticipants.length)
      : 0;

  // Filter participants based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredParticipants(participants);
    } else {
      const lowercasedSearch = searchTerm.toLowerCase();
      const filtered = participants.filter(
        (participant) =>
          participant.userName?.toLowerCase().includes(lowercasedSearch) ||
          participant.challengeName?.toLowerCase().includes(lowercasedSearch) ||
          participant.scoreTotal?.toString().includes(lowercasedSearch)
      );
      setFilteredParticipants(filtered);
    }
    setPage(0); // Reset to first page when search changes
  }, [searchTerm, participants]);

  useEffect(() => {
    fetchParticipants();
  }, []);

  const handleOpen = (participant = null) => {
    setSelectedParticipant(participant);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedParticipant(null);
  };

  const handleSubmit = async (participantData) => {
    try {
      if (selectedParticipant) {
        await api.put(
          `/participants/${selectedParticipant.id}`,
          participantData
        );
        setSnackbar({
          open: true,
          message: "Participant mis à jour avec succès",
          severity: "success",
        });
      } else {
        await api.post("/participants", participantData);
        setSnackbar({
          open: true,
          message: "Participant ajouté avec succès",
          severity: "success",
        });
      }
      fetchParticipants();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du participant :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors de la sauvegarde du participant",
        severity: "error",
      });
    }
  };

  const handleDeleteClick = (participantId) => {
    setDeleteDialog({
      open: true,
      id: participantId,
      loading: false,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.id) return;
    
    try {
      setDeleteDialog(prev => ({ ...prev, loading: true }));
      
      await api.delete(`/participants/${deleteDialog.id}`);
      fetchParticipants();
      
      setSnackbar({
        open: true,
        message: "Participant supprimé avec succès",
        severity: "success",
      });
    } catch (error) {
      console.error("Erreur lors de la suppression du participant :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression du participant",
        severity: "error",
      });
    } finally {
      setDeleteDialog({
        open: false,
        id: null,
        loading: false,
      });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({
      open: false,
      id: null,
      loading: false,
    });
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
            Gestion des Participants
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
            Nouveau Participant
          </Button>
        </Box>

        <SearchCard elevation={0}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher un participant..."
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
                <Chip
                  label={`${filteredParticipants.length} ${
                    filteredParticipants.length > 1
                      ? "participants"
                      : "participant"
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
                  <TableCell>Utilisateur</TableCell>
                  <TableCell>Challenge</TableCell>
                  <TableCell>Score</TableCell>
                  <TableCell>Statut</TableCell>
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
                ) : filteredParticipants.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Typography variant="body1" color="textSecondary">
                        {searchTerm
                          ? "Aucun résultat trouvé"
                          : "Aucun participant enregistré"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredParticipants
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((participant) => (
                      <TableRow
                        key={participant.id}
                        hover
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell>
                          <Typography fontWeight={500}>
                            {participant.userName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography>{participant.challengeName}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={participant.scoreTotal || "0"}
                            color="primary"
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {participant.isValidated ? (
                            <Chip
                              label={
                                participant.isValidated === 'validated' ? 'Validé' :
                                participant.isValidated === 'pending' ? 'En attente' :
                                participant.isValidated === 'rejected' ? 'Rejeté' :
                                participant.isValidated
                              }
                              color={
                                participant.isValidated === 'validated' ? 'success' :
                                participant.isValidated === 'pending' ? 'warning' :
                                participant.isValidated === 'rejected' ? 'error' :
                                'default'
                              }
                              size="small"
                              variant="outlined"
                            />
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Non défini
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Box display="flex" justifyContent="flex-end" gap={1}>
                            <Tooltip title="Modifier">
                              <IconButton
                                size="small"
                                onClick={() => handleOpen(participant)}
                                sx={{ color: "primary.main" }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteClick(participant.id)}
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
          {filteredParticipants.length > 0 && (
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
                  filteredParticipants.length > 0 ? page * rowsPerPage + 1 : 0
                }-${Math.min(
                  (page + 1) * rowsPerPage,
                  filteredParticipants.length
                )} sur ${filteredParticipants.length} participant${
                  filteredParticipants.length > 1 ? "s" : ""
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
                </Box>
                <Pagination
                  count={Math.ceil(filteredParticipants.length / rowsPerPage)}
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
      </Box>

      <ParticipantForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        participant={selectedParticipant}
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
      
      <DeleteConfirmationDialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Supprimer le participant"
        content="Êtes-vous sûr de vouloir supprimer ce participant ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        loading={deleteDialog.loading}
      />
    </StyledContainer>
  );
};

export default Participants;
