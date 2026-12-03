import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Autocomplete, Box, Button, Card, CardContent, FormControlLabel,
  MenuItem, Stack, Switch, TextField, Typography, Alert, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Save, ArrowBack, Lock } from '@mui/icons-material';
import type { Usuario } from '../../types/Usuario';
import type { Funcionario } from '../../types/Funcionario';
import { usuarioService } from './usuario.service';
import { funcionarioService } from '../Funcionario/funcionario.service';

export default function UsuarioFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdicao = id !== 'novo';

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<Usuario>({
    defaultValues: {
      nome: '', login: '', email: '', senha: '', perfil: 'OPERADOR',
      funcionario: null, ativo: true,
    },
  });

  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  const [trocarSenhaOpen, setTrocarSenhaOpen] = useState(false);
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erroSenha, setErroSenha] = useState('');
  const [snackSenha, setSnackSenha] = useState(false);

  useEffect(() => {
    funcionarioService.listar().then(setFuncionarios).catch(() => {});

    if (isEdicao) {
      setLoading(true);
      usuarioService.buscarPorId(Number(id))
        .then(reset)
        .catch(() => setErro('Usuário não encontrado'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdicao, reset]);

  const onSubmit = async (data: Usuario) => {
    setErro(''); setSalvando(true);
    try {
      if (isEdicao) {
        // Não envia senha no update — usa endpoint separado
        const { senha, ...semSenha } = data;
        await usuarioService.atualizar(Number(id), semSenha as Usuario);
      } else {
        await usuarioService.criar(data);
      }
      navigate('/usuario');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao salvar');
    } finally { setSalvando(false); }
  };

  const trocarSenha = async () => {
    setErroSenha('');
    if (novaSenha.length < 6) {
      setErroSenha('Senha precisa ter no mínimo 6 caracteres');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setErroSenha('Senhas não conferem');
      return;
    }
    try {
      await usuarioService.alterarSenha(Number(id), novaSenha);
      setTrocarSenhaOpen(false);
      setNovaSenha(''); setConfirmarSenha('');
      setSnackSenha(true);
    } catch (err: any) {
      setErroSenha(err.response?.data || 'Erro ao alterar senha');
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/usuario')}>Voltar</Button>
        <Typography variant="h4">{isEdicao ? 'Editar Usuário' : 'Novo Usuário'}</Typography>
      </Stack>

      <Card>
        <CardContent>
          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={2}>
              <TextField label="Nome completo" fullWidth
                {...register('nome', { required: 'Nome obrigatório' })}
                error={!!errors.nome} helperText={errors.nome?.message} />

              <Stack direction="row" spacing={2}>
                <TextField label="Login" sx={{ flex: 1 }}
                  {...register('login', { required: 'Login obrigatório' })}
                  error={!!errors.login} helperText={errors.login?.message} />
                <TextField label="E-mail" sx={{ flex: 2 }}
                  {...register('email')}
                  type="email" />
              </Stack>

              <Stack direction="row" spacing={2}>
                <TextField select label="Perfil" sx={{ width: 200 }} defaultValue="OPERADOR"
                  {...register('perfil', { required: true })}>
                  <MenuItem value="ADMIN">Administrador</MenuItem>
                  <MenuItem value="OPERADOR">Operador</MenuItem>
                </TextField>

                <Controller
                  name="funcionario"
                  control={control}
                  render={({ field }) => (
                    <Autocomplete
                      sx={{ flex: 1 }}
                      options={funcionarios}
                      getOptionLabel={(o) => o.funcionario || ''}
                      isOptionEqualToValue={(o, v) => o.id === v?.id}
                      value={field.value || null}
                      onChange={(_, value) => field.onChange(value)}
                      renderInput={(params) => <TextField {...params} label="Funcionário vinculado (opcional)" />}
                    />
                  )}
                />
              </Stack>

              {!isEdicao && (
                <TextField label="Senha" type="password" sx={{ width: 300 }}
                  {...register('senha', {
                    required: 'Senha obrigatória',
                    minLength: { value: 6, message: 'Mínimo 6 caracteres' },
                  })}
                  error={!!errors.senha} helperText={errors.senha?.message} />
              )}

              <FormControlLabel control={<Switch defaultChecked {...register('ativo')} />} label="Ativo" />
            </Stack>

            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button type="submit" variant="contained" startIcon={<Save />} disabled={salvando}>
                {salvando ? 'Salvando...' : 'Salvar'}
              </Button>
              {isEdicao && (
                <Button variant="outlined" startIcon={<Lock />} onClick={() => setTrocarSenhaOpen(true)}>
                  Alterar Senha
                </Button>
              )}
              <Button onClick={() => navigate('/usuario')}>Cancelar</Button>
            </Stack>
          </form>
        </CardContent>
      </Card>

      <Dialog open={trocarSenhaOpen} onClose={() => setTrocarSenhaOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Alterar Senha</DialogTitle>
        <DialogContent>
          {erroSenha && <Alert severity="error" sx={{ mb: 2 }}>{erroSenha}</Alert>}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Nova senha" type="password" fullWidth
              value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
            <TextField label="Confirmar senha" type="password" fullWidth
              value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTrocarSenhaOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={trocarSenha}>Confirmar</Button>
        </DialogActions>
      </Dialog>

      {snackSenha && (
        <Alert severity="success" sx={{ position: 'fixed', bottom: 20, right: 20 }}
          onClose={() => setSnackSenha(false)}>
          Senha alterada com sucesso
        </Alert>
      )}
    </Box>
  );
}