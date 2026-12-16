import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { maskPhoneBR } from '@/features/auth';
import {
  type Categoria,
  isPerfilTipo,
  onlyDigits,
  orderAreas,
  type Perfil,
  PERFIL_TIPOS,
  type PerfilTipo,
  perfilErrorKey,
  phoneDigitsFromStored,
  toggleArea,
  useAtualizarPerfilMutation,
} from '@/features/perfil';
import { spacing } from '@/theme';

type Campos = { tipo: PerfilTipo | null; areas: string[]; telefone: string };

export type FormPerfilProps = {
  perfil: Perfil;
  areasDoUsuario: string[];
  categorias: Categoria[];
};

// "Seu perfil": estudante ou profissional, áreas de interesse (a primeira é a principal) e
// WhatsApp, pela RPC atualizar_perfil, que valida tudo de novo no servidor.
export function FormPerfil({ perfil, areasDoUsuario, categorias }: FormPerfilProps) {
  const { t } = useTranslation(['perfil', 'errors']);
  const atualizar = useAtualizarPerfilMutation();
  const { control, handleSubmit } = useForm<Campos>({
    defaultValues: {
      tipo: isPerfilTipo(perfil.perfilTipo) ? perfil.perfilTipo : null,
      areas: orderAreas(perfil.categoriaPrincipalId, areasDoUsuario),
      telefone: maskPhoneBR(phoneDigitsFromStored(perfil.telefone)),
    },
  });

  const enviar = handleSubmit(({ tipo, areas, telefone }) => {
    if (!tipo) return;
    atualizar.mutate({
      perfilTipo: tipo,
      categoriaIds: areas,
      nome: null,
      telefoneDigitos: onlyDigits(telefone),
    });
  });

  return (
    <View style={styles.form} testID="dados-perfil">
      <Controller
        control={control}
        name="tipo"
        rules={{ validate: (valor) => valor !== null || t('perfil:erros.tipo') }}
        render={({ field, fieldState }) => (
          <View style={styles.grupo}>
            <Text variant="subtitle">{t('perfil:dados.perfil.tipo')}</Text>
            <View style={styles.chips}>
              {PERFIL_TIPOS.map((tipo) => (
                <Chip
                  key={tipo}
                  label={t(`perfil:dados.perfil.${tipo}`)}
                  selected={field.value === tipo}
                  onPress={() => field.onChange(tipo)}
                  testID={`dados-perfil-tipo-${tipo}`}
                />
              ))}
            </View>
            {fieldState.error ? (
              <Text variant="caption" color="danger">
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="areas"
        rules={{ validate: (valor) => valor.length > 0 || t('perfil:erros.areas') }}
        render={({ field, fieldState }) => (
          <View style={styles.grupo}>
            <Text variant="subtitle">{t('perfil:dados.perfil.areas')}</Text>
            <Text variant="caption">{t('perfil:dados.perfil.areasAjuda')}</Text>
            <View style={styles.chips}>
              {categorias.map((categoria) => (
                <Chip
                  key={categoria.id}
                  label={categoria.nome}
                  selected={field.value.includes(categoria.id)}
                  showCheck
                  badge={
                    field.value[0] === categoria.id ? t('perfil:onboarding.principal') : undefined
                  }
                  onPress={() => field.onChange(toggleArea(field.value, categoria.id))}
                  testID={`dados-perfil-area-${categoria.id}`}
                />
              ))}
            </View>
            {fieldState.error ? (
              <Text variant="caption" color="danger">
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="telefone"
        render={({ field }) => (
          <TextField
            label={t('perfil:dados.perfil.whatsapp')}
            placeholder={t('perfil:onboarding.dados.whatsappPlaceholder')}
            value={field.value}
            onChangeText={(valor) => field.onChange(maskPhoneBR(valor))}
            onBlur={field.onBlur}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            testID="dados-perfil-whatsapp"
          />
        )}
      />

      {atualizar.isError ? (
        <Text color="danger" accessibilityRole="alert" testID="dados-perfil-erro">
          {t(perfilErrorKey(atualizar.error))}
        </Text>
      ) : null}
      {atualizar.isSuccess ? (
        <Text color="success" accessibilityRole="alert" testID="dados-perfil-ok">
          {t('perfil:dados.perfil.salvo')}
        </Text>
      ) : null}
      <Button
        label={t('perfil:dados.perfil.salvar')}
        variant="secondary"
        loading={atualizar.isPending}
        onPress={() => void enviar()}
        testID="dados-perfil-salvar"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.xl,
  },
  grupo: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
