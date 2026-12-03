import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Box, Button, Card, CardContent, TextField, Typography, Alert,
} from '@mui/material';
import { useAuth } from '../../auth/AuthContext';

interface FormData {
  login: string;
  senha: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: FormData) => {
    setErro('');
    setLoading(true);
    try {
      await login(data.login, data.senha);
      navigate('/');
    } catch (err: any) {
      setErro(err.response?.data || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#f5f5f5',
      }}
    >
      <Card sx={{ width: 400, p: 2 }}>
        <CardContent>
          <Typography variant="h5" align="center" gutterBottom>
            PraticaPro
          </Typography>
          <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
            Rafler Personalizados
          </Typography>

          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              label="Login"
              margin="normal"
              {...register('login', { required: 'Login obrigatório' })}
              error={!!errors.login}
              helperText={errors.login?.message}
            />
            <TextField
              fullWidth
              label="Senha"
              type="password"
              margin="normal"
              {...register('senha', { required: 'Senha obrigatória' })}
              error={!!errors.senha}
              helperText={errors.senha?.message}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{ mt: 3 }}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  );
}