import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, IconButton,
  Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { Add, Edit, Delete, CheckCircle, Cancel, Search } from '@mui/icons-material';
import type { NotaEntrada } from '../../types/NotaEntrada';
import { notaEntradaService } from './nota-entrada.service';

export default function NotaEntradaListPage() {
  const navigate = useNavigate();
  const [notas, setNotas] = useState<NotaEntrada[]>([]);
  const [loading, setLoading] = useState(false);
  const [filtro, setFiltro] = useState('');

  const carregar = () => {
    setLoading(true);
    notaEntradaService.listar()
      .then(setNotas)
      .catch(() => setNotas([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { carregar(); }, []);

  const filtradas = notas.filter(n => {
    const q = filtro.toLowerCase();
    return !q
      || String(n.numero || '').toLowerCase().includes(q)
      || (n.fornecedor?.fornecedor || '').toLowerCase().includes(q);
  });

  const fmt = (v: number) => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtData = (d?: string) => d ? new Date(d + 'T00:00:00').toLocaleDateString('pt-BR') : '-';

  const statusColor = (s?: string): 'success' | 'error' | 'warning' =>
    s === 'CONFIRMADA' ? 'success' : s === 'CANCELADA' ? 'error' : 'warning';

  const confirmar = async (id: number) => {
    if (!window.confirm('Confirmar esta nota? Isso irá gerar contas a pagar e movimentar estoque.')) return;
    await notaEntradaService.confirmar(id); carregar();
  };
  const cancelar = async (id: number) => {
    if (!window.confirm('Cancelar esta nota?')) return;
    await notaEntradaService.cancelar(id); carregar();
  };
  const deletar = async (id: number) => {
    if (!window.confirm('Excluir esta nota?')) return;
    await notaEntradaService.deletar(id); carregar();
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Typography variant="h4">Notas de entrada</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/nota-entrada/novo')}>
          Nova compra
        </Button>
      </Stack>

      <Card sx={{ border: '1px solid #e0e0e0', boxShadow: 'none' }}>
        <CardContent sx={{ p: 3 }}>
          <TextField
            fullWidth size="small" placeholder="Buscar por número ou fornecedor..."
            value={filtro} onChange={(e) => setFiltro(e.target.value)}
            InputProps={{ startAdornment: <Search fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} /> }}
            sx={{ mb: 2 }}
          />

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nº</TableCell>
                  <TableCell>Modelo</TableCell>
                  <TableCell>Série</TableCell>
                  <TableCell>Fornecedor</TableCell>
                  <TableCell>Emissão</TableCell>
                  <TableCell>Entrada</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right" width={180}>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filtradas.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ color: 'text.secondary', py: 3 }}>
                      Nenhuma nota encontrada.
                    </TableCell>
                  </TableRow>
                )}
                {filtradas.map((n) => (
                  <TableRow key={n.id} hover>
                    <TableCell>{n.numero}</TableCell>
                    <TableCell>{n.modelo || '-'}</TableCell>
                    <TableCell>{n.serie}</TableCell>
                    <TableCell>{n.fornecedor?.fornecedor || '-'}</TableCell>
                    <TableCell>{fmtData(n.dataEmissao)}</TableCell>
                    <TableCell>{fmtData(n.dataEntrada)}</TableCell>
                    <TableCell align="right"><strong>{fmt(Number(n.valorTotal))}</strong></TableCell>
                    <TableCell><Chip size="small" label={n.status} color={statusColor(n.status)} /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => navigate(`/nota-entrada/${n.id}`)} title="Editar">
                        <Edit fontSize="small" />
                      </IconButton>
                      {n.status === 'PENDENTE' && (
                        <>
                          <IconButton size="small" color="success" onClick={() => confirmar(n.id!)} title="Confirmar">
                            <CheckCircle fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="warning" onClick={() => cancelar(n.id!)} title="Cancelar">
                            <Cancel fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => deletar(n.id!)} title="Excluir">
                            <Delete fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}