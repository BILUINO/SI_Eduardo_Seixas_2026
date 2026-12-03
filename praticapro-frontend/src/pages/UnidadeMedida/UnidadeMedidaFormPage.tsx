import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, Stack, TextField, Typography, Alert,
  CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { UnidadeMedida } from '../../types/UnidadeMedida';
import { unidadeMedidaService } from './unidade-medida.service';

export default function UnidadeMedidaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<UnidadeMedida>({
    defaultValues: { nome: '', sigla: '', ativo: true },
  });

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isEdicao) {
      setLoading(true);
      unidadeMedidaService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Unidade não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: UnidadeMedida) => {
    setErro('');
    setSalvando(true);
    try {
      if (isEdicao) await unidadeMedidaService.atualizar(Number(id), data);
      else await unidadeMedidaService.criar(data);
      navigate('/unidade-medida');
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
      px: 2.5,
      mx: 0.5,
      color: 'text.secondary',
      whiteSpace: 'nowrap',
      '&.Mui-selected': {
        bgcolor: 'primary.main',
        color: 'white',
        '&:hover': { bgcolor: 'primary.dark' },
      },
    },
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Cabeçalho com Voltar */}
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/unidade-medida')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Unidade de Medida' : 'Nova Unidade de Medida'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            {/* Subtítulo */}
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Cadastre unidades usadas no estoque e na venda de produtos.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}

            {/* Linha 1: Código | Unidade | Sigla | Ativo */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '140px 1fr 200px 170px' },
                gap: 3,
                mb: 4,
                alignItems: 'flex-start',
              }}
            >
              {/* Código (readonly) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Código:</Typography>
                <TextField
                  fullWidth size="small"
                  value={isEdicao ? id : ''}
                  disabled
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }}
                />
              </Box>

              {/* Unidade de Medida (nome) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Unidade de Medida: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField
                  fullWidth size="small"
                  placeholder="Ex: Unidade"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome}
                  helperText={errors.nome?.message}
                />
              </Box>

              {/* Sigla */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Sigla: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField
                  fullWidth size="small"
                  placeholder="Ex: UN"
                  inputProps={{ maxLength: 10, style: { textTransform: 'uppercase' } }}
                  {...register('sigla', { required: 'Sigla obrigatória' })}
                  error={!!errors.sigla}
                  helperText={errors.sigla?.message}
                />
              </Box>

              {/* Ativo (toggle Sim/Não) */}
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Ativo:</Typography>
                <Controller
                  name="ativo"
                  control={control}
                  render={({ field }) => (
                    <ToggleButtonGroup
                      exclusive
                      disabled={!isEdicao}
                      value={field.value ? 'SIM' : 'NAO'}
                      onChange={(_, v) => v && field.onChange(v === 'SIM')}
                      sx={toggleSx}
                    >
                      <ToggleButton value="SIM">Sim</ToggleButton>
                      <ToggleButton value="NAO">Não</ToggleButton>
                    </ToggleButtonGroup>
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
              {salvando ? 'Salvando...' : 'Salvar unidade de medida'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}