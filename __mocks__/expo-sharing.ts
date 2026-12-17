// Por que existe: a folha de compartilhar é do sistema, e o Jest não tem sistema. Esta imitação
// diz que compartilhar está disponível e guarda o pedido, para o teste conferir o arquivo e o
// tipo (shareAsync).
export const isAvailableAsync = jest.fn(() => Promise.resolve(true));
export const shareAsync = jest.fn(() => Promise.resolve());
