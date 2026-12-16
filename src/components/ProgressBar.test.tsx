import { renderWithProviders, screen } from '../../jest/test-utils';
import { ProgressBar, SegmentedProgress } from './ProgressBar';

describe('ProgressBar', () => {
  it('informa a porcentagem ao leitor de tela', async () => {
    await renderWithProviders(
      <ProgressBar value={0.6} accessibilityLabel="3 de 5 aulas assistidas" testID="barra" />,
    );
    const barra = screen.getByRole('progressbar', { name: '3 de 5 aulas assistidas' });
    expect(barra).toHaveAccessibilityValue({ min: 0, max: 100, now: 60 });
  });

  it('prende valores fora de 0 a 1 nas pontas', async () => {
    await renderWithProviders(<ProgressBar value={1.7} accessibilityLabel="cheia" />);
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now: 100 });
  });
});

describe('SegmentedProgress', () => {
  it('desenha um trecho por parte e conta os feitos e o atual', async () => {
    await renderWithProviders(
      <SegmentedProgress
        segments={['done', 'current', 'todo']}
        accessibilityLabel="Passo 2 de 3"
        testID="passos"
      />,
    );

    expect(screen.getByTestId('passos-0-done')).toBeOnTheScreen();
    expect(screen.getByTestId('passos-1-current')).toBeOnTheScreen();
    expect(screen.getByTestId('passos-2-todo')).toBeOnTheScreen();
    expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ max: 3, now: 2 });
  });
});
