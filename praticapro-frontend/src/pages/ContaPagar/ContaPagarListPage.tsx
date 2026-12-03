import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import type { ContaPagar, StatusContaPagar } from '../../types/ContaPagar';
import { contaPagarService } from './conta-pagar.service';

export default function ContaPagarListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<ContaPagar[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluirId, setExcluirId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try { setItens(await contaPagarService.listar()); }
    catch { setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' }); }
    finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, []);

  const handleDeletar = async () => {
    if (excluirId === null) return;
    try {
      await contaPagarService.deletar(excluirId);
      setSnack({ open: true, msg: 'Conta excluída', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluirId(null); }
  };

  const fmt = (v: number | undefined) => v != null
    ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : '';

  const statusColor = (s: StatusContaPagar | undefined): any => {
    switch (s) {
      case 'PAGA': return 'success';
      case 'PARCIAL': return 'warning';
      case 'CANCELADA': return 'error';
      default: return 'info';
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'contaPagar', headerName: 'Descrição', flex: 2 },
    { field: 'numeroDocumento', headerName: 'Documento', width: 140 },
    {
      field: 'fornecedor', headerName: 'Fornecedor', flex: 1,
      valueGetter: (_v, row) => row.fornecedor?.fornecedor || '',
    },
    {
      field: 'dataVencimento', headerName: 'Vencimento', width: 120,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('pt-BR') : '',
    },
    {
      field: 'valorOriginal', headerName: 'Valor', width: 120, align: 'right', headerAlign: 'right',
      valueFormatter: (v) => fmt(v as number),
    },
    {
      field: 'status', headerName: 'Status', width: 110,
      renderCell: (p) => <Chip label={p.value} color={statusColor(p.value)} size="small" />,
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/conta-pagar/${p.row.id}`)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluirId(p.row.id)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Contas a Pagar</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/conta-pagar/novo')}>Nova</Button>
        </Stack>
      </Stack>

      <Paper sx={{ height: 'calc(100vh - 220px)', p: 1 }}>
        <DataGrid rows={itens} columns={columns} loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick />
      </Paper>

      <Dialog open={excluirId !== null} onClose={() => setExcluirId(null)}>
        <DialogTitle>Excluir conta</DialogTitle>
        <DialogContent>Confirma exclusão desta conta?</DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluirId(null)}>Voltar</Button>
          <Button color="error" onClick={handleDeletar}>Excluir</Button>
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