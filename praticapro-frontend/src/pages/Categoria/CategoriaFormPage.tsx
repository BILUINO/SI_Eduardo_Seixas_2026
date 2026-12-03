import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, Stack, TextField, Typography, Alert,
  CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { Categoria } from '../../types/Categoria';
import { categoriaService } from './categoria.service';

export default function CategoriaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<Categoria>({
    defaultValues: { categoria: '', ativo: true },
  });

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isEdicao) {
      setLoading(true);
      categoriaService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Categoria não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Categoria) => {
    setErro('');
    setSalvando(true);
    try {
      if (isEdicao) await categoriaService.atualizar(Number(id), data);
      else await categoriaService.criar(data);
      navigate('/categoria');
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
      textTransform: 'none', px: 2.5, mx: 0.5,
      color: 'text.secondary', whiteSpace: 'nowrap',
      '&.Mui-selected': {
        bgcolor: 'primary.main', color: 'white',
        '&:hover': { bgcolor: 'primary.dark' },
      },
    },
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/categoria')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Categoria' : 'Nova Categoria'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Cadastre categorias para organizar produtos, serviços ou ambos.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 170px' },
              gap: 3, mb: 4, alignItems: 'flex-start',
            }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Código:</Typography>
                <TextField fullWidth size="small" value={isEdicao ? id : ''} disabled
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>

              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Categoria: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" placeholder="Ex: Finalização"
                  {...register('categoria', { required: 'Nome obrigatório' })}
                  error={!!errors.categoria} helperText={errors.categoria?.message} />
              </Box>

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

            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar categoria'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}