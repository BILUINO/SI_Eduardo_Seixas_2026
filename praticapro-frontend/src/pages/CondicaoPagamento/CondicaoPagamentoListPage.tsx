import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import type { CondicaoPagamento } from '../../types/CondicaoPagamento';
import { condicaoPagamentoService } from './condicao-pagamento.service';

export default function CondicaoPagamentoListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<CondicaoPagamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluirId, setExcluirId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try { setItens(await condicaoPagamentoService.listar()); }
    catch { setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' }); }
    finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, []);

  const confirmarExclusao = async () => {
    if (excluirId === null) return;
    try {
      await condicaoPagamentoService.deletar(excluirId);
      setSnack({ open: true, msg: 'Condição excluída', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluirId(null); }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'condicaoPagamento', headerName: 'Nome', flex: 2 },
    { field: 'descricao', headerName: 'Descrição', flex: 2 },
    { field: 'numeroParcelas', headerName: 'Parcelas', width: 100, align: 'center', headerAlign: 'center' },
    {
      field: 'aVista', headerName: 'À vista', width: 90,
      renderCell: (p) => p.value ? <Chip label="Sim" color="info" size="small" /> : '',
    },
    {
      field: 'ativo', headerName: 'Status', width: 100,
      renderCell: (p) => <Chip label={p.value ? 'Ativo' : 'Inativo'} color={p.value ? 'success' : 'default'} size="small" />,
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/condicao-pagamento/${p.row.id}`)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluirId(p.row.id)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Condições de Pagamento</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/condicao-pagamento/novo')}>Nova</Button>
        </Stack>
      </Stack>
      <Paper sx={{ height: 'calc(100vh - 200px)', p: 1 }}>
        <DataGrid rows={itens} columns={columns} loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick />
      </Paper>

      <Dialog open={excluirId !== null} onClose={() => setExcluirId(null)}>
        <DialogTitle>Confirmar exclusão</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esta condição de pagamento?</DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluirId(null)}>Cancelar</Button>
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