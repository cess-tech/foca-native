import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { ActionCard } from './ActionCard';
import { Text } from './Text';

describe('ActionCard', () => {
  it('é um botão com o título e a descrição no nome, e chama o onPress', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <ActionCard
        title="Comprar esta edição"
        description="Todas as palestras"
        badge="Libera tudo"
        onPress={onPress}
        testID="opcao"
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Comprar esta edição, Todas as palestras' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Libera tudo')).toBeOnTheScreen();
  });

  it('com heading, desenha a peça no lugar do título e o leitor continua lendo o título', async () => {
    await renderWithProviders(
      <ActionCard
        title="FocaFlix"
        heading={<Text>FOCAFLIX</Text>}
        tone="brand"
        onPress={jest.fn()}
        testID="opcao"
      />,
    );

    expect(screen.getByText('FOCAFLIX')).toBeOnTheScreen();
    expect(screen.queryByText('FocaFlix')).not.toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'FocaFlix' })).toBeOnTheScreen();
  });
});
