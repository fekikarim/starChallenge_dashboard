import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import api from "../utils/api";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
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
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import TierForm from "../components/TierForm";
import DeleteConfirmationDialog from "../components/DeleteConfirmationDialog";

// Custom styled components (copied from Criteria.js)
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
    color: theme.palette.mode === "dark" ? "#ffffff" : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: "transparent",
    whiteSpace: 'nowrap',
    padding: theme.spacing(1.5, 2),
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
  '&:first-of-type': {
    paddingLeft: theme.spacing(3),
  },
  '&:last-child': {
    paddingRight: theme.spacing(3),
  },
}));

const DescriptionCell = styled(Box)(({ theme }) => ({
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  maxWidth: '300px',
  [theme.breakpoints.down('md')]: {
    maxWidth: '200px',
  },
}));

const ResponsiveTableContainer = styled(TableContainer)({
  overflowX: 'auto',
  '&::-webkit-scrollbar': {
    height: '6px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '3px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
});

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

const Tiers = () => {
  const theme = useTheme();
  const [tiers, setTiers] = useState([]);
  const [filteredTiers, setFilteredTiers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tierToDelete, setTierToDelete] = useState(null);

  const fetchTiers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/paliers");
      setTiers(response.data);
      setFilteredTiers(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des paliers :", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Gestion du changement de nombre de lignes par page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Filtrer les paliers selon le terme de recherche
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredTiers(tiers);
      setPage(0);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = tiers.filter(tier => 
      (tier.nom?.toLowerCase() || '').includes(searchLower) ||
      (tier.description?.toLowerCase() || '').includes(searchLower) ||
      (tier.seuilMin?.toString() || '').includes(searchTerm) ||
      (tier.couleur?.toLowerCase() || '').includes(searchLower)
    );

    setFilteredTiers(filtered);
    setPage(0);
  }, [searchTerm, tiers]);

  // Calcul des lignes vides pour l'affichage
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredTiers.length) : 0;

  useEffect(() => {
    fetchTiers();
  }, []);

  const handleOpen = (tier = null) => {
    setSelectedTier(tier);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedTier(null);
  };

  const handleSubmit = async (tierData) => {
    try {
      if (selectedTier) {
        await api.put(`/paliers/${selectedTier.id}`, tierData);
      } else {
        await api.post("/paliers", tierData);
      }
      fetchTiers();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du palier :", error);
    }
  };

  const handleDeleteClick = (tierId) => {
    setTierToDelete(tierId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!tierToDelete) return;
    
    try {
      await api.delete(`/paliers/${tierToDelete}`);
      fetchTiers();
      setDeleteDialogOpen(false);
      setTierToDelete(null);
    } catch (error) {
      console.error("Erreur lors de la suppression du palier :", error);
      setDeleteDialogOpen(false);
      setTierToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setTierToDelete(null);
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
            Gestion des Paliers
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
            Ajouter un Palier
          </Button>
        </Box>
        <SearchCard>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher par nom ou étoiles..."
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
                  label={`${filteredTiers.length} ${
                    filteredTiers.length > 1
                      ? "paliers"
                      : "palier"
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
            borderRadius: 3,
            border: `1px solid ${theme.palette.divider}`,
            overflow: 'hidden',
            position: 'relative',
            minHeight: isLoading ? '400px' : 'auto',
          }}
        >
          {isLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '300px',
              }}
            >
              <CircularProgress />
            </Box>
          ) : (
            <ResponsiveTableContainer>
              <Table sx={{ minWidth: 800 }}>
              <StyledTableHead>
                <TableRow>
                  <StyledTableCell>Nom</StyledTableCell>
                  <StyledTableCell align="center">Étoiles minimales</StyledTableCell>
                  <StyledTableCell>Description</StyledTableCell>
                  <StyledTableCell align="right">Actions</StyledTableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {filteredTiers.length === 0 ? (
                  <TableRow>
                    <StyledTableCell colSpan={4} align="center" sx={{ py: 6 }}>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 2,
                          p: 2,
                        }}
                      >
                        <Box
                          sx={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            bgcolor: theme.palette.action.hover,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: 1,
                          }}
                        >
                          <SearchIcon color="disabled" fontSize="large" />
                        </Box>
                        <Typography variant="h6" color="textSecondary" align="center">
                          {searchTerm
                            ? "Aucun résultat trouvé"
                            : "Aucun palier disponible"}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" align="center" sx={{ maxWidth: '400px', mb: 2 }}>
                          {searchTerm
                            ? `Aucun palier ne correspond à "${searchTerm}". Essayez de modifier vos critères de recherche.`
                            : "Commencez par ajouter votre premier palier pour l'afficher ici."}
                        </Typography>
                        <Button
                          variant={searchTerm ? "outlined" : "contained"}
                          onClick={() => searchTerm ? setSearchTerm("") : handleOpen()}
                          color="primary"
                          startIcon={searchTerm ? <RefreshIcon /> : <AddIcon />}
                        >
                          {searchTerm ? "Réinitialiser la recherche" : "Ajouter un palier"}
                        </Button>
                      </Box>
                    </StyledTableCell>
                  </TableRow>
                ) : (
                  <>
                    {filteredTiers
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((tier) => (
                        <TableRow key={tier.id} hover>
                          <StyledTableCell>
                            <Box sx={{ fontWeight: 500 }}>{tier.nom}</Box>
                          </StyledTableCell>
                          <StyledTableCell align="center">
                            <Chip
                              label={tier.etoilesMin}
                              color="primary"
                              size="small"
                              variant="outlined"
                              sx={{
                                fontWeight: 600,
                                minWidth: '36px',
                                '& .MuiChip-label': {
                                  px: 1,
                                },
                              }}
                            />
                          </StyledTableCell>
                          <StyledTableCell>
                            {tier.description ? (
                              <Tooltip title={tier.description} placement="top" arrow>
                                <DescriptionCell>
                                  {tier.description}
                                </DescriptionCell>
                              </Tooltip>
                            ) : (
                              <Typography variant="body2" color="textSecondary" fontStyle="italic">
                                Aucune description
                              </Typography>
                            )}
                          </StyledTableCell>
                          <StyledTableCell align="right">
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                              <Tooltip title="Modifier">
                                <IconButton
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpen(tier);
                                  }}
                                  size="small"
                                  sx={{
                                    color: 'primary.main',
                                    '&:hover': {
                                      color: 'primary.main',
                                      backgroundColor: 'action.hover',
                                    },
                                  }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer">
                                <IconButton
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClick(tier.id);
                                  }}
                                  size="small"
                                  sx={{
                                    color: 'error.main',
                                    '&:hover': {
                                      color: "error.main",
                                      backgroundColor: 'action.hover',
                                    },
                                  }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </StyledTableCell>
                        </TableRow>
                      ))}
                    {emptyRows > 0 && (
                      <TableRow style={{ height: 53 * emptyRows }}>
                        <StyledTableCell colSpan={4} />
                      </TableRow>
                    )}
                  </>
                )}
              </TableBody>
              </Table>
            </ResponsiveTableContainer>
          )}
          
          {/* Pagination */}
          {filteredTiers.length > 0 && !isLoading && (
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
                  filteredTiers.length > 0 ? page * rowsPerPage + 1 : 0
                }-${Math.min(
                  (page + 1) * rowsPerPage,
                  filteredTiers.length
                )} sur ${filteredTiers.length} palier${
                  filteredTiers.length > 1 ? "s" : ""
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
                  count={Math.ceil(filteredTiers.length / rowsPerPage)}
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
      </Box>
      <TierForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        tier={selectedTier}
      />
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Supprimer le palier"
        contentText="Êtes-vous sûr de vouloir supprimer ce palier ? Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </StyledContainer>
  );
};

export default Tiers;
