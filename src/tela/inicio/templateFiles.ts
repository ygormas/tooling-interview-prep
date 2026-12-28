import { TEMPLATE_COLETA_MD, TEMPLATE_ROTEIRO_MD } from '../../conteudo/templates';

export const TEMPLATES = {
  coleta: { file: 'modelo-coleta-mentorado.md', content: TEMPLATE_COLETA_MD },
  roteiro: { file: 'modelo-roteiro-entrevista.md', content: TEMPLATE_ROTEIRO_MD }
};

export type TemplateKind = keyof typeof TEMPLATES;
