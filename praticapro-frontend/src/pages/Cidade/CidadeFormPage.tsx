import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Stack, TextField, Typography,
  Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { Cidade } from '../../types/Cidade';
import type { Estado } from '../../types/Estado';
import { cidadeService } from './cidade.service';
import { estadoService } from '../Estado/estado.service';

export default function CidadeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<Cidade>({
    defaultValues: { nome: '', estado: null, ativo: true },
  });

  const [estados, setEstados] = useState<Estado[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroEstados, setErroEstados] = useState('');

  useEffect(() => {
    estadoService.listar()
      .then(setEstados)
      .catch((err: any) => setErroEstados('Erro ao carregar estados: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      cidadeService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Cidade não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Cidade) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await cidadeService.atualizar(Number(id), data);
      else await cidadeService.criar(data);
      navigate('/cidade');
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
      textTransform: 'none',
      px: 2.5, mx: 0.5,
      color: 'text.secondary',
      whiteSpace: 'nowrap',
      '&.Mui-selected': {
        bgcolor: 'primary.main', color: 'white',
        '&:hover': { bgcolor: 'primary.dark' },
      },
    },
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Cabeçalho */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/cidade')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Cidade' : 'Nova Cidade'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            {/* Subtítulo */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Escolha o estado por busca e seleção por nome.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}
            {erroEstados && <Alert severity="error" sx={{ mb: 3 }}>{erroEstados}</Alert>}

            {/* Linha 1: Código | Cidade | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 170px' },
              gap: 3, mb: 3, alignItems: 'flex-start',
            }}>
              {/* Código (readonly) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Código:</Typography>
                <TextField fullWidth size="small"
                  value={isEdicao ? id : ''}
                  disabled
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>

              {/* Cidade (nome) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Cidade: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: Campinas"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome} helperText={errors.nome?.message} />
              </Box>
              {/* Ativo */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Ativo:</Typography>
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

            {/* Linha 2: Estado (Autocomplete) */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '400px 1fr' },
              gap: 3, mb: 4, alignItems: 'flex-start',
            }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Estado: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <Controller
                  name="estado"
                  control={control}
                  rules={{ required: 'Estado obrigatório' }}
                  render={({ field }) => (
                    <Autocomplete
                      size="small"
                      options={estados}
                      getOptionLabel={(o) => o.nome ? `${o.nome} (${o.uf})` : ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField {...params}
                          placeholder="Selecione um estado"
                          error={!!errors.estado}
                          helperText={errors.estado?.message} />
                      )}
                    />
                  )}
                />
              </Box>
            </Box>

            {/* Botão Salvar */}
            <Button
              type="submit"
              fullWidth size="large"
              variant="contained"
              startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}
            >
              {salvando ? 'Salvando...' : 'Salvar cidade'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}