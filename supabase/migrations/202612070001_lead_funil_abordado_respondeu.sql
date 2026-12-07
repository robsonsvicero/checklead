-- Adiciona as etapas intermedi?rias do funil.
ALTER TABLE public.leads
  DROP CONSTRAINT IF EXISTS leads_status_check;

ALTER TABLE public.leads
  ADD CONSTRAINT leads_status_check
  CHECK (status IN (
    'novo', 'abordado', 'respondeu', 'orcamento_enviado',
    'fechado', 'perdido', 'standby'
  ));
