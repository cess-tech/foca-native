import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { SectionHeader } from './SectionHeader';

describe('SectionHeader', () => {
  it('mostra o título como cabeçalho e o link "ver todos"', async () => {
    const onAction = jest.fn();
    await renderWithProviders(
      <SectionHeader
        title="Top 10 cursos"
        subtitle="Os mais assistidos"
        actionLabel="ver todos →"
        onAction={onAction}
        testID="top10"
      />,
    );

    expect(screen.getByRole('header', { name: 'Top 10 cursos' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('link', { name: 'ver todos →' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('sem ação, mostra o texto à direita', async () => {
    await renderWithProviders(
      <SectionHeader title="Minhas compras" trailing="4 itens" testID="compras" />,
    );
    expect(screen.getByText('4 itens')).toBeOnTheScreen();
    expect(screen.queryByRole('link')).not.toBeOnTheScreen();
  });
});
