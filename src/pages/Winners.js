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
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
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
  styled,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  EmojiEvents as WinnerIcon,
} from "@mui/icons-material";
import WinnerForm from "../components/WinnerForm";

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
      theme.palette.mode === "dark"
        ? theme.palette.common.white
        : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: "transparent",
    padding: theme.spacing(1.5, 2),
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

const LoadingContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: 200,
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
}));

const AvatarContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  "& .MuiAvatar-root": {
    width: 40,
    height: 40,
    marginRight: theme.spacing(2),
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
  },
}));

const StatusChip = styled(Chip)(({ status, theme }) => ({
  fontWeight: 500,
  textTransform: "capitalize",
  "&.ranking-1": {
    backgroundColor: "#FFD700",
    color: theme.palette.getContrastText("#FFD700"),
  },
  "&.ranking-2": {
    backgroundColor: "#C0C0C0",
    color: theme.palette.getContrastText("#C0C0C0"),
  },
  "&.ranking-3": {
    backgroundColor: "#CD7F32",
    color: theme.palette.getContrastText("#CD7F32"),
  },
}));

const Winners = () => {
  const theme = useTheme();
  const [winners, setWinners] = useState([]);
  const [filteredWinners, setFilteredWinners] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [winnerToDelete, setWinnerToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const fetchWinners = async () => {
    setLoading(true);
    try {
      const response = await api.get("/gagnants");
      const winnersData = response.data;

      // Récupérer les détails des utilisateurs et des challenges
      const [usersRes, challengesRes] = await Promise.all([
        api.get("/utilisateurs"),
        api.get("/challenges"),
      ]);

      // Enrichir les données des gagnants avec les noms des utilisateurs et des challenges
      const enrichedWinners = winnersData.map((winner) => ({
        ...winner,
        userName:
          usersRes.data.find((u) => u.id === winner.utilisateurId)?.nom ||
          "Utilisateur inconnu",
        challengeName:
          challengesRes.data.find((c) => c.id === winner.challengeId)?.nom ||
          "Challenge inconnu",
      }));

      setWinners(enrichedWinners);
      setFilteredWinners(enrichedWinners);
    } catch (error) {
      console.error("Erreur lors de la récupération des gagnants :", error);
      setSnackbar({
        open: true,
        message: "Erreur lors du chargement des gagnants",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWinners();
  }, []);

  // Filtrer les gagnants selon le terme de recherche
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredWinners(winners);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = winners.filter(
      (winner) =>
        winner.userName.toLowerCase().includes(searchLower) ||
        winner.challengeName.toLowerCase().includes(searchLower) ||
        winner.classement.toString().includes(searchTerm)
    );

    setFilteredWinners(filtered);
    setPage(0);
  }, [searchTerm, winners]);

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpen = (winner = null) => {
    setSelectedWinner(winner);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedWinner(null);
  };

  const handleSubmit = async (winnerData) => {
    try {
      if (selectedWinner) {
        await api.put(`/gagnants/${selectedWinner.id}`, winnerData);
        setSnackbar({
          open: true,
          message: "Gagnant mis à jour avec succès",
          severity: "success",
        });
      } else {
        await api.post("/gagnants", winnerData);
        setSnackbar({
          open: true,
          message: "Gagnant ajouté avec succès",
          severity: "success",
        });
      }
      fetchWinners();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du gagnant :", error);
      setSnackbar({
        open: true,
        message: `Erreur lors de la sauvegarde: ${error.message}`,
        severity: "error",
      });
    }
  };

  const handleDeleteClick = (winner) => {
    setWinnerToDelete(winner);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!winnerToDelete) return;

    try {
      await api.delete(`/gagnants/${winnerToDelete.id}`);
      setSnackbar({
        open: true,
        message: "Gagnant supprimé avec succès",
        severity: "success",
      });
      fetchWinners();
    } catch (error) {
      console.error("Erreur lors de la suppression du gagnant :", error);
      setSnackbar({
        open: true,
        message: `Erreur lors de la suppression: ${error.message}`,
        severity: "error",
      });
    } finally {
      setDeleteDialogOpen(false);
      setWinnerToDelete(null);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  // Pagination logic
  const emptyRows =
    page > 0
      ? Math.max(0, (1 + page) * rowsPerPage - filteredWinners.length)
      : 0;
  const paginatedWinners = filteredWinners.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <StyledContainer maxWidth="xl">
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
      >
        <PageTitle variant="h4">
          <Box display="flex" alignItems="center">
            Gestion des Gagnants
          </Box>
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
          Ajouter un gagnant
        </Button>
      </Box>

      {/* Search Card */}
      <SearchCard elevation={0}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Rechercher un gagnant..."
                value={searchTerm}
                onChange={handleSearchChange}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    backgroundColor: (theme) => theme.palette.background.paper,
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
            <Grid size={{ xs: 12, md: 6 }} sx={{ textAlign: { xs: "left", md: "right" } }}>
              <Chip
                label={`${filteredWinners.length} ${
                  filteredWinners.length > 1 ? "gagnants" : "gagnant"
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

      {/* Winners Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 2,
          overflow: "hidden",
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: "0 4px 20px 0 rgba(0,0,0,0.02)",
          backgroundColor: "background.paper",
        }}
      >
        <TableContainer>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>Utilisateur</TableCell>
                <TableCell>Challenge</TableCell>
                <TableCell align="center">Classement</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 6 }}>
                    <LoadingContainer>
                      <CircularProgress
                        size={32}
                        thickness={4}
                        color="primary"
                      />
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ mt: 2, fontWeight: 500 }}
                      >
                        Chargement des gagnants...
                      </Typography>
                    </LoadingContainer>
                  </TableCell>
                </TableRow>
              ) : filteredWinners.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 8 }}>
                    <Box
                      display="flex"
                      flexDirection="column"
                      alignItems="center"
                    >
                      <WinnerIcon
                        sx={{
                          fontSize: 64,
                          color: "text.disabled",
                          mb: 2,
                          opacity: 0.5,
                        }}
                      />
                      <Typography
                        variant="h6"
                        color="textSecondary"
                        sx={{ fontWeight: 500, mb: 1 }}
                      >
                        {searchTerm
                          ? "Aucun résultat trouvé"
                          : "Aucun gagnant enregistré"}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ maxWidth: 400, textAlign: "center" }}
                      >
                        {searchTerm
                          ? "Aucun gagnant ne correspond à votre recherche. Essayez avec d'autres termes."
                          : "Commencez par ajouter un nouveau gagnant en cliquant sur le bouton ci-dessus."}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedWinners.map((winner) => (
                  <TableRow
                    key={winner.id}
                    hover
                    sx={{
                      "&:last-child td": { borderBottom: 0 },
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                  >
                    <TableCell sx={{ py: 2 }}>
                      <AvatarContainer>
                        <Box>
                          <Typography variant="body1" fontWeight={500}>
                            {winner.userName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {winner.userEmail || winner.utilisateurId}
                          </Typography>
                        </Box>
                      </AvatarContainer>
                    </TableCell>
                    <TableCell sx={{ py: 2 }}>
                      <Typography variant="body1" fontWeight={500}>
                        {winner.challengeName}
                      </Typography>
                    </TableCell>
                    <TableCell align="center" sx={{ py: 2 }}>
                      <StatusChip
                        label={`#${winner.classement}`}
                        className={`ranking-${winner.classement}`}
                        sx={{
                          minWidth: 40,
                          height: 24,
                          fontWeight: 600,
                          "& .MuiChip-label": {
                            px: 1,
                            py: 0.5,
                          },
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={1}>
                        <Tooltip title="Modifier">
                          <IconButton
                            size="small"
                            onClick={() => handleOpen(winner)}
                            sx={{ color: "primary.main" }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton
                            size="small"
                            className="delete"
                            onClick={() => handleDeleteClick(winner)}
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
              filteredWinners.length > 0 ? page * rowsPerPage + 1 : 0
            }-${Math.min(
              (page + 1) * rowsPerPage,
              filteredWinners.length
            )} sur ${filteredWinners.length} gagnant${
              filteredWinners.length > 1 ? "s" : ""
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
                {[5, 10, 25, 50, 100].map((rows) => (
                  <MenuItem key={rows} value={rows}>
                    {rows}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            <Pagination
              count={Math.ceil(filteredWinners.length / rowsPerPage)}
              page={page + 1}
              onChange={(e, value) => setPage(value - 1)}
              color="primary"
              shape="rounded"
              showFirstButton
              showLastButton
              siblingCount={1}
              boundaryCount={1}
              sx={{
                "& .MuiPaginationItem-root": {
                  borderRadius: 8,
                  margin: "0 2px",
                  minWidth: 32,
                  height: 32,
                  "&.Mui-selected": {
                    fontWeight: 600,
                    backgroundColor: "primary.main",
                    color: "primary.contrastText",
                    "&:hover": {
                      backgroundColor: "primary.dark",
                    },
                  },
                  "&:hover": {
                    backgroundColor: "action.hover",
                  },
                },
              }}
            />
          </Box>
        </Box>
      </Paper>

      {/* Winner Form Dialog */}
      <WinnerForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        winner={selectedWinner}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        aria-labelledby="delete-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: 2,
            minWidth: 400,
          },
        }}
      >
        <DialogTitle
          id="delete-dialog-title"
          sx={{
            bgcolor: "background.paper",
            borderBottom: `1px solid ${theme.palette.divider}`,
            py: 2,
            px: 3,
          }}
        >
          <Box display="flex" alignItems="center">
            <DeleteIcon color="error" sx={{ mr: 1 }} />
            <Typography variant="h6" component="span">
              Confirmer la suppression
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ py: 3, px: 3 }}>
          <DialogContentText>
            Êtes-vous sûr de vouloir supprimer ce gagnant ? Cette action est
            irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions
          sx={{
            px: 3,
            py: 2,
            bgcolor: "background.default",
            borderTop: `1px solid ${theme.palette.divider}`,
            "& > *:not(:first-of-type)": {
              ml: 1,
            },
          }}
        >
          <Button
            onClick={() => setDeleteDialogOpen(false)}
            variant="outlined"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              px: 3,
              py: 0.75,
              borderColor: "divider",
              "&:hover": {
                borderColor: "text.secondary",
              },
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            sx={{
              borderRadius: 2,
              textTransform: "none",
              px: 3,
              py: 0.75,
              "&:hover": {
                backgroundColor: "error.dark",
              },
            }}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </StyledContainer>
  );
};

export default Winners;
