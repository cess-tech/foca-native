// O contrato entre a camada de controles (PlayerFoca) e o miolo que toca o vídeo. Trocar o
// YouTube por outro hospedeiro é escrever outro miolo, sem mexer nos controles nem na tela.

export type EstadoPlayer = 'inicial' | 'carregando' | 'tocando' | 'pausado' | 'terminado';

export type MioloRef = {
  tempoAtual: () => Promise<number>;
  duracao: () => Promise<number>;
  irPara: (segundos: number) => void;
};

export type MioloProps = {
  videoId: string;
  tocando: boolean;
  // 0 a 100.
  volume: number;
  mudo: boolean;
  largura: number;
  altura: number;
  aoEstado: (estado: EstadoPlayer) => void;
  aoPronto?: () => void;
  aoErro?: (mensagem: string) => void;
};
