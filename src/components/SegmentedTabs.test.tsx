import { fireEvent, renderWithProviders, screen } from '../../jest/test-utils';
import { SegmentedTabs } from './SegmentedTabs';

const OPCOES = [
  { key: 'aulas', label: 'Aulas' },
  { key: 'materiais', label: 'Materiais' },
] as const;

describe('SegmentedTabs', () => {
  it('marca a aba ativa e avisa a troca', async () => {
    const onChange = jest.fn();
    await renderWithProviders(
      <SegmentedTabs options={OPCOES} value="aulas" onChange={onChange} testID="abas" />,
    );

    expect(screen.getByRole('tab', { name: 'Aulas' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Materiais' })).not.toBeSelected();

    await fireEvent.press(screen.getByRole('tab', { name: 'Materiais' }));
    expect(onChange).toHaveBeenCalledWith('materiais');
  });
});
