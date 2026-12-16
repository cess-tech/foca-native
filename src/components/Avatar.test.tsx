import { renderWithProviders, screen } from '../../jest/test-utils';
import { Avatar, initialsOf } from './Avatar';

describe('initialsOf', () => {
  it.each([
    ['Sabrina Nunes', 'SN'],
    ['  maria  da  silva ', 'MS'],
    ['Ana', 'A'],
    ['', ''],
    ['érica ávila', 'ÉÁ'],
  ])('"%s" → "%s"', (nome, iniciais) => {
    expect(initialsOf(nome)).toBe(iniciais);
  });
});

describe('Avatar', () => {
  it('sem foto, mostra as iniciais com o nome para o leitor de tela', async () => {
    await renderWithProviders(<Avatar name="Sabrina Nunes" testID="avatar" />);
    expect(screen.getByText('SN')).toBeOnTheScreen();
    expect(screen.getByLabelText('Sabrina Nunes')).toBeOnTheScreen();
  });
});
