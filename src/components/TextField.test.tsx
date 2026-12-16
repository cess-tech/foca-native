import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { TextField } from './TextField';

describe('TextField', () => {
  it('usa o rótulo como nome do campo e repassa o que a pessoa digita', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(
      <TextField label="Nome completo" onChangeText={onChangeText} testID="nome" />,
    );

    await fireEvent.changeText(screen.getByLabelText('Nome completo'), 'Sabrina Nunes');

    expect(onChangeText).toHaveBeenCalledWith('Sabrina Nunes');
  });

  it('sem rótulo, o placeholder vira o nome do campo', async () => {
    await renderWithProviders(<TextField placeholder="Seu e-mail" testID="email" />);
    expect(screen.getByLabelText('Seu e-mail')).toBeOnTheScreen();
  });

  it('mostra o erro no lugar da ajuda', async () => {
    await renderWithProviders(
      <TextField label="WhatsApp" hint="Só para avisos" error="Número incompleto" testID="zap" />,
    );

    expect(screen.getByTestId('zap-error')).toHaveTextContent('Número incompleto');
    expect(screen.queryByText('Só para avisos')).not.toBeOnTheScreen();
  });
});
