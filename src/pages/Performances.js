import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import { useClassement } from '../context/ClassementContext';
import api from "../utils/api";
import DeleteConfirmationDialog from "../components/DeleteConfirmationDialog";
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
import PerformanceForm from "../components/PerformanceForm";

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

const Performances = () => {
  const theme = useTheme();
  const { notifyPerformanceChange } = useClassement();
  const [performances, setPerformances] = useState([]);
  const [filteredPerformances, setFilteredPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPerformance, setSelectedPerformance] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [performanceToDelete, setPerformanceToDelete] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchPerformances = async () => {
    try {
      setLoading(true);
      const [performancesRes, participantsRes, criteriaRes, usersRes] = await Promise.all(
        [
          api.get("/performances"),
          api.get("/participants"),
          api.get("/criteres"),
          api.get("/utilisateurs"),
        ]
      );

      // Enrich performances with participant and criteria data
      const enrichedPerformances = performancesRes.data.map((perf) => {
        const participant = participantsRes.data.find(
          (p) => p.id === perf.participantId
        );

        // Get user name from the participant's user data
        let participantName = "Inconnu";
        if (participant) {
          const user = usersRes.data.find((u) => u.id === participant.utilisateurId);
          participantName = user ? user.nom : `Participant ${participant.id}`;
        }

        let critere = {};
        // Utiliser d'abord le nouveau champ critereId, puis fallback sur les détails JSON
        let critereId = perf.critereId;
        if (!critereId && perf.details) {
          try {
            const details = JSON.parse(perf.details || "{}");
            critereId = details.critereId;
          } catch (e) {
            console.error("Error parsing performance details:", e);
          }
        }
        critere = criteriaRes.data.find((c) => c.id === critereId) || {};

        return {
          ...perf,
          participantName: participantName,
          critereName: critere.nom || "Inconnu",
        };
      });

      setPerformances(enrichedPerformances);
      setFilteredPerformances(enrichedPerformances);
    } catch (error) {
      console.error("Erreur lors de la récupération des données :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors du chargement des performances",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Reset search and show all performances
  const resetSearch = () => {
    setSearchTerm("");
    setFilteredPerformances(performances);
    setPage(0);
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
      ? Math.max(0, (1 + page) * rowsPerPage - filteredPerformances.length)
      : 0;

  // Filter performances based on search term
  const handleSearch = (event) => {
    const value = event.target.value;
    setSearchTerm(value);

    if (!value) {
      resetSearch();
      return;
    }

    const searchValue = value.toLowerCase();
    const filtered = performances.filter((performance) => {
      // Vérifier si les propriétés existent avant d'appeler toLowerCase()
      const participantName = performance.participantName
        ? performance.participantName.toLowerCase()
        : "";
      const critereName = performance.critereName
        ? performance.critereName.toLowerCase()
        : "";
      const valeur =
        performance.valeur !== undefined && performance.valeur !== null
          ? performance.valeur.toString()
          : "";

      return (
        participantName.includes(searchValue) ||
        critereName.includes(searchValue) ||
        valeur.includes(value)
      );
    });

    setFilteredPerformances(filtered);
    setPage(0); // Reset à la première page lors d'une nouvelle recherche
  };

  useEffect(() => {
    fetchPerformances();
  }, []);

  const handleOpen = (performance = null) => {
    setSelectedPerformance(performance);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedPerformance(null);
  };

  const handleSubmit = async (performanceData) => {
    try {
      if (selectedPerformance) {
        console.log(
          "[Performances.js] Payload envoyé (update):",
          performanceData
        );
        await api.put(
          `/performances/${selectedPerformance.id}`,
          performanceData
        );
        setSnackbar({
          open: true,
          message: "Performance mise à jour avec succès",
          severity: "success",
        });
      } else {
        console.log(
          "[Performances.js] Payload envoyé (create):",
          performanceData
        );
        await api.post("/performances", performanceData);
        setSnackbar({
          open: true,
          message: "Performance créée avec succès",
          severity: "success",
        });
      }
      fetchPerformances();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de la performance :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors de la sauvegarde de la performance",
        severity: "error",
      });
    }
  };

  const handleDeleteClick = (performance) => {
    setPerformanceToDelete(performance);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!performanceToDelete) return;
    
    try {
      console.log(
        "[Performances.js] Suppression performance id:",
        performanceToDelete.id
      );
      await api.delete(`/performances/${performanceToDelete.id}`);

      // Notifier le contexte de classement qu'une performance a été supprimée
      notifyPerformanceChange(performanceToDelete.participantId, 'delete');

      fetchPerformances();
      setSnackbar({
        open: true,
        message: "Performance supprimée avec succès",
        severity: "success",
      });
    } catch (error) {
      console.error("Erreur lors de la suppression de la performance :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors de la suppression de la performance",
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
      setPerformanceToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setPerformanceToDelete(null);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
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
            Gestion des Performances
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
            Nouvelle Performance
          </Button>
        </Box>

        <SearchCard>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher une performance..."
                  value={searchTerm}
                  onChange={handleSearch}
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
                  label={`${filteredPerformances.length} ${
                    filteredPerformances.length > 1
                      ? "performances"
                      : "performance"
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
          }}
        >
          <TableContainer>
            <Table stickyHeader>
              <StyledTableHead>
                <TableRow>
                  <TableCell>Participant</TableCell>
                  <TableCell>Critère</TableCell>
                  <TableCell align="right">Score</TableCell>
                  <TableCell align="right">Rang</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <CircularProgress />
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ mt: 2 }}
                      >
                        Chargement des performances...
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : filteredPerformances.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        <Typography color="textSecondary">
                          {searchTerm
                            ? "Aucune performance trouvée"
                            : "Aucune performance disponible"}
                        </Typography>
                        {searchTerm ? (
                          <Button onClick={resetSearch} color="primary">
                            Réinitialiser la recherche
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleOpen()}
                            startIcon={<AddIcon />}
                            color="primary"
                          >
                            Ajouter une performance
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPerformances
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((performance) => (
                      <TableRow
                        key={performance.id}
                        hover
                        sx={{
                          "&:nth-of-type(odd)": {
                            backgroundColor: "action.hover",
                          },
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          sx={{ fontWeight: 500 }}
                        >
                          <Typography variant="body1" fontWeight={500}>
                            {performance.participantName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={performance.critereName}
                            size="small"
                            sx={{
                              backgroundColor: "rgba(3, 105, 85, 0.1)",
                              color: "primary",
                              fontWeight: 500,
                              borderRadius: 1,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={performance.valeur}
                            color="primary"
                            variant="outlined"
                            size="small"
                            sx={{
                              borderRadius: 1,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Chip
                            label={`#${performance.rang}`}
                            color="primary"
                            variant="outlined"
                            size="small"
                            sx={{
                              borderRadius: 1,
                              fontWeight: 600,
                            }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "flex-end",
                              gap: 1,
                            }}
                          >
                            <Tooltip title="Modifier">
                              <IconButton
                                onClick={() => handleOpen(performance)}
                                size="small"
                                sx={{
                                  color: "primary.main",
                                  "&:hover": {
                                    backgroundColor: (theme) =>
                                      theme.palette.primary.light + "22",
                                  },
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer">
                              <IconButton
                                onClick={() => handleDeleteClick(performance)}
                                color="error"
                                size="small"
                                sx={{
                                  "&:hover": {
                                    backgroundColor: (theme) =>
                                      theme.palette.mode === "light"
                                        ? "rgba(211, 47, 47, 0.04)"
                                        : "rgba(239, 83, 80, 0.08)",
                                  },
                                }}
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
          {filteredPerformances.length > 0 && (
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
                filteredPerformances.length > 0 ? page * rowsPerPage + 1 : 0
              }-${Math.min(
                (page + 1) * rowsPerPage,
                filteredPerformances.length
              )} sur ${filteredPerformances.length} performance${
                filteredPerformances.length > 1 ? "s" : ""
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
                count={Math.ceil(filteredPerformances.length / rowsPerPage)}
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

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmationDialog
          open={deleteDialogOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          title="Supprimer la performance"
          message="Êtes-vous sûr de vouloir supprimer cette performance ? Cette action est irréversible."
          itemName={
            performanceToDelete
              ? `Performance de ${performanceToDelete.participantName} (${performanceToDelete.valeur} points)`
              : ''
          }
          confirmText="Supprimer"
          cancelText="Annuler"
        />
      </Box>

      <PerformanceForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        performance={selectedPerformance}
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
    </StyledContainer>
  );
};

export default Performances;
