import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Chip, IconButton, Paper, Stack, Typography, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { Add, Edit, Delete, Refresh, Warning } from '@mui/icons-material';
import type { Produto } from '../../types/Produto';
import { produtoService } from './produto.service';

export default function ProdutoListPage() {
  const navigate = useNavigate();
  const [itens, setItens] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(false);
  const [excluir, setExcluir] = useState<string | null>(null);
  const [filtroAbaixoMinimo, setFiltroAbaixoMinimo] = useState(false);
  const [snack, setSnack] = useState<{ open: boolean; msg: string; tipo: 'success' | 'error' }>({
    open: false, msg: '', tipo: 'success',
  });

  const carregar = async () => {
    setLoading(true);
    try {
      const data = filtroAbaixoMinimo
        ? await produtoService.listarAbaixoMinimo()
        : await produtoService.listar();
      setItens(data);
    } catch {
      setSnack({ open: true, msg: 'Erro ao carregar', tipo: 'error' });
    } finally { setLoading(false); }
  };

  useEffect(() => { carregar(); }, [filtroAbaixoMinimo]);

  const confirmarExclusao = async () => {
    if (!excluir) return;
    try {
      await produtoService.deletar(excluir);
      setSnack({ open: true, msg: 'Produto excluído', tipo: 'success' });
      carregar();
    } catch (err: any) {
      setSnack({ open: true, msg: err.response?.data || 'Erro ao excluir', tipo: 'error' });
    } finally { setExcluir(null); }
  };

  const fmt = (v: number | undefined) => v != null
    ? v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    : '';

  const columns: GridColDef[] = [
    { field: 'codigo', headerName: 'Código', width: 110 },
    { field: 'nome', headerName: 'Nome', flex: 2 },
    {
      field: 'categoria', headerName: 'Categoria', flex: 1,
      valueGetter: (_v, row) => row.categoria?.categoria || '',
    },
    {
      field: 'marca', headerName: 'Marca', flex: 1,
      valueGetter: (_v, row) => row.marca?.marca || '',
    },
    {
      field: 'unidadeMedida', headerName: 'UND', width: 70, align: 'center', headerAlign: 'center',
      valueGetter: (_v, row) => row.unidadeMedida?.sigla || row.unidadeMedida?.nome || '',
    },
    {
      field: 'custo', headerName: 'V. compra', width: 110, align: 'right', headerAlign: 'right',
      valueFormatter: (v) => fmt(v as number),
    },
    {
      field: 'preco', headerName: 'V. venda', width: 110, align: 'right', headerAlign: 'right',
      valueFormatter: (v) => fmt(v as number),
    },
    {
      field: 'quantidade', headerName: 'Estoque', width: 110, align: 'right', headerAlign: 'right',
      renderCell: (p) => {
        const baixo = p.row.quantidadeMinima != null && p.value < p.row.quantidadeMinima;
        return (
          <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end" sx={{ width: '100%' }}>
            {baixo && (
              <Tooltip title={`Abaixo do mínimo (${p.row.quantidadeMinima})`}>
                <Warning color="warning" fontSize="small" />
              </Tooltip>
            )}
            <span>{p.value}</span>
          </Stack>
        );
      },
    },
    {
      field: 'ativo', headerName: 'Status', width: 100,
      renderCell: (p) => <Chip label={p.value ? 'Ativo' : 'Inativo'} color={p.value ? 'success' : 'default'} size="small" />,
    },
    {
      field: 'acoes', headerName: 'Ações', width: 120, sortable: false, filterable: false,
      renderCell: (p) => (
        <Stack direction="row" spacing={1}>
          <IconButton size="small" onClick={() => navigate(`/produto/${p.row.codigo}`)}><Edit fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => setExcluir(p.row.codigo)}><Delete fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Produtos</Typography>
        <Stack direction="row" spacing={1}>
          <Button
            startIcon={<Warning />}
            color={filtroAbaixoMinimo ? 'warning' : 'inherit'}
            variant={filtroAbaixoMinimo ? 'contained' : 'outlined'}
            onClick={() => setFiltroAbaixoMinimo((v) => !v)}>
            {filtroAbaixoMinimo ? 'Mostrando estoque baixo' : 'Estoque baixo'}
          </Button>
          <Button startIcon={<Refresh />} onClick={carregar}>Atualizar</Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/produto/novo')}>Novo</Button>
        </Stack>
      </Stack>
      <Paper sx={{ height: 'calc(100vh - 200px)', p: 1 }}>
        <DataGrid rows={itens} columns={columns} loading={loading}
          getRowId={(row) => row.codigo}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          disableRowSelectionOnClick />
      </Paper>

      <Dialog open={excluir !== null} onClose={() => setExcluir(null)}>
        <DialogTitle>Confirmar exclusão</DialogTitle>
        <DialogContent>Tem certeza que deseja excluir o produto {excluir}?</DialogContent>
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