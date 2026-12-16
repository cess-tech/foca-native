import { renderWithProviders, screen } from '../../jest/test-utils';
import { Countdown } from './Countdown';

describe('Countdown', () => {
  it('mostra cada parte com dois dígitos e lê a frase inteira', async () => {
    await renderWithProviders(<Countdown days={2} hours={0} minutes={20} testID="tempo" />);

    expect(screen.getByText('02')).toBeOnTheScreen();
    expect(screen.getByText('00')).toBeOnTheScreen();
    expect(screen.getByText('20')).toBeOnTheScreen();
    expect(screen.getByText('dias')).toBeOnTheScreen();
    expect(screen.getByLabelText('Faltam 2 dias, 0 horas e 20 minutos')).toBeOnTheScreen();
  });

  it('não mostra número negativo quando o prazo já passou', async () => {
    await renderWithProviders(<Countdown days={-1} hours={0} minutes={0} />);
    expect(screen.queryByText('-1')).not.toBeOnTheScreen();
    expect(screen.getAllByText('00')).toHaveLength(3);
  });
});
