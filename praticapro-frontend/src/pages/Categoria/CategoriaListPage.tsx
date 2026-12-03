import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import type { Categoria } from '../../types/Categoria';
import { categoriaService } from './categoria.service';

export default function CategoriaListPage() {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluirId, setExcluirId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try {
      const data = await categoriaService.listar();
      setCategorias(data);
    } catch {
      setSnack({ open: true, msg: 'Erro ao carregar categorias', tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const confirmarExclusao = async () => {
    if (excluirId === null) return;
    try {
      await categoriaService.deletar(excluirId);
      setSnack({ open: true, msg: 'Categoria excluída', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally {
      setExcluirId(null);
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'categoria', headerName: 'Categoria', flex: 1 },
    { field: 'descricao', headerName: 'Descrição', flex: 2 },
    {
      field: 'ativo', headerName: 'Status', width: 110,
      renderCell: (params) => (
        <Chip label={params.value ? 'Ativo' : 'Inativo'}
          color={params.value ? 'success' : 'default'} size="small" />
      ),
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/categoria/${params.row.id}`)}>
            <Edit fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluirId(params.row.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Categorias</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/categoria/novo')}>
            Nova
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ height: 'calc(100vh - 200px)', p: 1 }}>
        <DataGrid
          rows={categorias} columns={columns} loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick
        />
      </Paper>

      <Dialog open={excluirId !== null} onClose={() => setExcluirId(null)}>
        <DialogTitle>Confirmar exclusão</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir esta categoria?</DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluirId(null)}>Cancelar</Button>
          <Button color="error" onClick={confirmarExclusao}>Excluir</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity={snack.tipo} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}