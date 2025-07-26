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
import TierForm from "../components/TierForm";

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
    color:
      theme.palette.mode === "dark" ? "#ffffff" : theme.palette.primary.main,
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: "transparent",
  },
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

const Tiers = () => {
  const theme = useTheme();
  const [tiers, setTiers] = useState([]);
  const [filteredTiers, setFilteredTiers] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchTiers = async () => {
    try {
      const response = await api.get("/paliers");
      setTiers(response.data);
      setFilteredTiers(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des paliers :", error);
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

  const handleDelete = async (tierId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce palier ?")) {
      try {
        await api.delete(`/paliers/${tierId}`);
        fetchTiers();
      } catch (error) {
        console.error("Erreur lors de la suppression du palier :", error);
      }
    }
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
          sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}
        >
          <TableContainer>
            <Table>
              <StyledTableHead>
                <TableRow>
                  <TableCell>Nom</TableCell>
                  <TableCell align="right">Étoiles minimales</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </StyledTableHead>
              <TableBody>
                {filteredTiers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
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
                            ? "Aucun palier trouvé"
                            : "Aucun palier disponible"}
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
                            Ajouter un palier
                          </Button>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {filteredTiers
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((tier) => (
                        <TableRow key={tier.id} hover>
                          <TableCell>{tier.nom}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={tier.etoilesMin}
                              color="primary"
                              size="small"
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>{tier.description}</TableCell>
                          <TableCell align="right">
                            <Tooltip title="Modifier">
                              <IconButton
                                onClick={() => handleOpen(tier)}
                                size="small"
                                sx={{ mr: 1 }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer">
                              <IconButton
                                onClick={() => handleDelete(tier.id)}
                                size="small"
                                color="error"
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    {emptyRows > 0 && (
                      <TableRow style={{ height: 53 * emptyRows }}>
                        <TableCell colSpan={4} />
                      </TableRow>
                    )}
                  </>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          
          {/* Pagination */}
          {filteredTiers.length > 0 && (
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
    </StyledContainer>
  );
};

export default Tiers;
