import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { ListItem } from './ListItem';

describe('ListItem', () => {
  it('chama onPress no toque', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <ListItem label="Sair da conta" tone="danger" onPress={onPress} testID="sair" />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sair da conta' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
