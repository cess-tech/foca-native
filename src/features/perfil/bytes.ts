import { File } from 'expo-file-system';

// Os bytes da foto já editada e salva no aparelho, para o envio ao Storage (avatar.ts). No
// navegador vale o bytes.web.ts (o Metro escolhe pelo final do nome).
export function lerBytes(uri: string): Promise<ArrayBuffer> {
  return new File(uri).arrayBuffer();
}
