import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { Button } from './Button';

describe('Button', () => {
  it('chama onPress no toque', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Entrar" onPress={onPress} testID="entrar" />);

    await fireEvent.press(screen.getByRole('button', { name: 'Entrar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('desabilitado, não chama onPress e avisa o leitor de tela', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Entrar" onPress={onPress} disabled testID="entrar" />);

    await fireEvent.press(screen.getByTestId('entrar'));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId('entrar')).toBeDisabled();
  });

  it('carregando, mostra o indicador no lugar do texto e não aceita toque', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<Button label="Entrar" onPress={onPress} loading testID="entrar" />);

    await fireEvent.press(screen.getByTestId('entrar'));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId('entrar-loading')).toBeOnTheScreen();
    expect(screen.queryByText('Entrar')).not.toBeOnTheScreen();
    expect(screen.getByTestId('entrar')).toBeBusy();
  });

  it('usa o rótulo de acessibilidade, quando informado, no lugar do texto', async () => {
    await renderWithProviders(
      <Button label="OK" accessibilityLabel="Confirmar" onPress={jest.fn()} testID="ok" />,
    );
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeOnTheScreen();
  });

  it.each(['primary', 'secondary', 'cta', 'contrast', 'soft', 'ghost', 'link'] as const)(
    'variante %s: mostra o texto e o ícone e aceita toque',
    async (variant) => {
      const onPress = jest.fn();
      await renderWithProviders(
        <Button
          label="Continuar com Google"
          icon="logo-google"
          trailingIcon="chevron-forward"
          variant={variant}
          onPress={onPress}
          testID="google"
        />,
      );

      await fireEvent.press(screen.getByRole('button', { name: 'Continuar com Google' }));
      expect(onPress).toHaveBeenCalledTimes(1);
    },
  );

  it('pequeno, continua com a área de toque mínima pelo hitSlop', async () => {
    await renderWithProviders(
      <Button label="Baixar" size="sm" onPress={jest.fn()} testID="baixar" />,
    );
    expect(screen.getByTestId('baixar').props.hitSlop).toBeGreaterThan(0);
  });
});
