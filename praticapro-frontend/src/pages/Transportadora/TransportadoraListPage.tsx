import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import type { Transportadora } from '../../types/Transportadora';
import { transportadoraService } from './transportadora.service';

export default function TransportadoraListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Transportadora[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluir, setExcluir] = useState<string | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try { setItens(await transportadoraService.listar()); }
    catch { setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' }); }
    finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, []);

  const confirmarExclusao = async () => {
    if (!excluir) return;
    try {
      await transportadoraService.deletar(excluir);
      setSnack({ open: true, msg: 'Transportadora excluída', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluir(null); }
  };

  const columns: GridColDef[] = [
    { field: 'cpfCnpj', headerName: 'CPF/CNPJ', width: 150 },
    { field: 'transportadora', headerName: 'Nome / Razão Social', flex: 2 },
    { field: 'apelido', headerName: 'Apelido', flex: 1 },
    {
      field: 'tipo', headerName: 'Tipo', width: 80,
      valueFormatter: (v) => v === 1 ? 'PF' : v === 2 ? 'PJ' : '',
    },
    { field: 'antt', headerName: 'ANTT', width: 110 },
    {
      field: 'ativo', headerName: 'Status', width: 100,
      renderCell: (p) => <Chip label={p.value ? 'Ativo' : 'Inativo'} color={p.value ? 'success' : 'default'} size="small" />,
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/transportadora/${p.row.cpfCnpj}`)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluir(p.row.cpfCnpj)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Transportadoras</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/transportadora/novo')}>Nova</Button>
        </Stack>
      </Stack>
      <Paper sx={{ height: 'calc(100vh - 200px)', p: 1 }}>
        <DataGrid rows={itens} columns={columns} loading={loading}
          getRowId={(row) => row.cpfCnpj}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick />
      </Paper>
      <Dialog open={excluir !== null} onClose={() => setExcluir(null)}>
        <DialogTitle>Confirmar exclusão</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esta transportadora?</DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluir(null)}>Cancelar</Button>
          <Button color="error" onClick={confirmarExclusao}>Excluir</Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={snack.open} autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.tipo} onClose={() => setSnack({ ...snack, open: false })}>{snack.msg}</Alert>
      </Snackbar>
    </Box>
  );
}