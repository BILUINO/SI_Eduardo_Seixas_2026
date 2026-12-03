import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Card, CardContent, Chip, CircularProgress, IconButton, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import {
  Inventory2, People, ArrowCircleDown, ArrowCircleUp, Add, Refresh,
  Warning, MoveToInbox, ChevronRight,
} from '@mui/icons-material';
import { useAuth } from '../../auth/AuthContext';
import api from '../../api/axios';
import type { Produto } from '../../types/Produto';
import type { Cliente } from '../../types/Cliente';
import type { ContaPagar } from '../../types/ContaPagar';
import type { NotaEntrada } from '../../types/NotaEntrada';
import { produtoService } from '../Produto/produto.service';
import { clienteService } from '../Cliente/cliente.service';
import { contaPagarService } from '../ContaPagar/conta-pagar.service';
import { notaEntradaService } from '../NotaEntrada/nota-entrada.service';

// formato que o backend devolve em /conta-receber (só os campos usados aqui)
type ContaReceberResumo = {
  id: number;
  status?: string;
  valorOriginal?: number;
  valorJuros?: number;
  valorMulta?: number;
  valorDesconto?: number;
  valorRecebido?: number;
  dataVencimento?: string;
};

const n = (v: unknown) => Number(v) || 0;
const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtCurto = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 });
const fmtData = (d?: string) => (d ? new Date(d.substring(0, 10) + 'T00:00:00').toLocaleDateString('pt-BR') : '-');
const hojeStr = () => new Date().toISOString().substring(0, 10);

const saldoPagar = (c: ContaPagar) => Math.max(0, n(c.valorOriginal) - n(c.valorPago));
const pagarEmAberto = (c: ContaPagar) => c.status !== 'PAGA' && c.status !== 'CANCELADA' && saldoPagar(c) > 0;

const saldoReceber = (c: ContaReceberResumo) =>
  Math.max(0, n(c.valorOriginal) + n(c.valorJuros) + n(c.valorMulta) - n(c.valorDesconto) - n(c.valorRecebido));
const receberEmAberto = (c: ContaReceberResumo) =>
  !['RECEBIDA', 'PAGA', 'CANCELADA'].includes(String(c.status).toUpperCase()) && saldoReceber(c) > 0;

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export default function DashboardPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [estoqueBaixo, setEstoqueBaixo] = useState<Produto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [contasPagar, setContasPagar] = useState<ContaPagar[]>([]);
  const [contasReceber, setContasReceber] = useState<ContaReceberResumo[]>([]);
  const [notas, setNotas] = useState<NotaEntrada[]>([]);

  const carregar = async () => {
    setLoading(true);
    // allSettled: se um endpoint falhar, o resto do dashboard continua aparecendo
    const [p, pb, c, cp, cr, ne] = await Promise.allSettled([
      produtoService.listar(),
      produtoService.listarAbaixoMinimo(),
      clienteService.listar(),
      contaPagarService.listar(),
      api.get<ContaReceberResumo[]>('/conta-receber').then(r => r.data),
      notaEntradaService.listar(),
    ]);
    setProdutos(p.status === 'fulfilled' ? p.value : []);
    setEstoqueBaixo(pb.status === 'fulfilled' ? pb.value : []);
    setClientes(c.status === 'fulfilled' ? c.value : []);
    setContasPagar(cp.status === 'fulfilled' ? cp.value : []);
    setContasReceber(cr.status === 'fulfilled' ? cr.value : []);
    setNotas(ne.status === 'fulfilled' ? ne.value : []);
    setLoading(false);
  };

  useEffect(() => { carregar(); }, []);

  // ---------- indicadores ----------
  const hoje = hojeStr();
  const produtosAtivos = produtos.filter(p => p.ativo !== false).length;
  const clientesAtivos = clientes.filter(c => (c as { ativo?: boolean }).ativo !== false).length;

  const pagarAbertas = contasPagar.filter(pagarEmAberto);
  const totalPagar = pagarAbertas.reduce((a, c) => a + saldoPagar(c), 0);
  const pagarVencidas = pagarAbertas.filter(c => c.dataVencimento && c.dataVencimento.substring(0, 10) < hoje);

  const receberAbertas = contasReceber.filter(receberEmAberto);
  const totalReceber = receberAbertas.reduce((a, c) => a + saldoReceber(c), 0);
  const receberVencidas = receberAbertas.filter(c => c.dataVencimento && c.dataVencimento.substring(0, 10) < hoje);

  const proximasPagar = [...pagarAbertas]
    .sort((a, b) => String(a.dataVencimento).localeCompare(String(b.dataVencimento)))
    .slice(0, 6);

  const ultimasNotas = [...notas]
    .sort((a, b) => String(b.dataEntrada).localeCompare(String(a.dataEntrada)) || n(b.id) - n(a.id))
    .slice(0, 6);

  // compras confirmadas/pendentes dos últimos 6 meses (canceladas não contam)
  const compras6Meses = (() => {
    const agora = new Date();
    const meses = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(agora.getFullYear(), agora.getMonth() - 5 + i, 1);
      return { chave: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: MESES[d.getMonth()], total: 0 };
    });
    notas.filter(nt => nt.status !== 'CANCELADA').forEach(nt => {
      const m = meses.find(x => x.chave === String(nt.dataEntrada).substring(0, 7));
      if (m) m.total += n(nt.valorTotal);
    });
    return meses;
  })();
  const maiorMes = Math.max(...compras6Meses.map(m => m.total), 1);

  // ---------- estilos ----------
  const cardSx = { border: '1px solid #e5e7eb', boxShadow: 'none', borderRadius: 3, height: '100%' };
  const th = { color: 'text.secondary', fontSize: 12, whiteSpace: 'nowrap' as const };

  const kpi = (titulo: string, valor: string, sub: ReactNode, icon: ReactNode, cor: string, path?: string) => (
    <Card sx={{ ...cardSx, cursor: path ? 'pointer' : 'default', transition: '0.15s', '&:hover': path ? { borderColor: cor, transform: 'translateY(-2px)' } : {} }}
      onClick={() => path && navigate(path)}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', mb: 0.5 }}>{titulo}</Typography>
            <Typography sx={{ fontSize: 26, fontWeight: 700, lineHeight: 1.2 }}>{loading ? '…' : valor}</Typography>
          </Box>
          <Box sx={{
            width: 44, height: 44, borderRadius: 2, bgcolor: `${cor}1a`, color: cor,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {icon}
          </Box>
        </Stack>
        <Box sx={{ mt: 1.5, fontSize: 13, color: 'text.secondary' }}>{loading ? ' ' : sub}</Box>
      </CardContent>
    </Card>
  );

  const tituloCard = (t: string, path?: string) => (
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 600 }}>{t}</Typography>
      {path && (
        <Button size="small" endIcon={<ChevronRight />} onClick={() => navigate(path)} sx={{ textTransform: 'none' }}>
          Ver todos
        </Button>
      )}
    </Stack>
  );

  const vazio = (cols: number, msg: string) => (
    <TableRow><TableCell colSpan={cols} align="center" sx={{ color: 'text.secondary', py: 3, fontSize: 13 }}>{msg}</TableCell></TableRow>
  );

  const saudacao = (() => {
    const h = new Date().getHours();
    return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  })();

  return (
    <Box>
      {/* Cabeçalho */}
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>{saudacao}, {usuario?.nome}!</Typography>
          <Typography color="text.secondary" sx={{ textTransform: 'capitalize' }}>
            {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Atualizar">
            <IconButton onClick={carregar} disabled={loading}><Refresh /></IconButton>
          </Tooltip>
          <Button variant="outlined" startIcon={<Add />} onClick={() => navigate('/produto/novo')} sx={{ textTransform: 'none' }}>
            Novo produto
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/nota-entrada/novo')} sx={{ textTransform: 'none' }}>
            Nova compra
          </Button>
        </Stack>
      </Stack>

      {/* Indicadores */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' }, gap: 2, mb: 2 }}>
        {kpi('Produtos ativos', String(produtosAtivos),
          estoqueBaixo.length > 0
            ? <Chip size="small" color="warning" icon={<Warning />} label={`${estoqueBaixo.length} com estoque baixo`} />
            : <span>Estoque em dia</span>,
          <Inventory2 />, '#1976d2', '/produto')}
        {kpi('Clientes', String(clientesAtivos),
          <span>{clientes.length} cadastrados no total</span>,
          <People />, '#7c3aed', '/cliente')}
        {kpi('A receber', fmt(totalReceber),
          receberVencidas.length > 0
            ? <Chip size="small" color="error" label={`${receberVencidas.length} vencida(s)`} />
            : <span>{receberAbertas.length} conta(s) em aberto</span>,
          <ArrowCircleDown />, '#16a34a')} {/* tela de Contas a Receber ainda não existe */}
        {kpi('A pagar', fmt(totalPagar),
          pagarVencidas.length > 0
            ? <Chip size="small" color="error" label={`${pagarVencidas.length} vencida(s)`} />
            : <span>{pagarAbertas.length} conta(s) em aberto</span>,
          <ArrowCircleUp />, '#dc2626', '/conta-pagar')}
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box>
      )}

      {!loading && (
        <>
          {/* Linha 2: gráfico de compras + próximos vencimentos */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 2, mb: 2 }}>
            <Card sx={cardSx}>
              <CardContent sx={{ p: 2.5 }}>
                {tituloCard('Compras nos últimos 6 meses', '/nota-entrada')}
                <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 220, pt: 3 }}>
                  {compras6Meses.map(m => (
                    <Tooltip key={m.chave} title={fmt(m.total)} placement="top">
                      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                        <Typography sx={{ fontSize: 11, color: 'text.secondary', mb: 0.5, whiteSpace: 'nowrap' }}>
                          {m.total > 0 ? fmtCurto(m.total) : ''}
                        </Typography>
                        <Box sx={{
                          width: '100%', maxWidth: 48, borderRadius: '6px 6px 0 0',
                          height: `${Math.max((m.total / maiorMes) * 100, m.total > 0 ? 4 : 1)}%`,
                          bgcolor: m.total > 0 ? 'primary.main' : '#e5e7eb',
                          transition: 'height 0.4s',
                        }} />
                        <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.75, textTransform: 'capitalize' }}>{m.label}</Typography>
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 2.5 }}>
                {tituloCard('Próximas contas a pagar', '/conta-pagar')}
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={th}>Vencimento</TableCell>
                      <TableCell sx={th}>Descrição</TableCell>
                      <TableCell sx={th} align="right">Valor</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {proximasPagar.length === 0 && vazio(3, 'Nenhuma conta em aberto.')}
                    {proximasPagar.map(c => {
                      const vencida = !!c.dataVencimento && c.dataVencimento.substring(0, 10) < hoje;
                      const venceHoje = !!c.dataVencimento && c.dataVencimento.substring(0, 10) === hoje;
                      return (
                        <TableRow key={c.id} hover>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {fmtData(c.dataVencimento)}{' '}
                            {vencida && <Chip size="small" color="error" label="Vencida" sx={{ ml: 0.5, height: 20 }} />}
                            {venceHoje && <Chip size="small" color="warning" label="Hoje" sx={{ ml: 0.5, height: 20 }} />}
                          </TableCell>
                          <TableCell sx={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {c.contaPagar}
                            {c.fornecedor?.fornecedor && (
                              <Typography component="span" sx={{ color: 'text.secondary', fontSize: 12 }}> — {c.fornecedor.fornecedor}</Typography>
                            )}
                          </TableCell>
                          <TableCell align="right"><strong>{fmt(saldoPagar(c))}</strong></TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Box>

          {/* Linha 3: últimas compras + estoque baixo */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '3fr 2fr' }, gap: 2 }}>
            <Card sx={cardSx}>
              <CardContent sx={{ p: 2.5 }}>
                {tituloCard('Últimas notas de entrada', '/nota-entrada')}
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={th}>Nº</TableCell>
                      <TableCell sx={th}>Fornecedor</TableCell>
                      <TableCell sx={th}>Entrada</TableCell>
                      <TableCell sx={th} align="right">Total</TableCell>
                      <TableCell sx={th}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ultimasNotas.length === 0 && vazio(5, 'Nenhuma nota lançada ainda.')}
                    {ultimasNotas.map(nt => (
                      <TableRow key={nt.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/nota-entrada/${nt.id}`)}>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <MoveToInbox fontSize="small" sx={{ color: 'text.secondary' }} />
                            <span>{nt.numero}</span>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {nt.fornecedor?.fornecedor || '-'}
                        </TableCell>
                        <TableCell>{fmtData(nt.dataEntrada)}</TableCell>
                        <TableCell align="right"><strong>{fmt(n(nt.valorTotal))}</strong></TableCell>
                        <TableCell>
                          <Chip size="small" label={nt.status}
                            color={nt.status === 'CONFIRMADA' ? 'success' : nt.status === 'CANCELADA' ? 'error' : 'warning'} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card sx={cardSx}>
              <CardContent sx={{ p: 2.5 }}>
                {tituloCard('Estoque baixo', '/produto')}
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={th}>Produto</TableCell>
                      <TableCell sx={th} align="center">UND</TableCell>
                      <TableCell sx={th} align="right">Estoque</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {estoqueBaixo.length === 0 && vazio(3, 'Nenhum produto abaixo do mínimo.')}
                    {estoqueBaixo.slice(0, 6).map(p => (
                      <TableRow key={p.codigo} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/produto/${p.codigo}`)}>
                        <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.codigo} - {p.nome}
                        </TableCell>
                        <TableCell align="center">{p.unidadeMedida?.sigla || '-'}</TableCell>
                        <TableCell align="right">
                          <Chip size="small" color={n(p.quantidade) <= 0 ? 'error' : 'warning'} label={n(p.quantidade)} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Box>
        </>
      )}
    </Box>
  );
}
