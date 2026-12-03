import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Chip, IconButton,
  Stack, TextField, Typography, Alert, CircularProgress,
  ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack, Add, Delete } from '@mui/icons-material';
import type { CondicaoPagamento } from '../../types/CondicaoPagamento';
import type { FormaPagamento } from '../../types/FormaPagamento';
import { condicaoPagamentoService } from './condicao-pagamento.service';
import { formaPagamentoService } from '../FormaPagamento/forma-pagamento.service';

// modal = aberta como pop-up dentro de outra tela (ex.: Nota de Entrada)
interface CondicaoPagamentoFormPageProps {
  modal?: boolean;
  onSalvo?: (condicao: CondicaoPagamento) => void;
  onCancelar?: () => void;
}

export default function CondicaoPagamentoFormPage({ modal, onSalvo, onCancelar }: CondicaoPagamentoFormPageProps) {
  const params = useParams();
  const id = modal ? 'novo' : params.id;
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, watch, formState: { errors } } = useForm<CondicaoPagamento>({
    defaultValues: {
      condicaoPagamento: '', descricao: '',
      numeroParcelas: 1, aVista: false,
      percentualJuros: 0, percentualMulta: 0, percentualDesconto: 0,
      ativo: true,
      parcelas: [{ numeroParcela: 1, dias: 0, percentual: 100, formaPagamento: null }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'parcelas' });

  const [formasPagamento, setFormasPagamento] = useState<FormaPagamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroFormas, setErroFormas] = useState('');

  // Soma reativa dos percentuais
  const parcelasWatch = watch('parcelas');
  const somaPercentuais = parcelasWatch?.reduce((acc, p) => acc + (Number(p.percentual) || 0), 0) || 0;
  const somaOk = Math.abs(somaPercentuais - 100) < 0.01;

  useEffect(() => {
    formaPagamentoService.listar()
      .then(setFormasPagamento)
      .catch((err: any) => setErroFormas('Erro ao carregar formas de pagamento: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      condicaoPagamentoService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Condição não encontrada'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: CondicaoPagamento) => {
    setErro(''); setSalvando(true);
    try {
      // Calcula automaticamente os campos a partir das parcelas
      const dataFinal: CondicaoPagamento = {
        ...data,
        numeroParcelas: data.parcelas.length,
        aVista: data.parcelas.length === 1 && Number(data.parcelas[0].dias) === 0,
      };
      const salvo = isEdicao
        ? await condicaoPagamentoService.atualizar(Number(id), dataFinal)
        : await condicaoPagamentoService.criar(dataFinal);
      if (onSalvo) { onSalvo(salvo); return; }
      navigate('/condicao-pagamento');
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
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => (onCancelar ? onCancelar() : navigate('/condicao-pagamento'))}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Condição de Pagamento' : 'Nova Condição de Pagamento'}</Typography>
      </Stack>

      <form onSubmit={(e) => { e.stopPropagation(); handleSubmit(onSubmit)(e); }}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Cadastre prazos, parcelas e ajustes financeiros para clientes.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 3 }}>{erro}</Alert>}
            {erroFormas && <Alert severity="error" sx={{ mb: 3 }}>{erroFormas}</Alert>}

            {/* Linha 1: Código | Condição | Ativo */}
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
                  Condição de Pagamento: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small"
                  placeholder="Ex: À vista, 30 dias, Parcelado 3x"
                  {...register('condicaoPagamento', { required: 'Nome obrigatório' })}
                  error={!!errors.condicaoPagamento}
                  helperText={errors.condicaoPagamento?.message} />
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

            {/* Linha 2: Juro | Multa | Desconto */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 140px 140px 1fr' },
              gap: 3, mb: 4, alignItems: 'flex-start',
            }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Juro (%): <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('percentualJuros', { valueAsNumber: true })} />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Multa (%): <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('percentualMulta', { valueAsNumber: true })} />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Desconto (%): <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                </Typography>
                <TextField fullWidth size="small" type="number"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('percentualDesconto', { valueAsNumber: true })} />
              </Box>
            </Box>

            {/* Seção Parcelas */}
            <Box sx={{ mb: 4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>Parcelas</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Adicione as parcelas para esta condição de pagamento. O percentual total deve ser igual a 100%.
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={`Soma: ${somaPercentuais.toFixed(2)}%`}
                    color={somaOk ? 'success' : 'error'}
                    size="small"
                  />
                  <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => append({
                      numeroParcela: fields.length + 1,
                      dias: 0,
                      percentual: 0,
                      formaPagamento: null,
                    })}
                    sx={{ textTransform: 'none' }}
                  >
                    Adicionar parcela
                  </Button>
                </Stack>
              </Stack>

              {!somaOk && (
                <Alert severity="warning" sx={{ my: 2 }}>
                  A soma dos percentuais precisa ser exatamente 100%. Atual: {somaPercentuais.toFixed(2)}%.
                </Alert>
              )}

              <Stack spacing={2} sx={{ mt: 2 }}>
                {fields.map((field, idx) => (
                  <Card key={field.id} variant="outlined" sx={{ bgcolor: 'grey.50' }}>
                    <CardContent sx={{ py: 2 }}>
                      <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', md: '90px 170px 1fr 140px 60px' },
                        gap: 2, alignItems: 'flex-start',
                      }}>
                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                            Parcela:
                          </Typography>
                          <TextField fullWidth size="small" type="number" disabled
                            inputProps={{ min: 1 }}
                            value={idx + 1}
                            sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }}
                            {...register(`parcelas.${idx}.numeroParcela` as const, { valueAsNumber: true })} />
                        </Box>

                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                            Dias para vencimento: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                          </Typography>
                          <TextField fullWidth size="small" type="number"
                            inputProps={{ min: 0 }}
                            {...register(`parcelas.${idx}.dias` as const, { valueAsNumber: true })} />
                        </Box>

                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                            Forma de Pagamento: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                          </Typography>
                          <Controller
                            name={`parcelas.${idx}.formaPagamento` as const}
                            control={control}
                            render={({ field }) => (
                              <Autocomplete
                                size="small"
                                options={formasPagamento}
                                getOptionLabel={(o) => o.nome || ''}
                                isOptionEqualToValue={(o, v) => o.id === v?.id}
                                value={field.value || null}
                                onChange={(_, value) => field.onChange(value)}
                                renderInput={(params) => (
                                  <TextField {...params} placeholder="Selecione uma forma" />
                                )}
                              />
                            )}
                          />
                        </Box>

                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                            Percentual: <Box component="span" sx={{ color: 'error.main' }}>*</Box>
                          </Typography>
                          <TextField fullWidth size="small" type="number"
                            inputProps={{ step: 0.01, min: 0, max: 100 }}
                            {...register(`parcelas.${idx}.percentual` as const, { valueAsNumber: true })} />
                        </Box>

                        <Box>
                          <Typography variant="caption" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
                            Ações:
                          </Typography>
                          <IconButton
                            color="error"
                            disabled={fields.length === 1}
                            onClick={() => remove(idx)}
                            sx={{ bgcolor: 'grey.200', '&:hover': { bgcolor: 'error.light', color: 'white' } }}
                          >
                            <Delete />
                          </IconButton>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Box>

            <Button
              type="submit"
              fullWidth size="large"
              variant="contained"
              startIcon={<Save />}
              disabled={salvando || !somaOk}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}
            >
              {salvando ? 'Salvando...' : 'Salvar condição'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}