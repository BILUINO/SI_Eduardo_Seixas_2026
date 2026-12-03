import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, FormProvider, Controller, useFieldArray } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Divider, FormControlLabel,
  IconButton, MenuItem, Stack, Switch, TextField, Typography, Alert, CircularProgress,
} from '@mui/material';
import { Save, ArrowBack, Add, Delete } from '@mui/icons-material';
import type { Transportadora } from '../../types/Transportadora';
import type { Pais } from '../../types/Pais';
import { transportadoraService } from './transportadora.service';
import { paisService } from '../Pais/pais.service';
import EnderecoFields from '../../components/EnderecoFields';

// modal = aberta como pop-up dentro de outra tela (ex.: Nota de Entrada)
interface TransportadoraFormPageProps {
  modal?: boolean;
  onSalvo?: (transportadora: Transportadora) => void;
  onCancelar?: () => void;
}

export default function TransportadoraFormPage({ modal, onSalvo, onCancelar }: TransportadoraFormPageProps) {
  const params = useParams();
  const id = modal ? 'novo' : params.id;
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const methods = useForm<Transportadora>({
    defaultValues: {
      cpfCnpj: '', transportadora: '', apelido: '', tipo: 2, rgIe: '', antt: '',
      cep: '', logradouro: '', numero: '', complemento: '', bairro: '',
      cidade: null, nacionalidade: null, observacao: '', ativo: true,
      emails: [], telefones: [],
    },
  });
  const { register, handleSubmit, reset, control, watch, formState: { errors } } = methods;

  const { fields: emailFields, append: appendEmail, remove: removeEmail } = useFieldArray({
    control, name: 'emails',
  });
  const { fields: telFields, append: appendTel, remove: removeTel } = useFieldArray({
    control, name: 'telefones',
  });

  const [paises, setPaises] = useState<Pais[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const tipoAtual = watch('tipo');

  useEffect(() => {
    paisService.listar().then(setPaises);
    if (isEdicao && id) {
      setLoading(true);
      transportadoraService.buscarPorCpfCnpj(id)
        .then(reset)
        .catch(() => setErro('Transportadora não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Transportadora) => {
    setErro(''); setSalvando(true);
    try {
      const salvo = isEdicao && id
        ? await transportadoraService.atualizar(id, data)
        : await transportadoraService.criar(data);
      if (onSalvo) { onSalvo(salvo); return; }
      navigate('/transportadora');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao salvar');
    } finally { setSalvando(false); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => (onCancelar ? onCancelar() : navigate('/transportadora'))}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Transportadora' : 'Nova Transportadora'}</Typography>
      </Stack>

      <FormProvider {...methods}>
        <form onSubmit={(e) => { e.stopPropagation(); handleSubmit(onSubmit)(e); }}>
          <Stack spacing={3}>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Dados Principais</Typography>
                {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
                <Stack spacing={2}>
                  <Stack direction="row" spacing={2}>
                    <TextField select label="Tipo" sx={{ width: 200 }} defaultValue={2}
                      {...register('tipo', { valueAsNumber: true })}>
                      <MenuItem value={1}>Pessoa Física</MenuItem>
                      <MenuItem value={2}>Pessoa Jurídica</MenuItem>
                    </TextField>
                    <TextField
                      label={tipoAtual === 2 ? 'CNPJ' : 'CPF'}
                      sx={{ width: 220 }}
                      disabled={isEdicao}
                      {...register('cpfCnpj', { required: 'CPF/CNPJ obrigatório' })}
                      error={!!errors.cpfCnpj}
                      helperText={errors.cpfCnpj?.message || (isEdicao ? 'Não pode ser alterado' : '')}
                    />
                    <TextField label={tipoAtual === 2 ? 'IE' : 'RG'} sx={{ width: 180 }} {...register('rgIe')} />
                    <TextField label="ANTT" sx={{ width: 150 }} {...register('antt')} />
                  </Stack>

                  <TextField label={tipoAtual === 2 ? 'Razão Social' : 'Nome'} fullWidth
                    {...register('transportadora', { required: 'Obrigatório' })}
                    error={!!errors.transportadora} helperText={errors.transportadora?.message} />

                  <TextField label={tipoAtual === 2 ? 'Nome Fantasia' : 'Apelido'} fullWidth {...register('apelido')} />
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Endereço</Typography>
                <EnderecoFields />
                <Divider sx={{ my: 2 }} />
                <Controller
                  name="nacionalidade"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      options={paises}
                      getOptionLabel={(o) => o.nome}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} label="Nacionalidade" />}
                    />
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h6">E-mails</Typography>
                  <Button size="small" startIcon={<Add />}
                    onClick={() => appendEmail({ email: '', tipo: 'COMERCIAL', principal: emailFields.length === 0, ativo: true })}>
                    Adicionar
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {emailFields.length === 0 && (
                    <Typography variant="body2" color="text.secondary">Nenhum e-mail cadastrado.</Typography>
                  )}
                  {emailFields.map((field, idx) => (
                    <Stack key={field.id} direction="row" spacing={2} alignItems="center">
                      <TextField label="E-mail" sx={{ flex: 2 }}
                        {...register(`emails.${idx}.email` as const, { required: 'E-mail obrigatório' })} />
                      <TextField select label="Tipo" sx={{ width: 160 }} defaultValue="COMERCIAL"
                        {...register(`emails.${idx}.tipo` as const)}>
                        <MenuItem value="COMERCIAL">Comercial</MenuItem>
                        <MenuItem value="OPERACIONAL">Operacional</MenuItem>
                        <MenuItem value="FINANCEIRO">Financeiro</MenuItem>
                        <MenuItem value="OUTRO">Outro</MenuItem>
                      </TextField>
                      <FormControlLabel
                        control={<Switch {...register(`emails.${idx}.principal` as const)} />}
                        label="Principal" />
                      <IconButton color="error" onClick={() => removeEmail(idx)}><Delete /></IconButton>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h6">Telefones</Typography>
                  <Button size="small" startIcon={<Add />}
                    onClick={() => appendTel({ telefone: '', tipo: 'COMERCIAL', principal: telFields.length === 0, ativo: true })}>
                    Adicionar
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {telFields.length === 0 && (
                    <Typography variant="body2" color="text.secondary">Nenhum telefone cadastrado.</Typography>
                  )}
                  {telFields.map((field, idx) => (
                    <Stack key={field.id} direction="row" spacing={2} alignItems="center">
                      <TextField label="Telefone" sx={{ width: 200 }}
                        {...register(`telefones.${idx}.telefone` as const, { required: 'Telefone obrigatório' })} />
                      <TextField select label="Tipo" sx={{ width: 160 }} defaultValue="COMERCIAL"
                        {...register(`telefones.${idx}.tipo` as const)}>
                        <MenuItem value="COMERCIAL">Comercial</MenuItem>
                        <MenuItem value="CELULAR">Celular</MenuItem>
                        <MenuItem value="WHATSAPP">WhatsApp</MenuItem>
                        <MenuItem value="FAX">Fax</MenuItem>
                      </TextField>
                      <FormControlLabel
                        control={<Switch {...register(`telefones.${idx}.principal` as const)} />}
                        label="Principal" />
                      <IconButton color="error" onClick={() => removeTel(idx)}><Delete /></IconButton>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Outras Informações</Typography>
                <Stack spacing={2}>
                  <TextField label="Observação" fullWidth multiline rows={3} {...register('observacao')} />
                  <FormControlLabel control={<Switch defaultChecked {...register('ativo')} />} label="Ativo" />
                </Stack>
              </CardContent>
            </Card>

            <Stack direction="row" spacing={2}>
              <Button type="submit" variant="contained" startIcon={<Save />} disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </Button>
              <Button onClick={() => (onCancelar ? onCancelar() : navigate('/transportadora'))}>Cancelar</Button>
            </Stack>
          </Stack>
        </form>
      </FormProvider>
    </Box>
  );
}