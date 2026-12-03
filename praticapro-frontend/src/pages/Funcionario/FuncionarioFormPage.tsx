import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, IconButton, MenuItem, Stack,
  TextField, Typography, Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack, Search } from '@mui/icons-material';
import type { Funcionario } from '../../types/Funcionario';
import type { Cidade } from '../../types/Cidade';
import { funcionarioService } from './funcionario.service';
import { cidadeService } from '../Cidade/cidade.service';
import { viaCepService } from '../../api/viaCep.service';

// Lista predefinida de funções
const FUNCOES = [
  'Vendedor', 'Gerente', 'Designer Gráfico', 'Atendente', 'Estoquista',
  'Financeiro', 'Entregador', 'Auxiliar Administrativo', 'Sublimador',
  'Operador de Máquina', 'Outros',
];

export default function FuncionarioFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, setValue, getValues, formState: { errors } } = useForm<Funcionario>({
    defaultValues: {
      funcionario: '', apelido: '', cpf: '', rg: '',
      dataNascimento: '', sexo: '', estadoCivil: '', nacionalidade: '',
      email: '', telefone: '', contato: '',
      cep: '', logradouro: '', numero: '', complemento: '', bairro: '',
      cidade: null, funcao: '', salario: 0, comissao: 0,
      dataAdmissao: new Date().toISOString().substring(0, 10),
      dataDemissao: '', observacao: '', ativo: true,
    },
  });

  const [cidades, setCidades] = useState<Cidade[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [erro, setErro] = useState('');
  const [erroCidades, setErroCidades] = useState('');

  useEffect(() => {
    cidadeService.listar().then(setCidades)
      .catch((err: any) => setErroCidades('Erro ao carregar cidades: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      funcionarioService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Funcionário não encontrado'))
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

  const onSubmit = async (data: Funcionario) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await funcionarioService.atualizar(Number(id), data);
      else await funcionarioService.criar(data);
      navigate('/funcionario');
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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/funcionario')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Funcionário' : 'Novo Funcionário'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Preencha os dados pessoais, endereço, contato e dados profissionais.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
            {erroCidades && <Alert severity="error" sx={{ mb: 2 }}>{erroCidades}</Alert>}

            {/* LINHA 1: Código | Tipo (locked Física) | Funcionário | Ativo */}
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
                <TextField fullWidth size="small" disabled value="Física"
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>
              <Box>
                {labelObrig('Funcionário')}
                <TextField fullWidth size="small" placeholder="Ex: João Silva"
                  {...register('funcionario', { required: 'Nome obrigatório' })}
                  error={!!errors.funcionario} helperText={errors.funcionario?.message} />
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

            {/* LINHA 2: Apelido | Estado Civil | Sexo | Nacionalidade */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Apelido')}
                <TextField fullWidth size="small" placeholder="Ex: João" {...register('apelido')} />
              </Box>
              <Box>
                {labelOpt('Estado Civil')}
                <TextField select fullWidth size="small" defaultValue=""
                  SelectProps={{ displayEmpty: true }} {...register('estadoCivil')}>
                  <MenuItem value="">Selecione</MenuItem>
                  <MenuItem value="S">Solteiro(a)</MenuItem>
                  <MenuItem value="C">Casado(a)</MenuItem>
                  <MenuItem value="D">Divorciado(a)</MenuItem>
                  <MenuItem value="V">Viúvo(a)</MenuItem>
                  <MenuItem value="U">União Estável</MenuItem>
                </TextField>
              </Box>
              <Box>
                {labelOpt('Sexo')}
                <TextField select fullWidth size="small" defaultValue=""
                  SelectProps={{ displayEmpty: true }} {...register('sexo')}>
                  <MenuItem value="">Selecione</MenuItem>
                  <MenuItem value="M">Masculino</MenuItem>
                  <MenuItem value="F">Feminino</MenuItem>
                </TextField>
              </Box>
              <Box>
                {labelOpt('Nacionalidade')}
                <TextField fullWidth size="small" placeholder="Ex: Brasileira" {...register('nacionalidade')} />
              </Box>
            </Box>

            {/* LINHA 3: Nascimento */}
            <Box sx={{ mb: 3 }}>
              {labelOpt('Nascimento')}
              <TextField type="date" sx={{ width: 220 }} size="small"
                InputLabelProps={{ shrink: true }} {...register('dataNascimento')} />
            </Box>

            {/* LINHA 4: Endereço | Número | CEP */}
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

            {/* LINHA 5: Complemento | Bairro */}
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

            {/* LINHA 6: Cidade */}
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

            {/* LINHA 7: Telefone | Contato | E-mail */}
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
                {labelOpt('E-mail')}
                <TextField fullWidth size="small" type="email"
                  placeholder="Ex: funcionario@email.com" {...register('email')} />
              </Box>
            </Box>

            {/* LINHA 8: RG | CPF */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('RG')}
                <TextField fullWidth size="small" placeholder="Ex: 00.000.000-0" {...register('rg')} />
              </Box>
              <Box>
                {labelObrig('CPF')}
                <TextField fullWidth size="small" placeholder="Ex: 000.000.000-00"
                  {...register('cpf', { required: 'CPF obrigatório' })}
                  error={!!errors.cpf} helperText={errors.cpf?.message} />
              </Box>
            </Box>

            {/* LINHA 9: Função | Admissão | Demissão */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 220px 220px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Função')}
                <TextField select fullWidth size="small" defaultValue=""
                  SelectProps={{ displayEmpty: true }}
                  {...register('funcao', { required: 'Função obrigatória' })}
                  error={!!errors.funcao} helperText={errors.funcao?.message}>
                  <MenuItem value="">Selecione uma função</MenuItem>
                  {FUNCOES.map((f) => (
                    <MenuItem key={f} value={f}>{f}</MenuItem>
                  ))}
                </TextField>
              </Box>
              <Box>
                {labelObrig('Admissão')}
                <TextField type="date" fullWidth size="small"
                  InputLabelProps={{ shrink: true }}
                  {...register('dataAdmissao', { required: 'Data de admissão obrigatória' })}
                  error={!!errors.dataAdmissao} helperText={errors.dataAdmissao?.message} />
              </Box>
              <Box>
                {labelOpt('Demissão')}
                <TextField type="date" fullWidth size="small"
                  InputLabelProps={{ shrink: true }} {...register('dataDemissao')} />
              </Box>
            </Box>

            {/* LINHA 10: Salário base | Comissão */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '220px 220px 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Salário base')}
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('salario', { valueAsNumber: true, required: 'Salário obrigatório' })}
                  error={!!errors.salario} helperText={errors.salario?.message} />
              </Box>
              <Box>
                {labelObrig('Comissão (%)')}
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0, max: 100 }}
                  {...register('comissao', { valueAsNumber: true })} />
              </Box>
            </Box>

            {/* LINHA 11: Observações */}
            <Box sx={{ mb: 4 }}>
              {labelOpt('Observações')}
              <TextField fullWidth multiline rows={4}
                placeholder="Detalhes internos sobre horários, especialidades ou pagamento"
                {...register('observacao')} />
            </Box>

            {/* Botão Salvar */}
            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar funcionário'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}