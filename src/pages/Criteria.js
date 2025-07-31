import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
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
  styled,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import CriterionForm from "../components/CriterionForm";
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

const Criteria = () => {
  const theme = useTheme();
  const [criteria, setCriteria] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedCriterion, setSelectedCriterion] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [criterionToDelete, setCriterionToDelete] = useState(null);

  const fetchCriteria = async () => {
    try {
      const [criteriaRes, challengesRes] = await Promise.all([
        api.get("/criteres"),
        api.get("/challenges")
      ]);

      // Enrich criteria with challenge names
      const enrichedCriteria = criteriaRes.data.map(criterion => {
        const challenge = challengesRes.data.find(c => c.id === criterion.challengeId);
        return {
          ...criterion,
          challengeName: challenge ? challenge.nom : "Challenge inconnu"
        };
      });

      setCriteria(enrichedCriteria);
    } catch (error) {
      console.error("Erreur lors de la récupération des critères :", error);
    }
  };

  useEffect(() => {
    fetchCriteria();
  }, []);

  const handleOpen = (criterion = null) => {
    setSelectedCriterion(criterion);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedCriterion(null);
  };

  const handleSubmit = async (criterionData) => {
    try {
      if (selectedCriterion) {
        await api.put(`/criteres/${selectedCriterion.id}`, criterionData);
      } else {
        await api.post("/criteres", criterionData);
      }
      fetchCriteria();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du critère :", error);
    }
  };

  const handleDeleteClick = (criterion) => {
    setCriterionToDelete(criterion);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!criterionToDelete) return;
    
    try {
      await api.delete(`/criteres/${criterionToDelete.id}`);
      setDeleteDialogOpen(false);
      fetchCriteria();
    } catch (error) {
      console.error("Erreur lors de la suppression du critère :", error);
    } finally {
      setCriterionToDelete(null);
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setCriterionToDelete(null);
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

  // Filter criteria based on search term
  const filteredCriteria = React.useMemo(() => {
    return criteria
      .filter(
        (criterion) =>
          criterion &&
          criterion.id &&
          ((criterion.nom?.toLowerCase() || "").includes(
            searchTerm.toLowerCase()
          ) ||
            (criterion.challengeId?.toLowerCase() || "").includes(
              searchTerm.toLowerCase()
            ))
      )
      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  }, [criteria, searchTerm, page, rowsPerPage]);

  // Reset to first page when search changes
  React.useEffect(() => {
    setPage(0);
  }, [searchTerm]);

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
            Gestion des Critères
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
            Nouveau Critère
          </Button>
        </Box>

        <SearchCard elevation={0}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher un critère..."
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
                  label={`${filteredCriteria.length} ${
                    filteredCriteria.length > 1 ? "critères" : "critère"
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
          <TableContainer sx={{ maxHeight: "calc(100vh - 300px)" }}>
            <Table stickyHeader>
              <StyledTableHead>
                <TableRow>
                  <TableCell>Nom</TableCell>
                  <TableCell align="right">Poids</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Challenge</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {filteredCriteria.length > 0 ? (
                  filteredCriteria.map((criterion) => (
                    <TableRow
                      key={criterion.id}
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
                        {criterion.nom}
                      </TableCell>
                      <TableCell align="right">
                        <Chip
                          label={criterion.poids}
                          color="primary"
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>
                        {criterion.type ? (
                          <Chip
                            label={criterion.type}
                            color="secondary"
                            size="small"
                            variant="outlined"
                          />
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Non défini
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{criterion.challengeName}</TableCell>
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
                              onClick={() => handleOpen(criterion)}
                              size="small"
                              sx={{
                                color: "primary.main",
                                "&:hover": {
                                  backgroundColor:
                                    theme.palette.primary.light + "22",
                                },
                              }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              color="error"
                              onClick={() => handleDeleteClick(criterion)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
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
                            ? "Aucun critère trouvé"
                            : "Aucun critère disponible"}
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
                            Ajouter un critère
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination */}
          {criteria.length > 0 && (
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
                  criteria.length > 0 ? page * rowsPerPage + 1 : 0
                }-${Math.min((page + 1) * rowsPerPage, criteria.length)} sur ${
                  criteria.length
                } critère${criteria.length > 1 ? "s" : ""}`}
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
                  count={Math.ceil(criteria.length / rowsPerPage)}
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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Supprimer le critère"
        message="Êtes-vous sûr de vouloir supprimer ce critère ? Cette action est irréversible."
        itemName={criterionToDelete ? criterionToDelete.nom : ''}
        confirmText="Supprimer le critère"
        cancelText="Annuler"
      />

      <CriterionForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        criterion={selectedCriterion}
      />
    </StyledContainer>
  );
};

export default Criteria;
