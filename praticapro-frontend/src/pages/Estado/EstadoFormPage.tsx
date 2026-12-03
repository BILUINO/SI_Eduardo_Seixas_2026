import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Stack, TextField, Typography,
  Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { Estado } from '../../types/Estado';
import type { Pais } from '../../types/Pais';
import { estadoService } from './estado.service';
import { paisService } from '../Pais/pais.service';

export default function EstadoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<Estado>({
    defaultValues: { nome: '', uf: '', pais: null, ativo: true },
  });

  const [paises, setPaises] = useState<Pais[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroPaises, setErroPaises] = useState('');

  useEffect(() => {
    paisService.listar()
      .then(setPaises)
      .catch((err: any) => setErroPaises('Erro ao carregar países: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      estadoService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Estado não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Estado) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await estadoService.atualizar(Number(id), data);
      else await estadoService.criar(data);
      navigate('/estado');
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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/estado')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Estado' : 'Novo Estado'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            {/* Subtítulo */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Escolha o país por busca e seleção por nome.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}
            {erroPaises && <Alert severity="error" sx={{ mb: 3 }}>{erroPaises}</Alert>}

            {/* Linha 1: Código | Estado | UF | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 200px 170px' },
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

              {/* Estado (nome) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Estado: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: São Paulo"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome} helperText={errors.nome?.message} />
              </Box>

              {/* UF */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  UF: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: SP"
                  inputProps={{ maxLength: 2, style: { textTransform: 'uppercase' } }}
                  {...register('uf', { required: 'UF obrigatória' })}
                  error={!!errors.uf} helperText={errors.uf?.message} />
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

            {/* Linha 2: País (Autocomplete) */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '400px 1fr' },
              gap: 3, mb: 4, alignItems: 'flex-start',
            }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  País: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <Controller
                  name="pais"
                  control={control}
                  rules={{ required: 'País obrigatório' }}
                  render={({ field }) => (
                    <Autocomplete
                      size="small"
                      options={paises}
                      getOptionLabel={(o) => o.nome || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField {...params}
                          placeholder="Selecione um país"
                          error={!!errors.pais}
                          helperText={errors.pais?.message} />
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
              {salvando ? 'Salvando...' : 'Salvar estado'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}