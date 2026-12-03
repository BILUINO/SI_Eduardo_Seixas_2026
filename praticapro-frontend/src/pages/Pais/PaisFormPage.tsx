import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, Stack, TextField, Typography, Alert,
  CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { Pais } from '../../types/Pais';
import { paisService } from './pais.service';

export default function PaisFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<Pais>({
    defaultValues: { nome: '', sigla: '', ddi: '', moeda: '', ativo: true },
  });

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isEdicao) {
      setLoading(true);
      paisService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('País não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Pais) => {
    setErro('');
    setSalvando(true);
    try {
      if (isEdicao) await paisService.atualizar(Number(id), data);
      else await paisService.criar(data);
      navigate('/pais');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao salvar');
    } finally {
      setSalvando(false);
    }
  };

  if (loading) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;
  }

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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/pais')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar País' : 'Novo País'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Os campos automáticos do banco permanecem fora do formulário.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}

            {/* Linha 1: Código | País | Sigla | DDI | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 130px 130px 170px' },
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

              {/* País (nome) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  País: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: Brasil"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome} helperText={errors.nome?.message} />
              </Box>

              {/* Sigla */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Sigla: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: BR"
                  inputProps={{ maxLength: 5, style: { textTransform: 'uppercase' } }}
                  {...register('sigla', { required: 'Sigla obrigatória' })}
                  error={!!errors.sigla} helperText={errors.sigla?.message} />
              </Box>

              {/* DDI */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  DDI: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: 55"
                  inputProps={{ maxLength: 5 }}
                  {...register('ddi', { required: 'DDI obrigatório' })}
                  error={!!errors.ddi} helperText={errors.ddi?.message} />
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

            {/* Linha 2: Moeda */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr' },
              gap: 3, mb: 4, alignItems: 'flex-start',
            }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Moeda: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: BRL"
                  inputProps={{ maxLength: 5, style: { textTransform: 'uppercase' } }}
                  {...register('moeda', { required: 'Moeda obrigatória' })}
                  error={!!errors.moeda} helperText={errors.moeda?.message} />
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
              {salvando ? 'Salvando...' : 'Salvar país'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}