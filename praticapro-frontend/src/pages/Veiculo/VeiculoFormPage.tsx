import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, FormControlLabel, Stack, Switch,
  TextField, Typography, Alert, CircularProgress,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { Veiculo } from '../../types/Veiculo';
import { veiculoService } from './veiculo.service';

export default function VeiculoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Veiculo>({
    defaultValues: { placa: '', modelo: '', marca: '', ano: undefined, capacidade: undefined, ativo: true },
  });

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isEdicao) {
      setLoading(true);
      veiculoService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Veículo não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Veiculo) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await veiculoService.atualizar(Number(id), data);
      else await veiculoService.criar(data);
      navigate('/veiculo');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao salvar');
    } finally { setSalvando(false); }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/veiculo')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Veículo' : 'Novo Veículo'}</Typography>
      </Stack>
      <Card>
        <CardContent>
          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <Stack direction="row" spacing={2}>
                <TextField label="Placa" sx={{ width: 180 }}
                  inputProps={{ maxLength: 10, style: { textTransform: 'uppercase' } }}
                  {...register('placa', { required: 'Placa obrigatória' })}
                  error={!!errors.placa} helperText={errors.placa?.message} />
                <TextField label="Ano" type="number" sx={{ width: 120 }}
                  inputProps={{ min: 1900, max: 2099 }}
                  {...register('ano', { valueAsNumber: true })} />
                <TextField label="Capacidade (kg)" type="number" sx={{ width: 180 }}
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('capacidade', { valueAsNumber: true })} />
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField label="Marca" fullWidth {...register('marca')} />
                <TextField label="Modelo" fullWidth {...register('modelo')} />
              </Stack>
              <FormControlLabel control={<Switch defaultChecked {...register('ativo')} />} label="Ativo" />
            </Stack>
            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button type="submit" variant="contained" startIcon={<Save />} disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </Button>
              <Button onClick={() => navigate('/veiculo')}>Cancelar</Button>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}