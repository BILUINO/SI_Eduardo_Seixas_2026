import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh } from '@mui/icons-material';
import type { Usuario } from '../../types/Usuario';
import { usuarioService } from './usuario.service';

export default function UsuarioListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluirId, setExcluirId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try { setItens(await usuarioService.listar()); }
    catch { setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' }); }
    finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, []);

  const confirmarExclusao = async () => {
    if (excluirId === null) return;
    try {
      await usuarioService.deletar(excluirId);
      setSnack({ open: true, msg: 'Usuário excluído', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluirId(null); }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'login', headerName: 'Login', width: 140 },
    { field: 'nome', headerName: 'Nome', flex: 2 },
    { field: 'email', headerName: 'E-mail', flex: 1 },
    {
      field: 'perfil', headerName: 'Perfil', width: 110,
      renderCell: (p) => (
        <Chip label={p.value} color={p.value === 'ADMIN' ? 'primary' : 'default'} size="small" />
      ),
    },
    {
      field: 'ultimoAcesso', headerName: 'Último acesso', width: 180,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleString('pt-BR') : 'Nunca',
    },
    {
      field: 'ativo', headerName: 'Status', width: 100,
      renderCell: (p) => <Chip label={p.value ? 'Ativo' : 'Inativo'} color={p.value ? 'success' : 'default'} size="small" />,
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/usuario/${p.row.id}`)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluirId(p.row.id)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Usuários</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/usuario/novo')}>Novo</Button>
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
        <DialogContent>Tem certeza que deseja excluir este usuário?</DialogContent>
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