import { useEffect, useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Autocomplete, Stack, TextField, IconButton, CircularProgress } from '@mui/material';
import { Search } from '@mui/icons-material';
import type { Cidade } from '../types/Cidade';
import { cidadeService } from '../pages/Cidade/cidade.service';
import { viaCepService } from '../api/viaCep.service';

export default function EnderecoFields() {
  const { register, control, setValue, getValues, formState: { errors } } = useFormContext();
  const [cidades, setCidades] = useState<Cidade[]>([]);
  const [buscandoCep, setBuscandoCep] = useState(false);

  useEffect(() => {
    cidadeService.listar().then(setCidades);
  }, []);

  const buscarCep = async () => {
    const cep = getValues('cep');
    if (!cep || cep.replace(/\D/g, '').length !== 8) return;

    setBuscandoCep(true);
    try {
      const dados = await viaCepService.buscar(cep);
      if (dados.erro) return;

      setValue('logradouro', dados.logradouro);
      setValue('bairro', dados.bairro);
      setValue('complemento', dados.complemento || '');

      // Tenta achar a cidade pelo nome retornado
      const cidadeEncontrada = cidades.find(
        (c) => c.nome.toLowerCase() === dados.localidade.toLowerCase()
      );
      if (cidadeEncontrada) setValue('cidade', cidadeEncontrada);
    } finally {
      setBuscandoCep(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} alignItems="flex-start">
        <TextField
          label="CEP"
          sx={{ width: 200 }}
          inputProps={{ maxLength: 9 }}
          {...register('cep')}
        />
        <IconButton color="primary" onClick={buscarCep} sx={{ mt: 1 }} disabled={buscandoCep}>
          {buscandoCep ? <CircularProgress size={20} /> : <Search />}
        </IconButton>
      </Stack>

      <Stack direction="row" spacing={2}>
        <TextField label="Logradouro" sx={{ flex: 3 }} {...register('logradouro')} />
        <TextField label="Número" sx={{ flex: 1 }} {...register('numero')} />
      </Stack>

      <Stack direction="row" spacing={2}>
        <TextField label="Complemento" sx={{ flex: 1 }} {...register('complemento')} />
        <TextField label="Bairro" sx={{ flex: 1 }} {...register('bairro')} />
      </Stack>

      <Controller
        name="cidade"
        control={control}
        render={({ field }) => (
          <Autocomplete
            options={cidades}
            getOptionLabel={(o) => o.nome ? `${o.nome}${o.estado ? ` - ${o.estado.uf}` : ''}` : ''}
            isOptionEqualToValue={(o, v) => o.id === v?.id}
            value={field.value || null}
            onChange={(_, value) => field.onChange(value)}
            renderInput={(params) => (
              <TextField {...params} label="Cidade"
                error={!!(errors as any).cidade}
                helperText={(errors as any).cidade?.message} />
            )}
          />
        )}
      />
    </Stack>
  );
}