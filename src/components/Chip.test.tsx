import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { Chip } from './Chip';

describe('Chip', () => {
  it('chama onPress no toque e anuncia se está escolhido', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <Chip label="Forense" selected={false} onPress={onPress} testID="area" />,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Forense' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('area')).not.toBeSelected();
  });

  it('na escolha múltipla, vira caixa de marcar e mostra o selo no nome lido', async () => {
    await renderWithProviders(
      <Chip
        label="Fisioterapia"
        selected
        showCheck
        badge="Principal"
        onPress={jest.fn()}
        testID="area"
      />,
    );

    const chip = screen.getByRole('checkbox', { name: 'Fisioterapia, Principal' });
    expect(chip).toBeChecked();
    expect(screen.getByText('Principal')).toBeOnTheScreen();
  });
});
