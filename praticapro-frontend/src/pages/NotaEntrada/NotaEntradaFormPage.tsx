import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, IconButton, InputAdornment, Stack,
  Table, TableBody, TableCell, TableHead, TableRow,
  TextField, Typography, Alert, CircularProgress, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Save, ArrowBack, Add, Close, Search, Calculate, Undo } from '@mui/icons-material';
import type { NotaEntrada } from '../../types/NotaEntrada';
import type { Fornecedor } from '../../types/Fornecedor';
import type { Transportadora } from '../../types/Transportadora';
import type { CondicaoPagamento } from '../../types/CondicaoPagamento';
import type { FormaPagamento } from '../../types/FormaPagamento';
import type { Produto } from '../../types/Produto';
import { notaEntradaService } from './nota-entrada.service';
import { fornecedorService } from '../Fornecedor/fornecedor.service';
import { transportadoraService } from '../Transportadora/transportadora.service';
import { condicaoPagamentoService } from '../CondicaoPagamento/condicao-pagamento.service';
import { formaPagamentoService } from '../FormaPagamento/forma-pagamento.service';
import { produtoService } from '../Produto/produto.service';
import FornecedorFormPage from '../Fornecedor/FornecedorFormPage';
import TransportadoraFormPage from '../Transportadora/TransportadoraFormPage';
import CondicaoPagamentoFormPage from '../CondicaoPagamento/CondicaoPagamentoFormPage';
import ProdutoFormPage from '../Produto/ProdutoFormPage';

// Qual pop-up de consulta está aberto (produto guarda a linha da tabela)
type Popup =
  | { tipo: 'fornecedor' }
  | { tipo: 'transportadora' }
  | { tipo: 'condicao' }
  | { tipo: 'produto'; idx: number }
  | null;

const n = (v: unknown) => Number(v) || 0;
const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmt6 = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 6 });
const direita = { style: { textAlign: 'right' as const } };
const bloquearTeclas = (e: React.KeyboardEvent) => {
  if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault();
};
const tipoPessoa = (tipo?: number) => (Number(tipo) === 1 ? 'Física' : 'Jurídica');

export default function NotaEntradaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';
  const hoje = new Date().toISOString().substring(0, 10);

  const { register, handleSubmit, reset, control, watch, setValue, formState: { errors } } = useForm<NotaEntrada>({
    defaultValues: {
      modelo: '55', numero: '', serie: '1',
      dataEmissao: hoje,
      dataEntrada: hoje,
      fornecedor: null, transportadora: null,
      condicaoPagamento: null, formaPagamento: null,
      valorFrete: 0, valorSeguro: 0, valorOutrasDespesas: 0, valorDesconto: 0,
      observacao: '',
      itens: [],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'itens' });

  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [transportadoras, setTransportadoras] = useState<Transportadora[]>([]);
  const [condicoes, setCondicoes] = useState<CondicaoPagamento[]>([]);
  const [formas, setFormas] = useState<FormaPagamento[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [notasExistentes, setNotasExistentes] = useState<NotaEntrada[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [status, setStatus] = useState('PENDENTE');
  const [erro, setErro] = useState('');
  const [parcelasGeradas, setParcelasGeradas] = useState(false);
  const [popup, setPopup] = useState<Popup>(null);
  const [busca, setBusca] = useState('');
  const [cadastroAberto, setCadastroAberto] = useState(false); // pop-up de cadastro por cima da consulta

  const itensW = watch('itens') || [];
  const frete = n(watch('valorFrete'));
  const seguro = n(watch('valorSeguro'));
  const outras = n(watch('valorOutrasDespesas'));
  const descontoNota = n(watch('valorDesconto'));
  const fornecedorSel = watch('fornecedor');
  const transportadoraSel = watch('transportadora');
  const condicao = watch('condicaoPagamento');
  const dataEmissao = watch('dataEmissao');
  const dataEntrada = watch('dataEntrada');
  const numeroAtual = watch('numero');

  // o mesmo fornecedor não pode ter duas notas com o mesmo número
  // (fornecedores diferentes podem repetir o número)
  const numeroDuplicado = !!numeroAtual && !!fornecedorSel && notasExistentes.some(nt =>
    nt.id !== (isEdicao ? Number(id) : undefined)
    && nt.status !== 'CANCELADA'
    && Number(nt.numero) === Number(numeroAtual)
    && nt.fornecedor?.id === fornecedorSel.id);
  const erroNumero = numeroDuplicado ? 'Este fornecedor já tem uma nota com este número.' : '';

  // ---------- REGRAS DE BLOQUEIO ----------
  const bloqueado = status !== 'PENDENTE';
  const chaveBloqueada = bloqueado || fields.length > 0;     // com produto na lista, cabeçalho trava
  const produtosBloqueados = bloqueado || parcelasGeradas;   // gerou parcelas, não mexe mais em produto
  const erroDatas =
    dataEntrada && dataEmissao && dataEntrada < dataEmissao ? 'A chegada não pode ser antes da emissão.'
    : dataEntrada && dataEntrada > hoje ? 'A chegada não pode ser posterior a hoje.'
    : '';

  // ---------- CÁLCULOS ----------
  // desconto é UNITÁRIO: total do item = quantidade × (valor unit. − desconto unit.)
  const totalItem = (q: number, v: number, d: number) => q * Math.max(0, v - d);
  const totalProdutos = itensW.reduce(
    (acc, it) => acc + totalItem(n(it.quantidade), n(it.valorUnitario), n(it.valorDesconto)), 0);
  const custosAdicionais = frete + seguro + outras;
  const totalCompra = Math.max(0, totalProdutos + custosAdicionais - descontoNota);

  // rateio de frete/seguro/outras proporcional ao valor de cada item;
  // se ainda não há valor nos produtos, rateia pela quantidade
  const totalQuantidade = itensW.reduce((acc, it) => acc + n(it.quantidade), 0);
  const itensCalc = itensW.map(it => {
    const q = n(it.quantidade);
    const liquido = totalItem(q, n(it.valorUnitario), n(it.valorDesconto));
    const peso = totalProdutos > 0 ? liquido / totalProdutos
      : totalQuantidade > 0 ? q / totalQuantidade : 0;
    const rateioFrete = frete * peso;
    const rateioSeguro = seguro * peso;
    const rateioOutras = outras * peso;
    const rateioTotal = rateioFrete + rateioSeguro + rateioOutras;
    const custoUnitario = q > 0 ? (liquido + rateioTotal) / q : 0;
    return { liquido, rateioFrete, rateioSeguro, rateioOutras, rateioTotal, custoUnitario };
  });

  // parcelas: % sobre o total; vencimento = chegada + dias; última parcela absorve o arredondamento
  const parcelas = useMemo(() => {
    if (!parcelasGeradas || !condicao?.parcelas?.length) return [];
    const base = new Date((dataEntrada || hoje) + 'T00:00:00');
    const ord = [...condicao.parcelas].sort((a, b) => a.numeroParcela - b.numeroParcela);
    const valores = ord.map(p => Math.round(totalCompra * n(p.percentual)) / 100);
    const dif = Math.round((totalCompra - valores.reduce((a, b) => a + b, 0)) * 100) / 100;
    valores[valores.length - 1] = Math.round((valores[valores.length - 1] + dif) * 100) / 100;
    return ord.map((p, i) => {
      const venc = new Date(base);
      venc.setDate(venc.getDate() + n(p.dias));
      return { numero: `${p.numeroParcela}/${ord.length}`, vencimento: venc.toLocaleDateString('pt-BR'), valor: valores[i] };
    });
  }, [parcelasGeradas, condicao, totalCompra, dataEntrada, hoje]);

  useEffect(() => {
    fornecedorService.listar().then(setFornecedores).catch(() => {});
    transportadoraService.listar().then(setTransportadoras).catch(() => {});
    condicaoPagamentoService.listar().then(setCondicoes).catch(() => {});
    formaPagamentoService.listar().then(setFormas).catch(() => {});
    produtoService.listar().then(setProdutos).catch(() => {});
    notaEntradaService.listar().then(setNotasExistentes).catch(() => {});

    if (isEdicao) {
      setLoading(true);
      notaEntradaService.buscarPorId(Number(id))
        .then((data) => {
          reset(data);
          setStatus(data.status || 'PENDENTE');
          setParcelasGeradas(!!data.condicaoPagamento);
        })
        .catch(() => setErro('Nota não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  // ---------- SELEÇÃO NOS POP-UPS ----------
  const fecharPopup = () => { setPopup(null); setBusca(''); setCadastroAberto(false); };

  // aplica a condição e já traz a forma de pagamento cadastrada nela (continua editável)
  const aplicarCondicao = (c: CondicaoPagamento | null | undefined, listaCondicoes = condicoes) => {
    if (!c) return;
    const cond = listaCondicoes.find(x => x.id === c.id) || c;
    setValue('condicaoPagamento', cond, { shouldValidate: true });
    const formaDaCondicao = cond.parcelas?.find(p => p.formaPagamento)?.formaPagamento;
    if (formaDaCondicao) {
      setValue('formaPagamento', formas.find(f => f.id === formaDaCondicao.id) || formaDaCondicao);
    }
  };

  const selecionarFornecedor = (f: Fornecedor) => {
    setValue('fornecedor', f, { shouldValidate: true });
    aplicarCondicao(f.condicaoPagamento); // condição + forma do fornecedor vêm junto
    fecharPopup();
  };

  const selecionarProduto = (idx: number, p: Produto) => {
    setValue(`itens.${idx}.produto`, p, { shouldValidate: true });
    // traz o valor de compra do produto (se não tiver, o preço de venda) — continua editável
    setValue(`itens.${idx}.valorUnitario`, n(p.custo) || n(p.preco));
    fecharPopup();
  };

  // ---------- CADASTRO NOVO PELO POP-UP (já entra na lista e fica selecionado) ----------
  const fornecedorCadastrado = (f: Fornecedor) => {
    setFornecedores(prev => [...prev, f]);
    selecionarFornecedor(f);
  };
  const transportadoraCadastrada = (t: Transportadora) => {
    setTransportadoras(prev => [...prev, t]);
    setValue('transportadora', t);
    fecharPopup();
  };
  const condicaoCadastrada = (c: CondicaoPagamento) => {
    const nova = [...condicoes, c];
    setCondicoes(nova);
    aplicarCondicao(c, nova);
    fecharPopup();
  };
  const produtoCadastrado = (p: Produto) => {
    setProdutos(prev => [...prev, p]);
    if (popup?.tipo === 'produto') selecionarProduto(popup.idx, p);
    else fecharPopup();
  };

  const gerarParcelas = () => {
    if (!condicao) { setErro('Selecione a condição de pagamento.'); return; }
    if (fields.length === 0) { setErro('Adicione ao menos um produto.'); return; }
    if (itensW.some(it => !it.produto)) { setErro('Selecione o produto em todas as linhas.'); return; }
    setErro('');
    setParcelasGeradas(true);
  };

  const onSubmit = async (data: NotaEntrada) => {
    if (erroNumero) { setErro(erroNumero); return; }
    if (erroDatas) { setErro(erroDatas); return; }
    if (!parcelasGeradas) { setErro('Gere as parcelas antes de salvar.'); return; }
    setErro(''); setSalvando(true);
    try {
      const payload: NotaEntrada = {
        ...data,
        valorProdutos: totalProdutos,
        valorTotal: totalCompra,
        itens: data.itens.map((it, i) => ({
          ...it,
          valorTotal: itensCalc[i].liquido,
          rateioFrete: itensCalc[i].rateioFrete,
          rateioSeguro: itensCalc[i].rateioSeguro,
          rateioOutras: itensCalc[i].rateioOutras,
          custoUnitarioFinal: itensCalc[i].custoUnitario,
        })),
      };
      if (isEdicao) await notaEntradaService.atualizar(Number(id), payload);
      else await notaEntradaService.criar(payload);
      navigate('/nota-entrada');
    } catch (err: any) {
      setErro(typeof err.response?.data === 'string' ? err.response.data : 'Erro ao salvar');
    } finally { setSalvando(false); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  const label = (t: string) => (
    <Typography variant="body2" sx={{ mb: 0.5, fontSize: 13, color: 'text.secondary' }}>{t}</Typography>
  );
  const cardTitleSx = { fontSize: 15, fontWeight: 500, mb: 2 };
  const cardSx = { width: '100%', border: '1px solid #e0e0e0', boxShadow: 'none' };
  const th = { color: 'text.secondary', fontSize: 12, whiteSpace: 'nowrap' as const };

  // campo somente-leitura que abre o pop-up de consulta
  const campoConsulta = (texto: string, abrir: () => void, limpar: () => void, disabled: boolean, erroMsg?: string) => (
    <TextField
      size="small" fullWidth value={texto} placeholder="Clique para pesquisar..."
      disabled={disabled} error={!!erroMsg} helperText={erroMsg}
      onClick={() => !disabled && abrir()}
      InputProps={{
        readOnly: true,
        endAdornment: (
          <InputAdornment position="end">
            {texto && !disabled && (
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); limpar(); }}>
                <Close fontSize="small" />
              </IconButton>
            )}
            <IconButton size="small" disabled={disabled}><Search fontSize="small" /></IconButton>
          </InputAdornment>
        ),
      }}
    />
  );

  // ---------- CONTEÚDO DO POP-UP ----------
  const q = busca.toLowerCase().trim();
  const contem = (...vals: unknown[]) => !q || vals.some(v => String(v ?? '').toLowerCase().includes(q));
  const linhaVazia = (cols: number) => (
    <TableRow><TableCell colSpan={cols} align="center" sx={{ py: 3, color: 'text.secondary' }}>
      Nenhum registro encontrado.
    </TableCell></TableRow>
  );

  let popupTitulo = '';
  let popupTabela: ReactNode = null;

  if (popup?.tipo === 'fornecedor') {
    const lista = fornecedores.filter(f => contem(f.id, f.fornecedor, f.nomeFantasia, f.cpfCnpj, tipoPessoa(f.tipo)));
    popupTitulo = 'Consulta de fornecedores';
    popupTabela = (
      <>
        <TableHead><TableRow>
          <TableCell sx={th} width={60}>ID</TableCell>
          <TableCell sx={th}>Razão social / Nome</TableCell>
          <TableCell sx={th} width={100}>Tipo</TableCell>
          <TableCell sx={th} width={160}>CPF/CNPJ</TableCell>
          <TableCell sx={th} width={160}>Cond. pagamento</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {lista.length === 0 && linhaVazia(5)}
          {lista.map(f => (
            <TableRow key={f.cpfCnpj} hover sx={{ cursor: 'pointer' }} onClick={() => selecionarFornecedor(f)}>
              <TableCell>{f.id}</TableCell>
              <TableCell>{f.fornecedor}</TableCell>
              <TableCell>
                <Chip size="small" variant="outlined" label={tipoPessoa(f.tipo)}
                  color={Number(f.tipo) === 1 ? 'secondary' : 'primary'} />
              </TableCell>
              <TableCell>{f.cpfCnpj}</TableCell>
              <TableCell>{f.condicaoPagamento?.condicaoPagamento || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </>
    );
  } else if (popup?.tipo === 'transportadora') {
    const lista = transportadoras.filter(t => contem(t.cpfCnpj, t.transportadora, t.apelido));
    popupTitulo = 'Consulta de transportadoras';
    popupTabela = (
      <>
        <TableHead><TableRow>
          <TableCell sx={th} width={160}>CPF/CNPJ</TableCell>
          <TableCell sx={th}>Transportadora</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {lista.length === 0 && linhaVazia(2)}
          {lista.map(t => (
            <TableRow key={t.cpfCnpj} hover sx={{ cursor: 'pointer' }}
              onClick={() => { setValue('transportadora', t); fecharPopup(); }}>
              <TableCell>{t.cpfCnpj}</TableCell>
              <TableCell>{t.transportadora}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </>
    );
  } else if (popup?.tipo === 'condicao') {
    const lista = condicoes.filter(c => contem(c.id, c.condicaoPagamento));
    popupTitulo = 'Consulta de condições de pagamento';
    popupTabela = (
      <>
        <TableHead><TableRow>
          <TableCell sx={th} width={60}>ID</TableCell>
          <TableCell sx={th}>Condição</TableCell>
          <TableCell sx={th} width={90} align="right">Parcelas</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {lista.length === 0 && linhaVazia(3)}
          {lista.map(c => (
            <TableRow key={c.id} hover sx={{ cursor: 'pointer' }}
              onClick={() => { aplicarCondicao(c); fecharPopup(); }}>
              <TableCell>{c.id}</TableCell>
              <TableCell>{c.condicaoPagamento}</TableCell>
              <TableCell align="right">{c.parcelas?.length || 0}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </>
    );
  } else if (popup?.tipo === 'produto') {
    const idx = popup.idx;
    const lista = produtos.filter(p => contem(p.codigo, p.nome, p.descricao, p.marca?.marca, p.categoria?.categoria));
    popupTitulo = 'Consulta de produtos';
    popupTabela = (
      <>
        <TableHead><TableRow>
          <TableCell sx={th} width={90}>Código</TableCell>
          <TableCell sx={th}>Produto</TableCell>
          <TableCell sx={th}>Detalhes</TableCell>
          <TableCell sx={th} width={70}>Un.</TableCell>
          <TableCell sx={th} width={90} align="right">Estoque</TableCell>
          <TableCell sx={th} width={110} align="right">V. compra</TableCell>
          <TableCell sx={th} width={110} align="right">V. venda</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {lista.length === 0 && linhaVazia(7)}
          {lista.map(p => (
            <TableRow key={p.codigo} hover sx={{ cursor: 'pointer' }} onClick={() => selecionarProduto(idx, p)}>
              <TableCell>{p.codigo}</TableCell>
              <TableCell>{p.nome}</TableCell>
              <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                {[p.marca?.marca, p.categoria?.categoria, p.descricao].filter(Boolean).join(' • ') || '-'}
              </TableCell>
              <TableCell>{p.unidadeMedida?.sigla || p.unidadeMedida?.nome || '-'}</TableCell>
              <TableCell align="right">{n(p.quantidade)}</TableCell>
              <TableCell align="right">{fmt(n(p.custo))}</TableCell>
              <TableCell align="right">{fmt(n(p.preco))}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Cabeçalho */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/nota-entrada')}>Voltar</Button>
        <Typography variant="h4">Cadastro de compra</Typography>
        {isEdicao && <Chip label={status} size="small"
          color={status === 'CONFIRMADA' ? 'success' : status === 'CANCELADA' ? 'error' : 'warning'} />}
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          {erro && <Alert severity="error">{erro}</Alert>}

          {/* DADOS DA NOTA */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography sx={{ ...cardTitleSx, mb: 0 }}>Dados da nota</Typography>
                <Typography variant="caption" color="text.secondary">
                  {isEdicao ? `Nota #${id}` : 'Nova nota de entrada'}
                </Typography>
              </Stack>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '70px 70px 130px 1fr' }, gap: 2, mb: 2 }}>
                <Box>
                  {label('Modelo')}
                  <TextField fullWidth size="small" disabled={chaveBloqueada}
                    inputProps={{ maxLength: 2 }} {...register('modelo', { required: true })} />
                </Box>
                <Box>
                  {label('Série')}
                  <TextField fullWidth size="small" disabled={chaveBloqueada}
                    inputProps={{ maxLength: 3 }} {...register('serie', { required: true })} />
                </Box>
                <Box>
                  {label('Número')}
                  <TextField fullWidth size="small" disabled={chaveBloqueada}
                    inputProps={{ maxLength: 9, inputMode: 'numeric' }}
                    {...register('numero', {
                      required: 'Número obrigatório',
                      pattern: { value: /^\d{1,9}$/, message: 'Até 9 dígitos' },
                      onChange: (e) => setValue('numero', e.target.value.replace(/\D/g, '').slice(0, 9)),
                    })}
                    error={!!errors.numero || numeroDuplicado}
                    helperText={errors.numero?.message || (numeroDuplicado ? 'Nº já usado p/ este fornecedor' : '')} />
                </Box>
                <Box>
                  {label('Fornecedor')}
                  <Controller name="fornecedor" control={control} rules={{ required: 'Fornecedor obrigatório' }}
                    render={({ field }) => campoConsulta(
                      field.value
                        ? `${field.value.id ?? ''} - ${field.value.fornecedor}  |  ${tipoPessoa(field.value.tipo)}  |  ${Number(field.value.tipo) === 1 ? 'CPF' : 'CNPJ'}: ${field.value.cpfCnpj}`
                        : '',
                      () => setPopup({ tipo: 'fornecedor' }),
                      () => field.onChange(null),
                      chaveBloqueada,
                      errors.fornecedor?.message,
                    )} />
                </Box>
              </Box>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '150px 150px 1fr' }, gap: 2 }}>
                <Box>
                  {label('Data de emissão')}
                  <TextField type="date" fullWidth size="small" disabled={chaveBloqueada}
                    inputProps={{ max: hoje }} {...register('dataEmissao', { required: true })} />
                </Box>
                <Box>
                  {label('Data de chegada')}
                  <TextField type="date" fullWidth size="small" disabled={chaveBloqueada}
                    inputProps={{ max: hoje }} error={!!erroDatas} helperText={erroDatas}
                    {...register('dataEntrada', { required: true })} />
                </Box>
              </Box>

              {fields.length > 0 && !bloqueado && (
                <Typography variant="caption" color="warning.main" sx={{ display: 'block', mt: 1 }}>
                  Para alterar modelo, série, número, fornecedor ou datas, remova todos os produtos.
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* PRODUTOS */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography sx={{ ...cardTitleSx, mb: 0 }}>Produtos</Typography>
                <Button size="small" variant="contained" startIcon={<Add />}
                  disabled={produtosBloqueados || !fornecedorSel || !!erroDatas || numeroDuplicado}
                  onClick={() => append({ produto: null, quantidade: 1, valorUnitario: 0, valorDesconto: 0, percentualDesconto: 0 })}>
                  Adicionar produto
                </Button>
              </Stack>

              {parcelasGeradas && !bloqueado && (
                <Alert severity="info" sx={{ mb: 2, py: 0 }}>
                  Parcelas geradas — produtos travados. Clique em "Desfazer parcelas" para editar.
                </Alert>
              )}

              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ ...th, minWidth: 240 }}>Produto</TableCell>
                      <TableCell sx={th} width={60} align="center">Un.</TableCell>
                      <TableCell sx={th} width={90} align="right">Qtd</TableCell>
                      <TableCell sx={th} width={130} align="right">Valor unit.</TableCell>
                      <TableCell sx={th} width={110} align="right">Desc. R$ (un.)</TableCell>
                      <TableCell sx={th} width={90} align="right">Desc. %</TableCell>
                      <TableCell sx={th} width={110} align="right">Custo (frete)</TableCell>
                      <TableCell sx={th} width={120} align="right">Custo unit.</TableCell>
                      <TableCell sx={th} width={130} align="right">Total (c/ frete)</TableCell>
                      <TableCell width={40} />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {fields.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={10} align="center" sx={{ color: 'text.secondary', py: 3 }}>
                          Nenhum produto adicionado.
                        </TableCell>
                      </TableRow>
                    )}
                    {fields.map((f, idx) => {
                      const it = itensW[idx];
                      const unit = n(it?.valorUnitario); // base do desconto unitário
                      const descTotal = n(it?.quantidade) * n(it?.valorDesconto);
                      const calc = itensCalc[idx];
                      return (
                        <TableRow key={f.id}>
                          <TableCell>
                            {campoConsulta(
                              it?.produto ? `${it.produto.codigo} - ${it.produto.nome}` : '',
                              () => setPopup({ tipo: 'produto', idx }),
                              () => setValue(`itens.${idx}.produto`, null),
                              produtosBloqueados,
                            )}
                          </TableCell>
                          <TableCell align="center" sx={{ color: 'text.secondary' }}>
                            {it?.produto?.unidadeMedida?.sigla || it?.produto?.unidadeMedida?.nome || '-'}
                          </TableCell>
                          <TableCell>
                            <TextField size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                              inputProps={{ ...direita, min: 0, step: 'any' }}
                              {...register(`itens.${idx}.quantidade` as const, { valueAsNumber: true })} />
                          </TableCell>
                          <TableCell>
                            <TextField size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                              inputProps={{ ...direita, min: 0, step: '0.000001' }}
                              {...register(`itens.${idx}.valorUnitario` as const, { valueAsNumber: true })} />
                          </TableCell>
                          <TableCell>
                            <TextField size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                              inputProps={{ ...direita, min: 0, step: '0.01' }}
                              {...register(`itens.${idx}.valorDesconto` as const, {
                                valueAsNumber: true,
                                onChange: (e) => setValue(`itens.${idx}.percentualDesconto`,
                                  unit > 0 ? Number(((n(e.target.value) / unit) * 100).toFixed(4)) : 0),
                              })}
                              helperText={descTotal > 0 ? `Total: ${fmt(descTotal)}` : ''}
                              FormHelperTextProps={{ sx: { textAlign: 'right', mx: 0 } }} />
                          </TableCell>
                          <TableCell>
                            <TextField size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                              inputProps={{ ...direita, min: 0, max: 100, step: '0.01' }}
                              {...register(`itens.${idx}.percentualDesconto` as const, {
                                valueAsNumber: true,
                                onChange: (e) => setValue(`itens.${idx}.valorDesconto`,
                                  Number((unit * n(e.target.value) / 100).toFixed(4))),
                              })} />
                          </TableCell>
                          <TableCell align="right" sx={{ color: 'text.secondary' }}>{fmt(calc?.rateioTotal || 0)}</TableCell>
                          <TableCell align="right" sx={{ color: 'primary.main' }}>{fmt6(calc?.custoUnitario || 0)}</TableCell>
                          <TableCell align="right">
                            {/* total do item = produtos (qtd × (unit − desc)) + rateio de frete/seguro/outras */}
                            <strong>{fmt((calc?.liquido || 0) + (calc?.rateioTotal || 0))}</strong>
                            {(calc?.rateioTotal || 0) > 0 && (
                              <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>
                                Produtos: {fmt(calc?.liquido || 0)}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <IconButton size="small" disabled={produtosBloqueados} onClick={() => remove(idx)}>
                              <Close fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>

              <Stack direction="row" justifyContent="flex-end" sx={{ mt: 2, pt: 2, borderTop: '1px solid #e0e0e0' }}>
                <Stack direction="row" spacing={4}>
                  <Typography>Total dos produtos: <strong>{fmt(totalProdutos)}</strong></Typography>
                  {custosAdicionais > 0 && (
                    <Typography>Total c/ frete: <strong>{fmt(totalProdutos + custosAdicionais)}</strong></Typography>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          {/* TRANSPORTE: transportadora + frete, seguro e outras despesas */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={cardTitleSx}>Transporte</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 140px 140px 140px' }, gap: 2 }}>
                <Box>
                  {label('Transportadora')}
                  {campoConsulta(
                    transportadoraSel ? `${transportadoraSel.cpfCnpj} - ${transportadoraSel.transportadora}` : '',
                    () => setPopup({ tipo: 'transportadora' }),
                    () => setValue('transportadora', null),
                    produtosBloqueados,
                  )}
                </Box>
                <Box>
                  {label('Frete')}
                  <TextField fullWidth size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                    inputProps={{ ...direita, min: 0, step: '0.01' }}
                    {...register('valorFrete', { valueAsNumber: true })} />
                </Box>
                <Box>
                  {label('Seguro')}
                  <TextField fullWidth size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                    inputProps={{ ...direita, min: 0, step: '0.01' }}
                    {...register('valorSeguro', { valueAsNumber: true })} />
                </Box>
                <Box>
                  {label('Outras despesas')}
                  <TextField fullWidth size="small" type="number" disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                    inputProps={{ ...direita, min: 0, step: '0.01' }}
                    {...register('valorOutrasDespesas', { valueAsNumber: true })} />
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* FECHAMENTO (antes da condição de pagamento) */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={cardTitleSx}>Fechamento</Typography>
              <Stack spacing={1} sx={{ maxWidth: 480, ml: 'auto' }}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">Total dos produtos</Typography>
                  <Typography variant="body2">{fmt(totalProdutos)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">Frete + seguro + outras despesas</Typography>
                  <Typography variant="body2">{fmt(custosAdicionais)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" color="text.secondary">Desconto geral (R$)</Typography>
                  <TextField size="small" type="number" sx={{ width: 140 }} disabled={produtosBloqueados} onKeyDown={bloquearTeclas}
                    inputProps={{ ...direita, min: 0, step: '0.01' }}
                    {...register('valorDesconto', { valueAsNumber: true })} />
                </Stack>
                <Stack direction="row" justifyContent="space-between" sx={{ pt: 1, borderTop: '1px solid #e0e0e0' }}>
                  <Typography variant="body1" fontWeight={600}>Total da compra</Typography>
                  <Typography variant="body1" fontWeight={600}>{fmt(totalCompra)}</Typography>
                </Stack>
              </Stack>
              <Box sx={{ mt: 2 }}>
                {label('Observação')}
                <TextField fullWidth size="small" multiline minRows={2} disabled={bloqueado}
                  inputProps={{ maxLength: 500 }} {...register('observacao')} />
              </Box>
            </CardContent>
          </Card>

          {/* CONDIÇÃO DE PAGAMENTO */}
          <Card sx={cardSx}>
            <CardContent sx={{ p: 3 }}>
              <Typography sx={cardTitleSx}>Condição de pagamento</Typography>

              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' }, gap: 2, alignItems: 'end', mb: 2 }}>
                <Box>
                  {label('Condição de pagamento')}
                  <Controller name="condicaoPagamento" control={control} rules={{ required: 'Condição obrigatória' }}
                    render={({ field }) => campoConsulta(
                      field.value ? `${field.value.id ?? ''} - ${field.value.condicaoPagamento}` : '',
                      () => setPopup({ tipo: 'condicao' }),
                      () => field.onChange(null),
                      produtosBloqueados,
                      errors.condicaoPagamento?.message,
                    )} />
                </Box>
                <Box>
                  {label('Forma de pagamento')}
                  <Controller name="formaPagamento" control={control}
                    render={({ field }) => (
                      <Autocomplete size="small" options={formas} disabled={produtosBloqueados}
                        getOptionLabel={(o) => o.nome || ''}
                        isOptionEqualToValue={(o, v) => o.id === v?.id}
                        value={field.value || null}
                        onChange={(_, value) => field.onChange(value)}
                        renderInput={(params) => <TextField {...params} placeholder="Selecione" />} />
                    )} />
                </Box>
                {!parcelasGeradas ? (
                  <Button variant="outlined" startIcon={<Calculate />} onClick={gerarParcelas}
                    disabled={bloqueado || !condicao || fields.length === 0} sx={{ height: 40 }}>
                    Gerar parcelas
                  </Button>
                ) : (
                  <Button variant="outlined" color="warning" startIcon={<Undo />}
                    onClick={() => setParcelasGeradas(false)} disabled={bloqueado} sx={{ height: 40 }}>
                    Desfazer parcelas
                  </Button>
                )}
              </Box>

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={th} width={100}>Parcela</TableCell>
                    <TableCell sx={th} width={160}>Vencimento</TableCell>
                    <TableCell sx={th} align="right">Valor</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parcelas.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ color: 'text.secondary', py: 2, fontSize: 12 }}>
                        Selecione a condição e clique em "Gerar parcelas".
                      </TableCell>
                    </TableRow>
                  )}
                  {parcelas.map(p => (
                    <TableRow key={p.numero}>
                      <TableCell>{p.numero}</TableCell>
                      <TableCell>{p.vencimento}</TableCell>
                      <TableCell align="right"><strong>{fmt(p.valor)}</strong></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* BOTÃO SALVAR */}
          <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
            disabled={salvando || bloqueado || fields.length === 0 || !parcelasGeradas}
            sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
            {salvando ? 'Salvando...' : 'Salvar compra'}
          </Button>
        </Stack>
      </form>

      {/* POP-UP DE CONSULTA (fornecedor / transportadora / condição / produto) */}
      <Dialog open={!!popup} onClose={fecharPopup} maxWidth="md" fullWidth>
        <DialogTitle>{popupTitulo}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth size="small" sx={{ mb: 2, mt: 1 }}
            placeholder="Pesquisar..." value={busca} onChange={(e) => setBusca(e.target.value)} />
          <Box sx={{ maxHeight: 420, overflow: 'auto' }}>
            <Table size="small" stickyHeader>{popupTabela}</Table>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" startIcon={<Add />} onClick={() => setCadastroAberto(true)}>Cadastrar novo</Button>
          <Button onClick={fecharPopup}>Fechar</Button>
        </DialogActions>
      </Dialog>

      {/* POP-UP DE CADASTRO — usa a própria tela de cadastro; ao salvar, já seleciona o novo registro */}
      <Dialog open={cadastroAberto} onClose={() => setCadastroAberto(false)} maxWidth="lg" fullWidth>
        <DialogContent sx={{ p: 3 }}>
          {popup?.tipo === 'fornecedor' && (
            <FornecedorFormPage modal onSalvo={fornecedorCadastrado} onCancelar={() => setCadastroAberto(false)} />
          )}
          {popup?.tipo === 'transportadora' && (
            <TransportadoraFormPage modal onSalvo={transportadoraCadastrada} onCancelar={() => setCadastroAberto(false)} />
          )}
          {popup?.tipo === 'condicao' && (
            <CondicaoPagamentoFormPage modal onSalvo={condicaoCadastrada} onCancelar={() => setCadastroAberto(false)} />
          )}
          {popup?.tipo === 'produto' && (
            <ProdutoFormPage modal onSalvo={produtoCadastrado} onCancelar={() => setCadastroAberto(false)} />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}
