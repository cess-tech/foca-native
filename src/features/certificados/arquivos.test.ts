import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { mockStorage } from '../../../jest/mocks/supabase';
import { supabase } from '@/lib/supabase';

import { baixarPdf, compartilharImagem } from './arquivos';

// O download de verdade é do aparelho: aqui o File só devolve um arquivo no cache.
jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    constructor(...partes: unknown[]) {
      this.uri = `file:///cache/${String(partes[partes.length - 1])}`;
    }
    static downloadFileAsync = jest.fn((_url: string, destino: { uri: string }) =>
      Promise.resolve(destino),
    );
  }
  return { File, Paths: { cache: 'cache' } };
});

const baixar = jest.mocked(File.downloadFileAsync);

describe('arquivos do certificado', () => {
  it('baixar o PDF: endereço assinado, cache e a folha do sistema com o tipo PDF', async () => {
    mockStorage('certificados', {
      createSignedUrl: { data: { signedUrl: 'https://assinado' }, error: null },
    });

    await baixarPdf('usuario-1/FOCA-1.pdf', 'FOCA-1');

    expect(baixar).toHaveBeenCalledWith(
      'https://assinado',
      expect.objectContaining({ uri: 'file:///cache/certificado-FOCA-1.pdf' }),
      { idempotent: true },
    );
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///cache/certificado-FOCA-1.pdf', {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
    });
  });

  it('compartilhar a imagem: a Edge com o token da pessoa e a folha com o tipo PNG', async () => {
    jest.mocked(supabase.auth.getSession).mockResolvedValue({
      data: { session: { access_token: 'token-da-pessoa' } },
      error: null,
    } as never);

    await compartilharImagem('c1');

    expect(baixar).toHaveBeenCalledWith(
      'https://teste.supabase.co/functions/v1/certificado-imagem?certificado=c1',
      expect.objectContaining({ uri: 'file:///cache/certificado-c1.png' }),
      {
        idempotent: true,
        headers: { Authorization: 'Bearer token-da-pessoa', apikey: 'sb_publishable_teste' },
      },
    );
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///cache/certificado-c1.png', {
      mimeType: 'image/png',
      UTI: 'public.png',
    });
  });

  it('sem sessão, não compartilha', async () => {
    await expect(compartilharImagem('c1')).rejects.toMatchObject({ code: 'unauthorized' });
    expect(baixar).not.toHaveBeenCalled();
  });
});
