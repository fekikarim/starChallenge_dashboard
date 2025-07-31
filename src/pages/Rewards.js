import React, { useState, useEffect } from "react";
import { useTheme } from "@mui/material/styles";
import api from "../utils/api";
import DeleteConfirmationDialog from "../components/DeleteConfirmationDialog";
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
import RewardForm from "../components/RewardForm";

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
  boxShadow: "none",
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  marginBottom: theme.spacing(3),
  "& .MuiCardContent-root": {
    padding: theme.spacing(2, 3),
  },
}));

const Rewards = () => {
  const theme = useTheme();
  const [rewards, setRewards] = useState([]);
  const [open, setOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rewardToDelete, setRewardToDelete] = useState(null);
  const [selectedReward, setSelectedReward] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filteredRewards, setFilteredRewards] = useState([]);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchRewards = async () => {
    try {
      const [rewardsRes, tiersRes] = await Promise.all([
        api.get("/recompenses"),
        api.get("/paliers")
      ]);

      // Enrichir les données des récompenses avec les noms des paliers
      const enrichedRewards = rewardsRes.data.map(reward => {
        const tier = tiersRes.data.find(t => t.id === reward.palierId);
        return {
          ...reward,
          tierName: tier ? tier.nom : "Palier inconnu"
        };
      });

      setRewards(enrichedRewards);
      setFilteredRewards(enrichedRewards);
    } catch (error) {
      console.error("Erreur lors de la récupération des récompenses :", error);
    }
  };

  // Gestion du changement de nombre de lignes par page
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Calcul des lignes vides pour maintenir une hauteur cohérente du tableau
  const emptyRows =
    page > 0
      ? Math.max(0, (1 + page) * rowsPerPage - filteredRewards.length)
      : 0;

  useEffect(() => {
    fetchRewards();
  }, []);

  const handleOpen = (reward = null) => {
    setSelectedReward(reward);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedReward(null);
  };

  const handleSubmit = async (rewardData) => {
    try {
      if (selectedReward) {
        await api.put(`/recompenses/${selectedReward.id}`, rewardData);
      } else {
        await api.post("/recompenses", rewardData);
      }
      fetchRewards();
      handleClose();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde de la récompense :", error);
    }
  };

  const handleDeleteClick = (reward) => {
    setRewardToDelete(reward);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!rewardToDelete) return;
    
    setIsDeleting(true);
    try {
      await api.delete(`/recompenses/${rewardToDelete.id}`);
      fetchRewards();
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error("Erreur lors de la suppression de la récompense :", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Filtrer les récompenses selon le terme de recherche
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredRewards(rewards);
      setPage(0);
      return;
    }

    const searchLower = searchTerm.toLowerCase();
    const filtered = rewards.filter(
      (reward) =>
        (reward.type?.toLowerCase() || "").includes(searchLower) ||
        (reward.description?.toLowerCase() || "").includes(searchLower) ||
        (String(reward.palierId)?.toLowerCase() || "").includes(searchLower)
    );

    setFilteredRewards(filtered);
    setPage(0);
  }, [searchTerm, rewards]);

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
            Gestion des Récompenses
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
            Ajouter une récompense
          </Button>
        </Box>

        <SearchCard>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Rechercher par nom, description ou palier..."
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
                  label={`${filteredRewards.length} ${
                    filteredRewards.length > 1 ? "récompenses" : "récompense"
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
      </Box>
      <Paper
        elevation={0}
        sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}
      >
        <TableContainer>
          <Table>
            <StyledTableHead>
              <TableRow>
                <TableCell>Type</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Palier</TableCell>
                <TableCell align="right">Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </StyledTableHead>
            <TableBody>
              {filteredRewards.length > 0 ? (
                <>
                  {filteredRewards
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((reward) => (
                      <TableRow key={reward.id} hover>
                        <TableCell>{reward.type}</TableCell>
                        <TableCell>{reward.description}</TableCell>
                        <TableCell>
                          <Chip
                            label={reward.tierName || "N/A"}
                            color="primary"
                            variant="outlined"
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          {reward.dateAttribution
                            ? new Date(
                                reward.dateAttribution
                              ).toLocaleDateString()
                            : "-"}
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
                                onClick={() => handleOpen(reward)}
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
                                onClick={() => handleDeleteClick(reward)}
                                size="small"
                                disabled={isDeleting}
                                sx={{
                                  color: "error.main",
                                  "&:hover": {
                                    backgroundColor:
                                      theme.palette.error.light + "22",
                                  },
                                  '&.Mui-disabled': {
                                    color: theme.palette.action.disabled,
                                  },
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}

                  {emptyRows > 0 && (
                    <TableRow style={{ height: 53 * emptyRows }}>
                      <TableCell colSpan={5} />
                    </TableRow>
                  )}
                </>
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
                          ? "Aucune récompense trouvée"
                          : "Aucune récompense disponible"}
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
                          Ajouter une récompense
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
        {filteredRewards.length > 0 && (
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
                filteredRewards.length > 0 ? page * rowsPerPage + 1 : 0
              }-${Math.min(
                (page + 1) * rowsPerPage,
                filteredRewards.length
              )} sur ${filteredRewards.length} récompense${
                filteredRewards.length > 1 ? "s" : ""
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
                count={Math.ceil(filteredRewards.length / rowsPerPage)}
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
      <RewardForm
        open={open}
        handleClose={handleClose}
        handleSubmit={handleSubmit}
        reward={selectedReward}
      />
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Supprimer la récompense"
        content={
          <>
            Êtes-vous sûr de vouloir supprimer la récompense <strong>"{rewardToDelete?.type}"</strong> ?
            <br />
            Cette action est irréversible.
          </>
        }
        confirmText={isDeleting ? "Suppression en cours..." : "Supprimer"}
        confirmButtonProps={{
          disabled: isDeleting,
          loading: isDeleting,
        }}
      />
    </StyledContainer>
  );
};

export default Rewards;
