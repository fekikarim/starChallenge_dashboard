// @ts-check
/** @typedef {import('../types/offres').Offer} Offer */
/** @typedef {import('../types/offres').ParticipantDTO} ParticipantDTO */
/** @typedef {import('../types/offres').CritereDTO} CritereDTO */

import React, { useEffect, useMemo, useState } from 'react';
import { Box, Card, CardContent, Typography, TextField, InputAdornment, Grid, Chip, Stack, MenuItem, Select, FormControl, InputLabel, Button, Switch, FormControlLabel, Snackbar, Alert, Tooltip, Divider, List, ListItem, ListItemText } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { fetchMockOffres, simulateVente, fetchParticipants, fetchCriteres, fetchMockLog } from '../services/mockService';
import { REGION_TYPES, DEFAULT_REGION } from '../constants/regions';

export default function MockOffers() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  /** @type {[Offer[], Function]} */
  const [offers, setOffers] = useState([]);
  const [error, setError] = useState('');

  // Simulation form state
  const [region, setRegion] = useState(DEFAULT_REGION); // 'rurale' | 'urbaine'
  const [loyalty, setLoyalty] = useState(false);
  /** @type {[ParticipantDTO[], Function]} */
  const [participants, setParticipants] = useState([]);
  /** @type {[CritereDTO[], Function]} */
  const [criteres, setCriteres] = useState([]);
  const [participantId, setParticipantId] = useState('');
  const [critereId, setCritereId] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [salesLog, setSalesLog] = useState([]);
  const [logLimit, setLogLimit] = useState(10);

  const categories = useMemo(() => {
    const set = new Set(offers.map(o => (o.category || '')));
    return Array.from(set).filter(Boolean).sort();
  }, [offers]);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const res = await fetchMockOffres({ q, category: category || undefined });
      setOffers(res.data || []);
    } catch (e) {
      setError(e.message || 'Erreur de chargement');
    } finally { setLoading(false); }
  };

  const loadRefs = async () => {
    try {
      const [p, c] = await Promise.all([fetchParticipants(), fetchCriteres()]);
      // Controllers likely return arrays or objects; normalize to arrays
      const pList = Array.isArray(p) ? p : (p.data || p.items || []);
      const cList = Array.isArray(c) ? c : (c.data || c.items || []);
      setParticipants(pList);
      setCriteres(cList);
    } catch (e) {
      // ignore silently but show in console for dev
      // eslint-disable-next-line no-console
      console.warn('Refs load failed', e);
    }
  };

  const loadLog = async () => {
    try {
      const res = await fetchMockLog();
      const list = Array.isArray(res) ? res : (res.data || res.items || []);
      setSalesLog(list);
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => { load(); loadRefs(); loadLog(); /* initial */ }, []);

  /** @param {Offer} offer */
  const handleSimulate = async (offer) => {
    try {
      const payload = {
        offerId: offer.id,
        contractValue: (offer.criteria?.min_contract_value || 100) + 1,
        regionType: region,
        loyaltyCount: loyalty ? 1 : 0,
        cancelled: false,
        extra: {},
        participantId: participantId || undefined,
        critereId: critereId || undefined
      };
      const res = await simulateVente(payload);
      const s = res.sale.scoring;
      const parts = [`+${s.total} points`, `base ${s.base}`, `région +${s.regionalBonus}`, `fidélité +${s.loyaltyBonus}`];
      const scoreInfo = participantId && res.participantScore != null ? ` | Score participant: ${res.participantScore}` : '';
      setToast({ open: true, message: `Vente simulée (${offer.code}): ${parts.join(', ')}${scoreInfo}`, severity: 'success' });
      // Refresh participants to reflect new score
      await loadRefs();
      await loadLog();
    } catch (e) {
      setToast({ open: true, message: 'Echec simulation: ' + (e.message || ''), severity: 'error' });
    }
  };

  // Validation: participant and critere must both be selected or both empty
  const invalidSelection = (!!participantId) !== (!!critereId);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Offres STAR Assurance (Mock)</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField size="small" fullWidth placeholder="Rechercher (nom, code, description)" value={q}
          onChange={(e) => setQ(e.target.value)}
          InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }} />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Catégorie</InputLabel>
          <Select label="Catégorie" value={category} onChange={(e) => setCategory(e.target.value)}>
            <MenuItem value=""><em>Toutes</em></MenuItem>
            {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={load} disabled={loading}>Filtrer</Button>
      </Stack>

      {/* Simulation form controls */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Région</InputLabel>
          <Select label="Région" value={region} onChange={(e) => setRegion(e.target.value)}>
            {REGION_TYPES.map(r => (
              <MenuItem key={r.value} value={r.value}>{r.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel control={<Switch checked={loyalty} onChange={(e) => setLoyalty(e.target.checked)} />} label="Client fidèle (+5)" />
        <FormControl size="small" sx={{ minWidth: 220 }} error={invalidSelection && !!participantId}>
          <InputLabel>Participant</InputLabel>
          <Select label="Participant" value={participantId} onChange={(e) => setParticipantId(e.target.value)}>
            <MenuItem value=""><em>Optionnel</em></MenuItem>
            {participants.map(p => (
              <MenuItem key={p.id} value={p.id}>{p.id} — Score: {p.scoreTotal}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 220 }} error={invalidSelection && !!critereId}>
          <InputLabel>Critère</InputLabel>
          <Select label="Critère" value={critereId} onChange={(e) => setCritereId(e.target.value)}>
            <MenuItem value=""><em>Optionnel</em></MenuItem>
            {criteres.map(c => (
              <MenuItem key={c.id} value={c.id}>{c.nom} (poids {c.poids})</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      {invalidSelection && (
        <Typography color="warning.main" sx={{ mb: 2 }}>
          Sélection invalide: choisissez à la fois un participant et un critère, ou laissez les deux vides.
        </Typography>
      )}
      {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
      <Grid container spacing={2}>
        {offers.map(offer => (
          <Grid item xs={12} md={6} lg={4} key={offer.id}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <Chip label={offer.code} size="small" />
                  <Chip label={offer.category} size="small" color="secondary" />
                  <Chip label={`Poids ${offer.base_points}`} size="small" color="primary" />
                </Stack>
                <Typography variant="h6">{offer.name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>{offer.description}</Typography>
                <Tooltip title={invalidSelection ? 'Choisissez participant et critère ensemble' : ''}>
                  <span>
                    <Button size="small" variant="outlined" onClick={() => handleSimulate(offer)} disabled={invalidSelection}>Simuler vente</Button>
                  </span>
                </Tooltip>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 3 }} />
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} sx={{ mb: 1 }}>
        <Typography variant="h6">Journal des ventes (Mock)</Typography>
        <Stack direction="row" spacing={1}>
          <TextField size="small" type="number" label="Afficher les N dernières" value={logLimit}
            onChange={(e) => setLogLimit(Math.max(1, Number(e.target.value) || 10))} sx={{ width: 200 }} />
          <Button onClick={loadLog} variant="text">Rafraîchir</Button>
        </Stack>
      </Stack>
      <Card variant="outlined">
        <CardContent>
          <List dense>
            {salesLog.slice(-logLimit).reverse().map((entry, idx) => {
              const s = entry?.scoring || entry?.sale?.scoring;
              const ts = entry?.timestamp || entry?.sale?.timestamp;
              const code = entry?.offerCode || entry?.offerId || entry?.sale?.offerId;
              const total = s?.total;
              return (
                <ListItem key={idx} divider>
                  <ListItemText
                    primary={`[${ts || '—'}] Offre ${code || '—'} : ${total != null ? '+' + total + ' pts' : '—'}`}
                    secondary={s ? `Base ${s.base}, Région +${s.regionalBonus}, Fidélité +${s.loyaltyBonus}, Malus ${s.cancellationMalus}` : undefined}
                  />
                </ListItem>
              );
            })}
          </List>
          {salesLog.length === 0 && (
            <Typography variant="body2" color="text.secondary">Aucune vente mock enregistrée pour le moment.</Typography>
          )}
        </CardContent>
      </Card>

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert onClose={() => setToast({ ...toast, open: false })} severity={toast.severity} sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
