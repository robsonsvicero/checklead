import { z } from 'zod';

export const LeadOrigemEnum = z.enum(['Instagram', 'indicação', 'site', 'scraper', 'outro']);
export const LeadStatusEnum = z.enum(['novo', 'abordado', 'respondeu', 'orcamento_enviado', 'fechado', 'perdido', 'standby']);
export const InteracaoTipoEnum = z.enum(['contato', 'orcamento', 'follow_up', 'nota']);
const InstagramSchema = z.string()
  .trim()
  .regex(/^@?[A-Za-z0-9._]{1,30}$/, 'Informe um @ do Instagram válido')
  .nullable()
  .optional();
const GoogleMeuNegocioSchema = z.string()
  .trim()
  .url('Informe um link válido do Google Meu Negócio')
  .refine(value => /^https?:\/\//i.test(value), 'O link deve começar com http:// ou https://')
  .nullable()
  .optional();
const SiteSchema = z.string()
  .trim()
  .nullable()
  .optional()
  .transform(value => {
    if (!value || value.trim() === '') return null;
    const v = value.trim();
    if (!/^https?:\/\//i.test(v)) {
      return `https://${v}`;
    }
    return v;
  })
  .refine(value => {
    if (!value) return true;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }, 'Informe um link de site válido');

export const CriarLeadSchema = z.object({
  nome: z.string().trim().min(2, 'O nome deve ter pelo menos 2 caracteres'),
  whatsapp: z.string().trim().nullable().optional(),
  email: z.string().trim().nullable().optional(),
  instagram: InstagramSchema,
  google_meu_negocio: GoogleMeuNegocioSchema,
  site: SiteSchema,
  contato: z.string().trim().optional(),
  responsavel: z.string().trim().nullable().optional(),
  servico: z.string().trim().min(2, 'Informe o serviço desejado'),
  origem: LeadOrigemEnum.default('outro'),
  valor_estimado: z.number().int().nonnegative('O valor estimado deve ser positivo ou zero'), // em centavos
  proxima_acao_em: z.string().datetime().nullable().optional()
}).refine(data => (data.whatsapp && data.whatsapp.trim().length > 0) || (data.email && data.email.trim().length > 0) || (data.contato && data.contato.trim().length > 0), {
  message: 'Informe pelo menos um contato (WhatsApp ou E-mail)',
  path: ['whatsapp']
});

export type CriarLeadDTO = z.infer<typeof CriarLeadSchema>;

export const AtualizarLeadSchema = z.object({
  nome: z.string().trim().min(2).optional(),
  whatsapp: z.string().trim().nullable().optional(),
  email: z.string().trim().nullable().optional(),
  instagram: InstagramSchema,
  google_meu_negocio: GoogleMeuNegocioSchema,
  site: SiteSchema,
  contato: z.string().trim().optional(),
  responsavel: z.string().trim().nullable().optional(),
  servico: z.string().trim().min(2).optional(),
  origem: LeadOrigemEnum.optional(),
  valor_estimado: z.number().int().nonnegative().optional(),
  status: LeadStatusEnum.optional(),
  motivo_perda: z.string().trim().nullable().optional(),
  proxima_acao_em: z.string().datetime().nullable().optional()
});

export type AtualizarLeadDTO = z.infer<typeof AtualizarLeadSchema>;

export const AcaoLeadSchema = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('contato'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('orcamento'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('follow_up'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('fechou'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('perdeu'),
    motivo_perda: z.string().trim().min(2, 'Informe o motivo da perda'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('nota'),
    texto: z.string().trim().min(1, 'O texto da nota não pode ser vazio')
  }),
  z.object({
    tipo: z.literal('standby'),
    texto: z.string().trim().optional()
  }),
  z.object({
    tipo: z.literal('reativar'),
    texto: z.string().trim().optional()
  })
]);

export type AcaoLeadDTO = z.infer<typeof AcaoLeadSchema>;

export const LeadAbordagemStatusEnum = z.enum(['rascunho', 'enviada', 'concluida']);
export const LeadAbordagemCanalEnum = z.enum(['whatsapp', 'email', 'telefone', 'instagram', 'outro']);

export const CriarLeadAbordagemSchema = z.object({
  titulo: z.string().trim().min(2, 'Informe um título para a abordagem').max(100),
  canal: LeadAbordagemCanalEnum.nullable().default(null),
  mensagem: z.string().max(5000).default(''),
  resultado: z.string().max(2000).default(''),
  status: LeadAbordagemStatusEnum.default('rascunho')
});

export const AtualizarLeadAbordagemSchema = CriarLeadAbordagemSchema.partial()
  .refine(data => Object.keys(data).length > 0, 'Informe ao menos um campo para atualizar');

export type CriarLeadAbordagemDTO = z.infer<typeof CriarLeadAbordagemSchema>;
export type AtualizarLeadAbordagemDTO = z.infer<typeof AtualizarLeadAbordagemSchema>;

export const ConfiguracaoSchema = z.object({
  limite_sem_resposta_horas: z.number().int().min(1, 'Deve ser no mínimo 1 hora').max(720),
  limite_follow_up_dias: z.number().int().min(1, 'Deve ser no mínimo 1 dia').max(90),
  limite_lead_parado_dias: z.number().int().min(1, 'Deve ser no mínimo 1 dia').max(180)
});

export type ConfiguracaoDTO = z.infer<typeof ConfiguracaoSchema>;

export const SetupSenhaSchema = z.object({
  senha: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres')
});

export const LoginSchema = z.object({
  senha: z.string().min(1, 'Informe a senha')
});

export const EmailLoginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido'),
  senha: z.string().min(1, 'Informe a senha')
});

export const InviteEmailSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido').transform(email => email.toLowerCase())
});

export const AuthUserIdSchema = z.string().uuid('Identificador de usuário inválido');

export const CompleteInvitationSchema = z.object({
  accessToken: z.string().min(20),
  refreshToken: z.string().min(1),
  novaSenha: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres')
});

export const AlterarSenhaSchema = z.object({
  novaSenha: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres')
});

export const TrocarSenhaSchema = z.object({
  senhaAtual: z.string().min(1, 'Informe a senha atual'),
  novaSenha: z.string().min(6, 'A nova senha deve ter pelo menos 6 caracteres')
});
