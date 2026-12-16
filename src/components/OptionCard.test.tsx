import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { OptionCard } from './OptionCard';

describe('OptionCard', () => {
  it('é um rádio com o título e a descrição no nome, e avisa o toque', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <OptionCard
        title="Sou estudante"
        description="Faço faculdade"
        icon="school-outline"
        selected
        onPress={onPress}
        testID="estudante"
      />,
    );

    const cartao = screen.getByRole('radio', { name: 'Sou estudante, Faço faculdade' });
    expect(cartao).toBeChecked();
    await fireEvent.press(cartao);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('no modo checkbox, anuncia a caixa de marcar', async () => {
    await renderWithProviders(
      <OptionCard
        title="Psicofármacos"
        selected={false}
        mode="checkbox"
        onPress={jest.fn()}
        testID="c"
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Psicofármacos' })).not.toBeChecked();
  });
});
