import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { Dialog } from './Sheet';
import { Text } from './Text';

describe('Dialog', () => {
  it('fecha pelo X e pelo toque no véu', async () => {
    const onClose = jest.fn();
    const onDismiss = jest.fn();
    await renderWithProviders(
      <Dialog onClose={onClose} onDismiss={onDismiss} testID="modal">
        <Text>Mandou bem!</Text>
      </Dialog>,
    );

    await fireEvent.press(screen.getByTestId('modal-close'));
    // O véu fica fora do modal para o leitor de tela (accessibilityViewIsModal), que fecha pelo X.
    await fireEvent.press(screen.getByTestId('modal-scrim', { includeHiddenElements: true }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole('button', { name: 'Fechar' })).toHaveLength(1);
  });

  it('sem onClose, não mostra o X', async () => {
    await renderWithProviders(
      <Dialog testID="modal">
        <Text>Conteúdo</Text>
      </Dialog>,
    );
    expect(screen.queryByTestId('modal-close')).not.toBeOnTheScreen();
  });
});
