import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh, ExitToApp } from '@mui/icons-material';
import type { Funcionario } from '../../types/Funcionario';
import { funcionarioService } from './funcionario.service';

export default function FuncionarioListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluirId, setExcluirId] = useState<number | null>(null);
  const [demitirId, setDemitirId] = useState<number | null>(null);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try { setItens(await funcionarioService.listar()); }
    catch { setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' }); }
    finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, []);

  const confirmarExclusao = async () => {
    if (excluirId === null) return;
    try {
      await funcionarioService.deletar(excluirId);
      setSnack({ open: true, msg: 'Funcionário excluído', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluirId(null); }
  };

  const confirmarDemissao = async () => {
    if (demitirId === null) return;
    try {
      await funcionarioService.demitir(demitirId);
      setSnack({ open: true, msg: 'Funcionário demitido', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao demitir', tipo: 'error' });
    } finally { setDemitirId(null); }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'matricula', headerName: 'Matrícula', width: 110 },
    { field: 'funcionario', headerName: 'Nome', flex: 2 },
    { field: 'funcao', headerName: 'Função', flex: 1 },
    { field: 'cpf', headerName: 'CPF', width: 130 },
    { field: 'dataAdmissao', headerName: 'Admissão', width: 110 },
    {
      field: 'situacao', headerName: 'Situação', width: 130,
      valueGetter: (_v, row) => row.dataDemissao ? 'Demitido' : (row.ativo ? 'Ativo' : 'Inativo'),
      renderCell: (p) => {
        const v = p.value as string;
        const color = v === 'Ativo' ? 'success' : v === 'Demitido' ? 'error' : 'default';
        return <Chip label={v} color={color} size="small" />;
      },
    },
    {
      field: 'acoes', headerName: 'Ações', width: 160, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={() => navigate(`/funcionario/${p.row.id}`)}><Edit fontSize="small" /></IconButton>
          {!p.row.dataDemissao && (
            <IconButton size="small" color="warning" title="Demitir" onClick={() => setDemitirId(p.row.id)}>
              <ExitToApp fontSize="small" />
            </IconButton>
          )}
          <IconButton size="small" color="error" onClick={() => setExcluirId(p.row.id)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Funcionários</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/funcionario/novo')}>Novo</Button>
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
        <DialogContent>Tem certeza que deseja excluir este funcionário?</DialogContent>
        <DialogActions>
          <Button onClick={() => setExcluirId(null)}>Cancelar</Button>
          <Button color="error" onClick={confirmarExclusao}>Excluir</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={demitirId !== null} onClose={() => setDemitirId(null)}>
        <DialogTitle>Confirmar demissão</DialogTitle>
        <DialogContent>Demitir esse funcionário hoje? A data de demissão será registrada e o cadastro inativado.</DialogContent>
        <DialogActions>
          <Button onClick={() => setDemitirId(null)}>Cancelar</Button>
          <Button color="warning" onClick={confirmarDemissao}>Demitir</Button>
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