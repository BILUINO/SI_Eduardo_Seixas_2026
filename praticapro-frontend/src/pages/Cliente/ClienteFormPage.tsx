import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, IconButton, MenuItem, Stack,
  TextField, Typography, Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack, Search } from '@mui/icons-material';
import type { Cliente } from '../../types/Cliente';
import type { Cidade } from '../../types/Cidade';
import type { CondicaoPagamento } from '../../types/CondicaoPagamento';
import { clienteService } from './cliente.service';
import { cidadeService } from '../Cidade/cidade.service';
import { condicaoPagamentoService } from '../CondicaoPagamento/condicao-pagamento.service';
import { viaCepService } from '../../api/viaCep.service';

export default function ClienteFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, watch, setValue, getValues, formState: { errors } } = useForm<Cliente>({
    defaultValues: {
      cliente: '', tipo: 1, cpfCnpj: '', rgIe: '',
      dataNascimento: '',
      email: '', telefone: '', contato: '',
      cep: '', logradouro: '', numero: '', complemento: '', bairro: '',
      cidade: null, condicaoPagamento: null,
      limiteCredito: 0, observacao: '', ativo: true,
    },
  });

  const [cidades, setCidades] = useState<Cidade[]>([]);
  const [condicoes, setCondicoes] = useState<CondicaoPagamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [erro, setErro] = useState('');
  const [erroCidades, setErroCidades] = useState('');
  const [erroCondicoes, setErroCondicoes] = useState('');

  const tipoAtual = watch('tipo');
  const ehFisica = Number(tipoAtual) === 1;

  useEffect(() => {
    cidadeService.listar().then(setCidades)
      .catch((err: any) => setErroCidades('Erro ao carregar cidades: ' + (err.message || err)));
    condicaoPagamentoService.listar().then(setCondicoes)
      .catch((err: any) => setErroCondicoes('Erro ao carregar condições de pagamento: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      clienteService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Cliente não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const buscarCep = async () => {
    const cep = getValues('cep');
    if (!cep || cep.replace(/\D/g, '').length !== 8) return;
    setBuscandoCep(true);
    try {
      const dados = await viaCepService.buscar(cep);
      if (dados.erro) return;
      setValue('logradouro', dados.logradouro);
      setValue('bairro', dados.bairro);
      setValue('complemento', dados.complemento || '');
      const cidadeEncontrada = cidades.find((c) => c.nome.toLowerCase() === dados.localidade.toLowerCase());
      if (cidadeEncontrada) setValue('cidade', cidadeEncontrada);
    } finally { setBuscandoCep(false); }
  };

  const onSubmit = async (data: Cliente) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await clienteService.atualizar(Number(id), data);
      else await clienteService.criar(data);
      navigate('/cliente');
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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/cliente')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Cliente' : 'Novo Cliente'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Preencha os dados do cliente abaixo.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
            {erroCidades && <Alert severity="error" sx={{ mb: 2 }}>{erroCidades}</Alert>}
            {erroCondicoes && <Alert severity="error" sx={{ mb: 2 }}>{erroCondicoes}</Alert>}

            {/* LINHA 1: Código | Tipo | Cliente | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 200px 1fr 170px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Código')}
                <TextField fullWidth size="small" disabled value={isEdicao ? id : ''}
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>
              <Box>
                {labelObrig('Tipo')}
                <TextField select fullWidth size="small" defaultValue={1}
                  {...register('tipo', { valueAsNumber: true })}>
                  <MenuItem value={1}>Física</MenuItem>
                  <MenuItem value={2}>Jurídica</MenuItem>
                </TextField>
              </Box>
              <Box>
                {labelObrig('Cliente')}
                <TextField fullWidth size="small"
                  placeholder={ehFisica ? 'Ex: João Silva' : 'Ex: Empresa LTDA'}
                  {...register('cliente', { required: 'Nome obrigatório' })}
                  error={!!errors.cliente} helperText={errors.cliente?.message} />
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

            {/* LINHA 2: Data Nascimento */}
            <Box sx={{ mb: 3 }}>
              {labelOpt(ehFisica ? 'Data Nascimento' : 'Data Abertura')}
              <TextField type="date" sx={{ width: 220 }} size="small"
                InputLabelProps={{ shrink: true }}
                {...register('dataNascimento')} />
            </Box>

            {/* LINHA 3: Endereço | Número | CEP */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 180px 220px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Endereço')}
                <TextField fullWidth size="small" placeholder="Ex: Avenida Brasil"
                  {...register('logradouro', { required: 'Endereço obrigatório' })}
                  error={!!errors.logradouro} helperText={errors.logradouro?.message} />
              </Box>
              <Box>
                {labelObrig('Número')}
                <TextField fullWidth size="small" placeholder="Ex: 123"
                  {...register('numero', { required: 'Número obrigatório' })}
                  error={!!errors.numero} helperText={errors.numero?.message} />
              </Box>
              <Box>
                {labelObrig('CEP')}
                <Stack direction="row" spacing={1}>
                  <TextField fullWidth size="small" placeholder="Ex: 85851-000"
                    inputProps={{ maxLength: 9 }}
                    {...register('cep', { required: 'CEP obrigatório' })}
                    error={!!errors.cep} helperText={errors.cep?.message} />
                  <IconButton color="primary" onClick={buscarCep} disabled={buscandoCep}
                    sx={{ height: 40, width: 40 }}>
                    {buscandoCep ? <CircularProgress size={20} /> : <Search />}
                  </IconButton>
                </Stack>
              </Box>
            </Box>

            {/* LINHA 4: Complemento | Bairro */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Complemento')}
                <TextField fullWidth size="small" placeholder="Ex: Sala 2" {...register('complemento')} />
              </Box>
              <Box>
                {labelObrig('Bairro')}
                <TextField fullWidth size="small" placeholder="Ex: Centro"
                  {...register('bairro', { required: 'Bairro obrigatório' })}
                  error={!!errors.bairro} helperText={errors.bairro?.message} />
              </Box>
            </Box>

            {/* LINHA 5: Cidade */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '400px 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Cidade')}
                <Controller name="cidade" control={control}
                  rules={{ required: 'Cidade obrigatória' }}
                  render={({ field }) => (
                    <Autocomplete size="small" options={cidades}
                      getOptionLabel={(o) => o.nome ? `${o.nome}${o.estado ? ` - ${o.estado.uf}` : ''}` : ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField {...params} placeholder="Selecione uma cidade"
                          error={!!errors.cidade} helperText={errors.cidade?.message} />
                      )} />
                  )} />
              </Box>
            </Box>

            {/* LINHA 6: Telefone | Contato | E-mail */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Telefone')}
                <TextField fullWidth size="small" placeholder="Ex: (45) 99999-9999"
                  {...register('telefone', { required: 'Telefone obrigatório' })}
                  error={!!errors.telefone} helperText={errors.telefone?.message} />
              </Box>
              <Box>
                {labelOpt('Contato')}
                <TextField fullWidth size="small" placeholder="Ex: João" {...register('contato')} />
              </Box>
              <Box>
                {labelObrig('E-mail')}
                <TextField fullWidth size="small" type="email" placeholder="Ex: cliente@email.com"
                  {...register('email', { required: 'E-mail obrigatório' })}
                  error={!!errors.email} helperText={errors.email?.message} />
              </Box>
            </Box>

            {/* LINHA 7: RG | CPF/CNPJ */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt(ehFisica ? 'RG' : 'IE')}
                <TextField fullWidth size="small"
                  placeholder={ehFisica ? 'Ex: 00.000.000-0' : 'Ex: 000.000.000.000'}
                  {...register('rgIe')} />
              </Box>
              <Box>
                {labelOpt(ehFisica ? 'CPF' : 'CNPJ')}
                <TextField fullWidth size="small"
                  placeholder={ehFisica ? 'Ex: 000.000.000-00' : 'Ex: 00.000.000/0000-00'}
                  {...register('cpfCnpj')} />
              </Box>
            </Box>

            {/* LINHA 8: Condição de Pagamento */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '400px 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Condição de Pagamento')}
                <Controller name="condicaoPagamento" control={control}
                  render={({ field }) => (
                    <Autocomplete size="small" options={condicoes}
                      getOptionLabel={(o) => o.condicaoPagamento || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} placeholder="Selecione uma condição" />} />
                  )} />
              </Box>
            </Box>

            {/* LINHA 9: Observações */}
            <Box sx={{ mb: 4 }}>
              {labelOpt('Observações')}
              <TextField fullWidth multiline rows={4}
                placeholder="Detalhes internos sobre preferências, histórico ou observações do cliente"
                {...register('observacao')} />
            </Box>

            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar cliente'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}