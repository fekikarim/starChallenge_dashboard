import React, { useState, useEffect } from 'react';
import { TextField, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import api from '../utils/api';

const PerformanceForm = ({ open, handleClose, handleSubmit, performance }) => {
  const [formData, setFormData] = useState({
    participantId: '',
    critereId: '',
    valeur: '',
    rang: '',
  });
  const [errors, setErrors] = useState({});
  const [participants, setParticipants] = useState([]);
  const [criteria, setCriteria] = useState([]);

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const response = await api.get('/participants');
        setParticipants(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des participants :', error);
      }
    };
    const fetchCriteria = async () => {
      try {
        const response = await api.get('/criteres');
        setCriteria(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des critères :', error);
      }
    };
    fetchParticipants();
    fetchCriteria();
  }, []);

  useEffect(() => {
    if (performance) {
      let critereId = '';
      if (performance.details) {
        try {
          critereId = JSON.parse(performance.details).critereId || '';
        } catch {}
      }
      setFormData({
        participantId: performance.participantId || '',
        critereId: critereId,
        valeur: performance.valeur || '',
        rang: performance.rang || '',
      });
    } else {
      setFormData({
        participantId: '',
        critereId: '',
        valeur: '',
        rang: '',
      });
    }
    setErrors({});
  }, [performance]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  // Validation avancée
  const validate = () => {
    const newErrors = {};
    if (!formData.participantId) newErrors.participantId = 'Participant requis';
    if (!formData.critereId) newErrors.critereId = 'Critère requis';
    if (!formData.valeur || isNaN(formData.valeur)) newErrors.valeur = 'Valeur numérique requise';
    if (!formData.rang || isNaN(formData.rang) || Number(formData.rang) <= 0) newErrors.rang = 'Rang numérique positif requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    // details doit être un JSON string avec critereId
    const payload = {
      id: performance && performance.id ? performance.id : `PERF_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
      participantId: formData.participantId,
      valeur: parseFloat(formData.valeur),
      rang: parseInt(formData.rang, 10),
      details: JSON.stringify({ critereId: formData.critereId })
    };
    console.log('[PerformanceForm] Payload envoyé:', payload);
    handleSubmit(payload);
  };

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogTitle>{performance ? 'Modifier la Performance' : 'Ajouter une Performance'}</DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          <FormControl fullWidth margin="dense" error={!!errors.participantId}>
            <InputLabel>Participant</InputLabel>
            <Select
              name="participantId"
              value={formData.participantId}
              onChange={handleChange}
              required
            >
              {participants.map((participant) => (
                <MenuItem key={participant.id} value={participant.id}>
                  {participant.utilisateurId}
                </MenuItem>
              ))}
            </Select>
            {errors.participantId && <span style={{ color: 'red', fontSize: 12 }}>{errors.participantId}</span>}
          </FormControl>
          <FormControl fullWidth margin="dense" error={!!errors.critereId}>
            <InputLabel>Critère</InputLabel>
            <Select
              name="critereId"
              value={formData.critereId}
              onChange={handleChange}
              required
            >
              {criteria.map((critere) => (
                <MenuItem key={critere.id} value={critere.id}>
                  {critere.nom}
                </MenuItem>
              ))}
            </Select>
            {errors.critereId && <span style={{ color: 'red', fontSize: 12 }}>{errors.critereId}</span>}
          </FormControl>
          <TextField
            margin="dense"
            name="valeur"
            label="Valeur"
            type="number"
            fullWidth
            value={formData.valeur}
            onChange={handleChange}
            error={!!errors.valeur}
            helperText={errors.valeur}
            required
          />
          <TextField
            margin="dense"
            name="rang"
            label="Rang"
            type="number"
            fullWidth
            value={formData.rang}
            onChange={handleChange}
            error={!!errors.rang}
            helperText={errors.rang}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Annuler</Button>
          <Button type="submit" color="primary">Soumettre</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default PerformanceForm;