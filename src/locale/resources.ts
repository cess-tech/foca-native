import aulas from './locales/pt-BR/aulas.json';
import auth from './locales/pt-BR/auth.json';
import catalogo from './locales/pt-BR/catalogo.json';
import certificados from './locales/pt-BR/certificados.json';
import common from './locales/pt-BR/common.json';
import dev from './locales/pt-BR/dev.json';
import diagnostico from './locales/pt-BR/diagnostico.json';
import errors from './locales/pt-BR/errors.json';
import perfil from './locales/pt-BR/perfil.json';

// Os textos do app, um arquivo por assunto (namespace). Namespace novo é importado e registrado
// aqui. Idioma novo (ex.: es-MX) é uma pasta nova em locales/ com os mesmos arquivos, registrada
// aqui também; a lista de idiomas suportados sai daqui.
export const resources = {
  'pt-BR': { aulas, auth, catalogo, certificados, common, dev, diagnostico, errors, perfil },
} as const;

export type Language = keyof typeof resources;

export const DEFAULT_LANGUAGE: Language = 'pt-BR';
export const SUPPORTED_LANGUAGES = Object.keys(resources) as Language[];

export const defaultNS = 'common';
export const NAMESPACES = Object.keys(
  resources[DEFAULT_LANGUAGE],
) as (keyof (typeof resources)[Language])[];
