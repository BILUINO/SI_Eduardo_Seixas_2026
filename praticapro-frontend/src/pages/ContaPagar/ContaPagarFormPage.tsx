import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, MenuItem, Stack,
  TextField, Typography, Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { ContaPagar } from '../../types/ContaPagar';
import type { Fornecedor } from '../../types/Fornecedor';
import type { FormaPagamento } from '../../types/FormaPagamento';
import { contaPagarService } from './conta-pagar.service';
import { fornecedorService } from '../Fornecedor/fornecedor.service';
import { formaPagamentoService } from '../FormaPagamento/forma-pagamento.service';

const STATUS = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'PAGA', label: 'Paga' },
  { value: 'PARCIAL', label: 'Parcial' },
  { value: 'CANCELADA', label: 'Cancelada' },
];

export default function ContaPagarFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<ContaPagar>({
    defaultValues: {
      contaPagar: '', numeroDocumento: '',
      fornecedor: null, formaPagamento: null,
      valorOriginal: 0, valorPago: 0,
      dataEmissao: new Date().toISOString().substring(0, 10),
      dataVencimento: '', dataPagamento: '',
      status: 'PENDENTE',
      observacao: '', ativo: true,
    },
  });

  const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
  const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroForn, setErroForn] = useState('');
  const [erroForma, setErroForma] = useState('');

  useEffect(() => {
    fornecedorService.listar().then(setFornecedores)
      .catch((err: any) => setErroForn('Erro ao carregar fornecedores: ' + (err.message || err)));
    formaPagamentoService.listar().then(setFormasPagamento)
      .catch((err: any) => setErroForma('Erro ao carregar formas de pagamento: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      contaPagarService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Conta não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: ContaPagar) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await contaPagarService.atualizar(Number(id), data);
      else await contaPagarService.criar(data);
      navigate('/conta-pagar');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao salvar');
    } finally { setSalvando(false); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  const toggleSx = {
    height: 40,
    '& .MuiToggleButton-root': {
      border: '1px solid #e0e0e0 !important',
      borderRadius: '8px !important',
      textTransform: 'none', px: 2.5, mx: 0.5,
      color: 'text.secondary', whiteSpace: 'nowrap',
      '&.Mui-selected': {
        bgcolor: 'primary.main', color: 'white',
        '&:hover': { bgcolor: 'primary.dark' },
      },
    },
  };

  const labelObrig = (texto: string) => (
    <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
      {texto}: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
    </Typography>
  );
  const labelOpt = (texto: string) => (
    <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>{texto}:</Typography>
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/conta-pagar')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Conta a Pagar' : 'Nova Conta a Pagar'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Registre despesas com fornecedor, vencimento e baixa financeira.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
            {erroForn && <Alert severity="error" sx={{ mb: 2 }}>{erroForn}</Alert>}
            {erroForma && <Alert severity="error" sx={{ mb: 2 }}>{erroForma}</Alert>}

            {/* LINHA 1: Código | Conta a Pagar | Documento | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '120px 1fr 240px 170px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Código')}
                <TextField fullWidth size="small" disabled value={isEdicao ? id : ''}
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>
              <Box>
                {labelObrig('Conta a Pagar')}
                <TextField fullWidth size="small"
                  placeholder="Ex: Aluguel, fornecedor de produtos, energia"
                  {...register('contaPagar', { required: 'Descrição obrigatória' })}
                  error={!!errors.contaPagar} helperText={errors.contaPagar?.message} />
              </Box>
              <Box>
                {labelOpt('Documento')}
                <TextField fullWidth size="small"
                  placeholder="Ex: NF 1234, boleto 9988"
                  {...register('numeroDocumento')} />
              </Box>
              <Box>
                {labelOpt('Ativo')}
                <Controller name="ativo" control={control}
                  render={({ field }) => (
                    <ToggleButtonGroup exclusive
                    disabled={!isEdicao}
                      value={field.value ? 'SIM' : 'NAO'}
                      onChange={(_, v) => v && field.onChange(v === 'SIM')}
                      sx={toggleSx}>
                      <ToggleButton value="SIM">Sim</ToggleButton>
                      <ToggleButton value="NAO">Não</ToggleButton>
                    </ToggleButtonGroup>
                  )} />
              </Box>
            </Box>

            {/* LINHA 2: Fornecedor | Forma de pagamento */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Fornecedor')}
                <Controller name="fornecedor" control={control}
                  rules={{ required: 'Fornecedor obrigatório' }}
                  render={({ field }) => (
                    <Autocomplete size="small" options={fornecedores}
                      getOptionLabel={(o) => o.fornecedor || ''}
                      isOptionEqualToValue={(o, v) => o.cpfCnpj === v?.cpfCnpj}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Selecione um fornecedor"
                          error={!!errors.fornecedor} helperText={errors.fornecedor?.message} />
                      )} />
                  )} />
              </Box>
              <Box>
                {labelOpt('Forma de pagamento')}
                <Controller name="formaPagamento" control={control}
                  render={({ field }) => (
                    <Autocomplete size="small" options={formasPagamento}
                      getOptionLabel={(o) => o.nome || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} placeholder="Selecione uma forma" />} />
                  )} />
              </Box>
            </Box>

            {/* LINHA 3: Emissão | Vencimento | Pagamento | Status */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Emissão')}
                <TextField type="date" fullWidth size="small"
                  InputLabelProps={{ shrink: true }}
                  {...register('dataEmissao', { required: 'Data de emissão obrigatória' })}
                  error={!!errors.dataEmissao} helperText={errors.dataEmissao?.message} />
              </Box>
              <Box>
                {labelObrig('Vencimento')}
                <TextField type="date" fullWidth size="small"
                  InputLabelProps={{ shrink: true }}
                  {...register('dataVencimento', { required: 'Vencimento obrigatório' })}
                  error={!!errors.dataVencimento} helperText={errors.dataVencimento?.message} />
              </Box>
              <Box>
                {labelOpt('Pagamento')}
                <TextField type="date" fullWidth size="small"
                  InputLabelProps={{ shrink: true }} {...register('dataPagamento')} />
              </Box>
              <Box>
                {labelObrig('Status')}
                <TextField select fullWidth size="small" defaultValue="PENDENTE"
                  {...register('status')}>
                  {STATUS.map((s) => (
                    <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                  ))}
                </TextField>
              </Box>
            </Box>

            {/* LINHA 4: Valor | Valor pago */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 2fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Valor')}
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('valorOriginal', { valueAsNumber: true, required: 'Valor obrigatório', min: { value: 0.01, message: 'Valor inválido' } })}
                  error={!!errors.valorOriginal} helperText={errors.valorOriginal?.message} />
              </Box>
              <Box>
                {labelObrig('Valor pago')}
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('valorPago', { valueAsNumber: true })} />
              </Box>
            </Box>

            {/* LINHA 5: Observações */}
            <Box sx={{ mb: 4 }}>
              {labelOpt('Observações')}
              <TextField fullWidth multiline rows={4}
                placeholder="Detalhes da conta, negociação ou baixa"
                {...register('observacao')} />
            </Box>

            {/* Botão Salvar */}
            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar conta'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}