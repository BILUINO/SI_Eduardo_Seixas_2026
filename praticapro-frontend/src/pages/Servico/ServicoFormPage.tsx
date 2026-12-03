import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Stack, TextField, Typography,
  Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack, CloudUpload } from '@mui/icons-material';
import type { Servico } from '../../types/Servico';
import type { Categoria } from '../../types/Categoria';
import { servicoService } from './servico.service';
import { categoriaService } from '../Categoria/categoria.service';

export default function ServicoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, control, setValue, watch, formState: { errors } } = useForm<Servico>({
    defaultValues: {
      codigo: '', servico: '',
      preco: 0, percentualDesconto: 0, tempoEstimadoMinutos: 0,
      imagemUrl: '', categoria: null, ativo: true,
    },
  });

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroCat, setErroCat] = useState('');
  const [previewImagem, setPreviewImagem] = useState<string>('');

  const imagemAtual = watch('imagemUrl');

  useEffect(() => {
    categoriaService.listar().then(setCategorias)
      .catch((err: any) => setErroCat('Erro ao carregar categorias: ' + (err.message || err)));

    if (isEdicao) {
      setLoading(true);
      servicoService.buscarPorId(Number(id))
        .then((data) => {
          reset(data);
          if (data.imagemUrl) setPreviewImagem(data.imagemUrl);
        })
        .catch(() => setErro('Serviço não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const handleImagemSelecionada = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPreviewImagem(base64);
      setValue('imagemUrl', base64);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: Servico) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) await servicoService.atualizar(Number(id), data);
      else await servicoService.criar(data);
      navigate('/servico');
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
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/servico')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Serviço' : 'Novo Serviço'}</Typography>
      </Stack>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Preencha os dados do serviço abaixo.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
            {erroCat && <Alert severity="error" sx={{ mb: 2 }}>{erroCat}</Alert>}

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 280px 170px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Código')}
                <TextField fullWidth size="small" disabled value={isEdicao ? id : ''}
                  sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } }} />
              </Box>
              <Box>
                {labelObrig('Serviço')}
                <TextField fullWidth size="small" placeholder="Ex: Corte social"
                  {...register('servico', { required: 'Nome obrigatório' })}
                  error={!!errors.servico} helperText={errors.servico?.message} />
              </Box>
              <Box>
                {labelOpt('Categoria')}
                <Controller name="categoria" control={control}
                  render={({ field }) => (
                    <Autocomplete size="small" options={categorias}
                      getOptionLabel={(o) => o.categoria || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} placeholder="Selecione uma categoria" />} />
                  )} />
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

            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelObrig('Valor')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 35,00"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('preco', { valueAsNumber: true, required: 'Valor obrigatório', min: { value: 0.01, message: 'Valor inválido' } })}
                  error={!!errors.preco} helperText={errors.preco?.message} />
              </Box>
              <Box>
                {labelObrig('Duração')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 45 (min)"
                  inputProps={{ min: 0 }}
                  {...register('tempoEstimadoMinutos', { valueAsNumber: true, required: 'Duração obrigatória' })}
                  error={!!errors.tempoEstimadoMinutos} helperText={errors.tempoEstimadoMinutos?.message} />
              </Box>
              <Box>
                {labelOpt('Desconto')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 5,00"
                  inputProps={{ step: 0.01, min: 0, max: 100 }}
                  {...register('percentualDesconto', { valueAsNumber: true })} />
              </Box>
            </Box>

            <Box sx={{ mb: 4 }}>
              {labelOpt('Imagem')}
              <input type="file" accept="image/*" hidden ref={fileInputRef} onChange={handleImagemSelecionada} />
              <Box
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  border: '2px dashed #ddd', borderRadius: 2, bgcolor: 'grey.50',
                  py: 5, cursor: 'pointer', display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 1,
                  transition: 'all 0.2s',
                  '&:hover': { bgcolor: 'grey.100', borderColor: 'primary.main' },
                }}
              >
                {previewImagem || imagemAtual ? (
                  <Box component="img" src={previewImagem || imagemAtual} alt="Preview"
                    sx={{ maxHeight: 150, maxWidth: '100%', objectFit: 'contain' }} />
                ) : (
                  <>
                    <CloudUpload sx={{ color: 'text.secondary', fontSize: 40 }} />
                    <Typography color="text.secondary">
                      Clique para selecionar uma imagem do computador
                    </Typography>
                  </>
                )}
              </Box>
            </Box>

            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar serviço'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}