import React from 'react';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  Box,
  useTheme,
} from '@mui/material';
import { Warning as WarningIcon } from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import { useState } from 'react';

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: 12,
    width: '100%',
    maxWidth: 450,
    margin: theme.spacing(2),
    overflow: 'hidden',
  },
  '& .MuiDialogContent-root': {
    padding: theme.spacing(0, 3, 2, 3),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(0, 3, 3, 3),
    '& > *': {
      margin: theme.spacing(0.5, 1),
    },
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(2, 3, 1.5, 3),
  margin: 0,
  '& .MuiTypography-h6': {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    fontWeight: 600,
    fontSize: '1.25rem',
    color: theme.palette.error.main,
    margin: 0,
    lineHeight: 1.5,
  },
}));

const StyledDialogContent = styled(DialogContent)(({ theme }) => ({
  padding: theme.spacing(0, 3, 2, 3),
  '& .MuiDialogContentText-root': {
    color: theme.palette.text.secondary,
    lineHeight: 1.6,
    fontSize: '0.9375rem',
    marginTop: theme.spacing(2),
    '& + div': {
      marginTop: theme.spacing(2),
    },
  },
}));

const StyledDialogActions = styled(DialogActions)(({ theme }) => ({
  padding: theme.spacing(2, 0, 0, 0),
  justifyContent: 'flex-end',
  gap: theme.spacing(1.5),
  '& > *': {
    margin: 0,
  },
}));

const DeleteButton = styled(Button)(({ theme }) => ({
  backgroundColor: theme.palette.error.main,
  color: theme.palette.error.contrastText,
  '&:hover': {
    backgroundColor: theme.palette.error.dark,
  },
  padding: theme.spacing(0.75, 2),
  textTransform: 'none',
  fontWeight: 500,
  borderRadius: 8,
  boxShadow: 'none',
}));

const CancelButton = styled(Button)(({ theme }) => ({
  color: theme.palette.text.secondary,
  border: `1px solid ${theme.palette.divider}`,
  padding: theme.spacing(0.75, 2),
  textTransform: 'none',
  fontWeight: 500,
  borderRadius: 8,
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

const DeleteConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirmer la suppression",
  message = "Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.",
  confirmText = "Supprimer",
  cancelText = "Annuler",
  itemName = "",
}) => {
  const theme = useTheme();
  const [disabled] = useState(false);

  return (
    <StyledDialog
      open={open}
      onClose={onClose}
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-description"
    >
      
      <StyledDialogTitle id="delete-dialog-title">
        <Box display="flex" alignItems="center">
          <WarningIcon fontSize="medium" sx={{ mr: 1.5 }} />
          <span>{title}</span>
        </Box>
      </StyledDialogTitle>
      
      <StyledDialogContent>
        <DialogContentText id="delete-dialog-description">
          {message}
        </DialogContentText>
        {itemName && (
          <Box
            sx={{
              mt: 2,
              p: 1.5,
              backgroundColor: theme.palette.mode === 'light' 
                ? 'rgba(0, 0, 0, 0.02)' 
                : 'rgba(255, 255, 255, 0.04)',
              borderRadius: 1,
              borderLeft: `3px solid ${theme.palette.error.main}`,
              fontStyle: 'normal',
              fontSize: '0.9em',
              color: theme.palette.text.primary,
            }}
          >
            {itemName}
          </Box>
        )}
      </StyledDialogContent>
      
      <StyledDialogActions>
        <CancelButton 
          onClick={onClose}
          disabled={disabled}
          variant="outlined"
        >
          {cancelText}
        </CancelButton>
        <DeleteButton
          onClick={onConfirm}
          variant="contained"
          autoFocus
          disabled={disabled}
        >
          {confirmText}
        </DeleteButton>
      </StyledDialogActions>
    </StyledDialog>
  );
};

export default DeleteConfirmationDialog;
