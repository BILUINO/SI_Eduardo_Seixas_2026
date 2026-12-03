import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, Stack, TextField, Typography, Alert,
  CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import type { FormaPagamento } from '../../types/FormaPagamento';
import { formaPagamentoService } from './forma-pagamento.service';

export default function FormaPagamentoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormaPagamento>({
    defaultValues: { nome: '', descricao: '', ativo: true },
  });

  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    if (isEdicao) {
      setLoading(true);
      formaPagamentoService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Forma de pagamento não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: FormaPagamento) => {
    setErro('');
    setSalvando(true);
    try {
      if (isEdicao) await formaPagamentoService.atualizar(Number(id), data);
      else await formaPagamentoService.criar(data);
      navigate('/forma-pagamento');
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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/forma-pagamento')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Forma de Pagamento' : 'Nova Forma de Pagamento'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Cadastre dinheiro, PIX, cartões, boletos e outros meios de pagamento.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}

            {/* Linha 1: Código | Forma | Ativo */}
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
                  Forma de Pagamento: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small"
                  placeholder="Ex: PIX, Dinheiro, Cartão de Crédito"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome} helperText={errors.nome?.message} />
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

            {/* Descrição */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Descrição:</Typography>
              <TextField fullWidth multiline rows={5}
                placeholder="Descreva regras, observações ou detalhes da forma de pagamento"
                {...register('descricao')} />
            </Box>

            {/* Botão Salvar */}
            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar forma de pagamento'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}