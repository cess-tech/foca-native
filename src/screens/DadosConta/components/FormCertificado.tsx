import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import {
  isFullName,
  isValidCpf,
  maskCpf,
  maskStoredCpf,
  onlyDigits,
  type Perfil,
  perfilErrorKey,
  useSalvarDadosCertificadoMutation,
} from '@/features/perfil';
import { spacing } from '@/theme';

type Campos = { nome: string; cpf: string };

// "Como sai no certificado": nome completo e, se a conta ainda não tem documento, o CPF.
// O react-hook-form guarda os campos e roda as validações de cada um antes de enviar; quem aceita
// de verdade é o servidor (CPF repetido, por exemplo, volta como erro).
export function FormCertificado({ perfil }: { perfil: Perfil }) {
  const { t } = useTranslation(['perfil', 'errors']);
  const salvar = useSalvarDadosCertificadoMutation(perfil.id);
  const temDocumento = Boolean(perfil.documentoNumero);
  const { control, handleSubmit } = useForm<Campos>({
    defaultValues: { nome: perfil.nomeCertificado ?? perfil.nome ?? '', cpf: '' },
  });

  const enviar = handleSubmit(({ nome, cpf }) => {
    const cpfDigitos = !temDocumento && cpf ? onlyDigits(cpf) : null;
    salvar.mutate({ nome, cpfDigitos });
  });

  return (
    <View style={styles.form} testID="dados-certificado">
      <Controller
        control={control}
        name="nome"
        rules={{ validate: (valor) => isFullName(valor) || t('perfil:erros.nome') }}
        render={({ field, fieldState }) => (
          <TextField
            label={t('perfil:dados.certificado.nome')}
            hint={t('perfil:dados.certificado.nomeAjuda')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoComplete="name"
            textContentType="name"
            testID="dados-certificado-nome"
          />
        )}
      />
      {temDocumento ? (
        <Text color="textMuted" testID="dados-certificado-cpf-guardado">
          {t('perfil:dados.certificado.cpfGuardado', {
            cpf: maskStoredCpf(perfil.documentoNumero ?? ''),
          })}
        </Text>
      ) : (
        <Controller
          control={control}
          name="cpf"
          rules={{
            validate: (valor) => !valor || isValidCpf(valor) || t('perfil:erros.cpf'),
          }}
          render={({ field, fieldState }) => (
            <TextField
              label={t('perfil:dados.certificado.cpf')}
              placeholder={t('perfil:dados.certificado.cpfPlaceholder')}
              hint={t('perfil:dados.certificado.cpfAjuda')}
              value={field.value}
              onChangeText={(valor) => field.onChange(maskCpf(valor))}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              keyboardType="number-pad"
              testID="dados-certificado-cpf"
            />
          )}
        />
      )}
      {salvar.isError ? (
        <Text color="danger" accessibilityRole="alert" testID="dados-certificado-erro">
          {t(perfilErrorKey(salvar.error))}
        </Text>
      ) : null}
      {salvar.isSuccess ? (
        <Text color="success" accessibilityRole="alert" testID="dados-certificado-ok">
          {salvar.variables.cpfDigitos
            ? t('perfil:dados.certificado.salvoComCpf')
            : t('perfil:dados.certificado.salvo')}
        </Text>
      ) : null}
      <Button
        label={t('perfil:dados.certificado.salvar')}
        variant="secondary"
        loading={salvar.isPending}
        onPress={() => void enviar()}
        testID="dados-certificado-salvar"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
});
