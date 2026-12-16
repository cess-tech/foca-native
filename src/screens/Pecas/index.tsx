import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Countdown } from '@/components/Countdown';
import { HorizontalList } from '@/components/HorizontalList';
import { ListItem } from '@/components/ListItem';
import { MASCOT_POSES, Mascot } from '@/components/Mascot';
import { PosterCard } from '@/components/PosterCard';
import { ProgressBar, SegmentedProgress } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchField';
import { SectionHeader } from '@/components/SectionHeader';
import { SegmentedTabs } from '@/components/SegmentedTabs';
import { Dialog } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { spacing } from '@/theme';

// Tela só de desenvolvimento (rota /dev/pecas): as peças genéricas com dados de exemplo, para
// conferir com o design no aparelho. Não usa nenhum dado do servidor.
export function PecasScreen() {
  const { t } = useTranslation(['dev']);
  const areas = t('dev:pecas.exemplo.areas', { returnObjects: true });
  const [escolhidas, setEscolhidas] = useState<string[]>([areas[0] ?? '']);
  const [filtro, setFiltro] = useState('todos');
  const [aba, setAba] = useState<'aulas' | 'materiais'>('aulas');
  const nada = () => undefined;

  function alternar(area: string) {
    setEscolhidas((atuais) =>
      atuais.includes(area) ? atuais.filter((item) => item !== area) : [...atuais, area],
    );
  }

  return (
    <Screen scroll testID="pecas" contentStyle={styles.tela}>
      <Text variant="title">{t('dev:pecas.titulo')}</Text>
      <Text variant="caption">{t('dev:pecas.aviso')}</Text>

      <Secao titulo={t('dev:pecas.secoes.textos')}>
        <Text variant="display">{t('dev:pecas.exemplo.display')}</Text>
        <Text variant="title">{t('dev:pecas.exemplo.titulo')}</Text>
        <Text variant="heading">{t('dev:pecas.exemplo.heading')}</Text>
        <Text variant="subtitle">{t('dev:pecas.exemplo.subtitulo')}</Text>
        <Text>{t('dev:pecas.exemplo.corpo')}</Text>
        <Text variant="label">{t('dev:pecas.exemplo.label')}</Text>
        <Text variant="caption">{t('dev:pecas.exemplo.legenda')}</Text>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.botoes')}>
        <Button
          label={t('dev:pecas.exemplo.apple')}
          icon="logo-apple"
          variant="contrast"
          onPress={nada}
          testID="pecas-apple"
        />
        <Button
          label={t('dev:pecas.exemplo.google')}
          icon="logo-google"
          variant="cta"
          onPress={nada}
          testID="pecas-google"
        />
        <View style={styles.linha}>
          <Button
            label={t('dev:pecas.exemplo.entrar')}
            onPress={nada}
            testID="pecas-entrar"
            style={styles.flex}
          />
          <Button
            label={t('dev:pecas.exemplo.criarConta')}
            variant="secondary"
            onPress={nada}
            testID="pecas-criar"
            style={styles.flex}
          />
        </View>
        <Button
          label={t('dev:pecas.exemplo.olhada')}
          variant="soft"
          trailingIcon="chevron-forward"
          onPress={nada}
          testID="pecas-olhada"
        />
        <Button
          label={t('dev:pecas.exemplo.agoraNao')}
          variant="ghost"
          onPress={nada}
          testID="pecas-agora-nao"
        />
        <View style={styles.linha}>
          <Button
            label={t('dev:pecas.exemplo.ver')}
            variant="cta"
            size="sm"
            onPress={nada}
            testID="pecas-ver"
          />
          <Button
            label={t('dev:pecas.exemplo.baixar')}
            size="sm"
            onPress={nada}
            testID="pecas-baixar"
          />
          <Button label="" loading onPress={nada} testID="pecas-carregando" />
        </View>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.campos')}>
        <SearchField placeholder={t('dev:pecas.exemplo.busca')} testID="pecas-busca" />
        <TextField placeholder={t('dev:pecas.exemplo.email')} testID="pecas-email" />
        <TextField
          label={t('dev:pecas.exemplo.nome')}
          defaultValue={t('dev:pecas.exemplo.pessoa')}
          testID="pecas-nome"
        />
        <TextField
          label={t('dev:pecas.exemplo.whatsapp')}
          hint={t('dev:pecas.exemplo.whatsappAjuda')}
          error={t('dev:pecas.exemplo.whatsappErro')}
          testID="pecas-whatsapp"
        />
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.chips')}>
        <View style={styles.quebra}>
          {areas.map((area, indice) => (
            <Chip
              key={area}
              label={area}
              selected={escolhidas.includes(area)}
              showCheck
              badge={
                indice === 0 && escolhidas.includes(area)
                  ? t('dev:pecas.exemplo.principal')
                  : undefined
              }
              onPress={() => alternar(area)}
              testID={`pecas-area-${indice}`}
            />
          ))}
        </View>
        <View style={styles.quebra}>
          {['todos', ...areas].map((area) => (
            <Chip
              key={area}
              label={area === 'todos' ? t('dev:pecas.exemplo.todos') : area}
              selected={filtro === area}
              appearance="soft"
              onPress={() => setFiltro(area)}
              testID={`pecas-filtro-${area}`}
            />
          ))}
        </View>
        <View style={styles.quebra}>
          <Badge label={t('dev:pecas.exemplo.selos.noAr')} tone="onMedia" />
          <Badge label={t('dev:pecas.exemplo.selos.novo')} tone="highlight" />
          <Badge label={t('dev:pecas.exemplo.selos.comprado')} tone="success" />
          <Badge
            label={t('dev:pecas.exemplo.selos.concluida')}
            tone="successSoft"
            icon="checkmark"
            size="lg"
          />
          <Badge
            label={t('dev:pecas.exemplo.selos.prazo')}
            tone="danger"
            icon="time-outline"
            size="lg"
          />
          <Badge label={t('dev:pecas.exemplo.selos.aula')} />
          <Badge label={t('dev:pecas.exemplo.principal')} tone="cta" />
        </View>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.progresso')}>
        <SegmentedProgress
          segments={['done', 'done', 'todo']}
          accessibilityLabel={t('dev:pecas.exemplo.passos')}
        />
        <SegmentedProgress
          segments={['done', 'current', 'todo', 'todo', 'todo']}
          accessibilityLabel={t('dev:pecas.exemplo.progresso')}
        />
        <ProgressBar value={0.6} accessibilityLabel={t('dev:pecas.exemplo.progresso')} />
        <Card tone="brand">
          <Countdown days={2} hours={0} minutes={20} color="onPrimary" />
        </Card>
        <Card tone="warning">
          <Countdown days={2} hours={5} minutes={20} />
        </Card>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.cartoes')}>
        <SectionHeader
          title={t('dev:pecas.exemplo.heading')}
          actionLabel={t('dev:pecas.exemplo.verTodos')}
          onAction={nada}
          testID="pecas-secao"
        />
        <View style={styles.sangria}>
          <HorizontalList
            data={[0, 1, 2]}
            keyExtractor={(item) => String(item)}
            renderItem={(item) => (
              <PosterCard
                title={t('dev:pecas.exemplo.capaTitulo')}
                subtitle={t('dev:pecas.exemplo.capaArea')}
                eyebrow={item === 0 ? t('dev:pecas.exemplo.capaEstreia') : undefined}
                locked={item === 2}
                badge={
                  item === 1 ? (
                    <Badge label={t('dev:pecas.exemplo.selos.novo')} tone="highlight" />
                  ) : undefined
                }
                width={170}
                onPress={nada}
                testID={`pecas-capa-${item}`}
              />
            )}
          />
        </View>
        <Card tone="surface">
          <Text variant="heading">{t('dev:pecas.exemplo.cartaoTitulo')}</Text>
          <Text color="textMuted">{t('dev:pecas.exemplo.cartaoTexto')}</Text>
        </Card>
        <Card tone="outline" emphasis>
          <Text variant="subtitle">{t('dev:pecas.exemplo.subtitulo')}</Text>
        </Card>
        <Card tone="info">
          <Text variant="subtitle">{t('dev:pecas.exemplo.capaTitulo')}</Text>
        </Card>
        <Card tone="warning">
          <Text variant="subtitle">{t('dev:pecas.exemplo.cartaoTitulo')}</Text>
        </Card>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.lista')}>
        <View style={styles.linha}>
          <Avatar name={t('dev:pecas.exemplo.pessoa')} size={64} />
          <SectionHeader
            title={t('dev:pecas.exemplo.menu')}
            trailing={t('dev:pecas.exemplo.itens')}
            testID="pecas-compras"
          />
        </View>
        <ListItem
          label={t('dev:pecas.exemplo.menu')}
          icon="bag-handle-outline"
          onPress={nada}
          testID="pecas-menu"
        />
        <ListItem
          label={t('dev:pecas.exemplo.sair')}
          tone="danger"
          onPress={nada}
          testID="pecas-sair"
        />
        <SegmentedTabs
          options={[
            { key: 'aulas', label: t('dev:pecas.exemplo.abaAulas') },
            { key: 'materiais', label: t('dev:pecas.exemplo.abaMateriais') },
          ]}
          value={aba}
          onChange={setAba}
          testID="pecas-abas"
        />
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.mascote')}>
        <View style={styles.quebra}>
          {MASCOT_POSES.map((pose) => (
            <Mascot key={pose} pose={pose} size={96} />
          ))}
        </View>
      </Secao>

      <Secao titulo={t('dev:pecas.secoes.modal')}>
        <View style={styles.modal}>
          <Dialog onClose={nada} testID="pecas-dialog">
            <Badge
              label={t('dev:pecas.exemplo.selos.concluida')}
              tone="successSoft"
              icon="checkmark"
              size="lg"
            />
            <Text variant="display">{t('dev:pecas.exemplo.modalTitulo')}</Text>
            <Button label={t('dev:pecas.exemplo.entrar')} onPress={nada} testID="pecas-dialog-ok" />
          </Dialog>
        </View>
      </Secao>
    </Screen>
  );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={styles.secao}>
      <Text variant="label">{titulo.toLocaleUpperCase('pt-BR')}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: {
    padding: spacing.xl,
    gap: spacing['2xl'],
  },
  secao: {
    gap: spacing.md,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  quebra: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  sangria: {
    marginHorizontal: -spacing.xl,
  },
  modal: {
    height: 360,
  },
});
