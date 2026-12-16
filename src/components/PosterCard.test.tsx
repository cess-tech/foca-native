import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { Badge } from './Badge';
import { PosterCard } from './PosterCard';

describe('PosterCard', () => {
  it('lê a linha de cima, o título e o subtítulo juntos e responde ao toque', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <PosterCard
        eyebrow="Estreia seg, 16/11"
        title="Ventosaterapia"
        subtitle="Terapias Manuais"
        onPress={onPress}
        testID="curso"
      />,
    );

    await fireEvent.press(
      screen.getByRole('button', { name: 'Estreia seg, 16/11, Ventosaterapia, Terapias Manuais' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('mostra o cadeado e o selo quando pedidos', async () => {
    await renderWithProviders(
      <PosterCard
        title="Psicofármacos"
        locked
        badge={<Badge label="Novo" tone="highlight" />}
        testID="curso"
      />,
    );
    expect(screen.getByTestId('curso-locked')).toBeOnTheScreen();
    expect(screen.getByText('Novo')).toBeOnTheScreen();
  });

  it('sem onPress, não é botão', async () => {
    await renderWithProviders(<PosterCard title="Neuroplasticidade" testID="curso" />);
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});
