import { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, Stack, TextField, Typography,
  Alert, CircularProgress, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Save, ArrowBack, CloudUpload } from '@mui/icons-material';
import type { Produto } from '../../types/Produto';
import type { Categoria } from '../../types/Categoria';
import type { Marca } from '../../types/Marca';
import type { UnidadeMedida } from '../../types/UnidadeMedida';
import { produtoService } from './produto.service';
import { categoriaService } from '../Categoria/categoria.service';
import { marcaService } from '../Marca/marca.service';
import { unidadeMedidaService } from '../UnidadeMedida/unidade-medida.service';

// modal = aberta como pop-up dentro de outra tela (ex.: Nota de Entrada)
interface ProdutoFormPageProps {
  modal?: boolean;
  onSalvo?: (produto: Produto) => void;
  onCancelar?: () => void;
}

export default function ProdutoFormPage({ modal, onSalvo, onCancelar }: ProdutoFormPageProps) {
  const params = useParams();
  const id = modal ? 'novo' : params.id;
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, control, setValue, watch, formState: { errors } } = useForm<Produto>({
    defaultValues: {
      codigo: '', nome: '',
      preco: 0, custo: 0, quantidade: 0, percentualDesconto: 0,
      imagemUrl: '',
      marca: null, unidadeMedida: null, categoria: null,
      ativo: true,
    },
  });

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [unidades, setUnidades] = useState<UnidadeMedida[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [erroCat, setErroCat] = useState('');
  const [erroMar, setErroMar] = useState('');
  const [erroUn, setErroUn] = useState('');
  const [previewImagem, setPreviewImagem] = useState<string>('');

  const imagemAtual = watch('imagemUrl');

  useEffect(() => {
    categoriaService.listar().then(setCategorias)
      .catch((err: any) => setErroCat('Erro ao carregar categorias: ' + (err.message || err)));
    marcaService.listar().then(setMarcas)
      .catch((err: any) => setErroMar('Erro ao carregar marcas: ' + (err.message || err)));
    unidadeMedidaService.listar().then(setUnidades)
      .catch((err: any) => setErroUn('Erro ao carregar unidades de medida: ' + (err.message || err)));

    if (isEdicao && id) {
      setLoading(true);
      produtoService.buscarPorCodigo(id)
        .then((data) => {
          reset(data);
          if (data.imagemUrl) setPreviewImagem(data.imagemUrl);
        })
        .catch(() => setErro('Produto não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const handleImagemSelecionada = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Converte pra base64 (placeholder — upload real virá depois)
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setPreviewImagem(base64);
      setValue('imagemUrl', base64);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: Produto) => {
    setErro(''); setSalvando(true);
    try {
      const salvo = isEdicao && id
        ? await produtoService.atualizar(id, data)
        : await produtoService.criar(data);
      if (onSalvo) { onSalvo(salvo); return; }
      navigate('/produto');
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
        <Button startIcon={<ArrowBack />} onClick={() => (onCancelar ? onCancelar() : navigate('/produto'))}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Produto' : 'Novo Produto'}</Typography>
      </Stack>

      <form onSubmit={(e) => { e.stopPropagation(); handleSubmit(onSubmit)(e); }}>
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: { xs: 3, md: 5 } }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              Preencha os dados do produto abaixo.
            </Typography>

            {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
            {erroCat && <Alert severity="error" sx={{ mb: 2 }}>{erroCat}</Alert>}
            {erroMar && <Alert severity="error" sx={{ mb: 2 }}>{erroMar}</Alert>}
            {erroUn && <Alert severity="error" sx={{ mb: 2 }}>{erroUn}</Alert>}

            {/* LINHA 1: Código | Produto | Unidade de Medida | Ativo */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '140px 1fr 240px 170px' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Código')}
                <TextField fullWidth size="small"
                  disabled={isEdicao}
                  placeholder={isEdicao ? '' : 'Auto'}
                  inputProps={{ maxLength: 10, style: { textTransform: 'uppercase' } }}
                  {...register('codigo', { required: !isEdicao && 'Código obrigatório' })}
                  sx={isEdicao ? { '& .MuiOutlinedInput-root': { bgcolor: 'grey.100' } } : {}} />
              </Box>
              <Box>
                {labelObrig('Produto')}
                <TextField fullWidth size="small" placeholder="Ex: Pomada modeladora"
                  {...register('nome', { required: 'Nome obrigatório' })}
                  error={!!errors.nome} helperText={errors.nome?.message} />
              </Box>
              <Box>
                {labelOpt('Unidade de Medida')}
                <Controller name="unidadeMedida" control={control}
                  render={({ field }) => (
                    <Autocomplete size="small" options={unidades}
                      getOptionLabel={(o) => o.nome ? `${o.nome}${o.sigla ? ` (${o.sigla})` : ''}` : ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} placeholder="Ex: Unidade (UN)" />} />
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

            {/* LINHA 2: Categoria | Marca */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: 3, mb: 3,
            }}>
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
                {labelOpt('Marca')}
                <Controller name="marca" control={control}
                  render={({ field }) => (
                    <Autocomplete size="small" options={marcas}
                      getOptionLabel={(o) => o.marca || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} placeholder="Selecione uma marca" />} />
                  )} />
              </Box>
            </Box>

            {/* LINHA 3: Valor de compra | Preço de venda | Estoque | Desconto */}
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' },
              gap: 3, mb: 3,
            }}>
              <Box>
                {labelOpt('Valor de compra')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 20,00"
                  inputProps={{ step: 0.0001, min: 0 }}
                  {...register('custo', { valueAsNumber: true, min: { value: 0, message: 'Valor inválido' } })}
                  error={!!errors.custo} helperText={errors.custo?.message} />
              </Box>
              <Box>
                {labelObrig('Preço de venda')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 39,90"
                  inputProps={{ step: 0.01, min: 0 }}
                  {...register('preco', { valueAsNumber: true, required: 'Valor obrigatório', min: { value: 0.01, message: 'Valor inválido' } })}
                  error={!!errors.preco} helperText={errors.preco?.message} />
              </Box>
              <Box>
                {labelObrig('Estoque')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 12"
                  inputProps={{ step: 0.001, min: 0 }}
                  {...register('quantidade', { valueAsNumber: true, required: 'Estoque obrigatório' })}
                  error={!!errors.quantidade} helperText={errors.quantidade?.message} />
              </Box>
              <Box>
                {labelOpt('Desconto')}
                <TextField fullWidth size="small" type="number" placeholder="Ex: 5,00"
                  inputProps={{ step: 0.01, min: 0, max: 100 }}
                  {...register('percentualDesconto', { valueAsNumber: true })} />
              </Box>
            </Box>

            {/* LINHA 4: Imagem (upload) */}
            <Box sx={{ mb: 3 }}>
              {labelOpt('Imagem')}
              <input
                type="file"
                accept="image/*"
                hidden
                ref={fileInputRef}
                onChange={handleImagemSelecionada}
              />
              <Box
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  border: '2px dashed #ddd',
                  borderRadius: 2,
                  bgcolor: 'grey.50',
                  py: 5,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  transition: 'all 0.2s',
                  '&:hover': { bgcolor: 'grey.100', borderColor: 'primary.main' },
                }}
              >
                {previewImagem || imagemAtual ? (
                  <Box
                    component="img"
                    src={previewImagem || imagemAtual}
                    alt="Preview"
                    sx={{ maxHeight: 150, maxWidth: '100%', objectFit: 'contain' }}
                  />
                ) : (
                  <>
                    <CloudUpload sx={{ color: 'text.secondary', fontSize: 40 }} />
                    <Typography color="text.secondary">
                      Clique para selecionar uma imagem do computador
                    </Typography>
                  </>
                )}
              </Box>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                A imagem será enviada apenas ao salvar o produto.
              </Typography>
            </Box>
   

            {/* Botão Salvar */}
            <Button type="submit" fullWidth size="large" variant="contained" startIcon={<Save />}
              disabled={salvando}
              sx={{ py: 1.5, textTransform: 'none', fontSize: '1rem', fontWeight: 600 }}>
              {salvando ? 'Salvando...' : 'Salvar produto'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}