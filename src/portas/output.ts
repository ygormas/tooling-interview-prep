// Entrega de texto para a pessoa, fora da página.
export interface OutputPort {
  copy(text: string): Promise<boolean>;
  download(filename: string, content: string): void;
}
