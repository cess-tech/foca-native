import { renderWithProviders, screen } from '../../jest/test-utils';
import { MASCOT_POSES, Mascot } from './Mascot';

describe('Mascot', () => {
  // Se um arquivo de assets/images/mascote/ for renomeado ou apagado, o require quebra aqui.
  it.each(MASCOT_POSES)('desenha a pose %s no tamanho pedido', async (pose) => {
    await renderWithProviders(<Mascot pose={pose} size={96} testID="mascote" />);
    expect(screen.getByTestId('mascote', { includeHiddenElements: true })).toHaveStyle({
      width: 96,
      height: 96,
    });
  });
});
