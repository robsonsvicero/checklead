import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Lead, LeadStatus } from '@radar/shared';
import { apiFetch } from '../api/client.js';
import { formatarMoeda, formatarData, formatarStatusLead } from '../utils/formatters.js';
import { LoadingState, ErrorState } from '../components/FeedbackStates.js';

const etapas: { status: LeadStatus; titulo: string; detalhe: string; cor: string }[] = [
  { status: 'novo', titulo: 'Novos', detalhe: 'Primeiro contato', cor: 'blue' },
  { status: 'abordado', titulo: 'Abordados', detalhe: 'Contato realizado', cor: 'cyan' },
  { status: 'respondeu', titulo: 'Respondeu', detalhe: 'Em conversa', cor: 'teal' },
  { status: 'orcamento_enviado', titulo: 'Orçamento enviado', detalhe: 'Aguardando retorno', cor: 'purple' },
  { status: 'fechado', titulo: 'Fechados', detalhe: 'Oportunidades ganhas', cor: 'green' },
  { status: 'standby', titulo: 'Standby', detalhe: 'Em pausa', cor: 'amber' },
  { status: 'perdido', titulo: 'Perdidos', detalhe: 'Oportunidades encerradas', cor: 'red' },
];

export const FunilPage: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [erroMovimento, setErroMovimento] = useState<string | null>(null);
  const [leadArrastado, setLeadArrastado] = useState<number | null>(null);
  const [movimentos, setMovimentos] = useState<number[]>([]);

  const carregarLeads = async () => {
    setCarregando(true);
    setErro(null);
    try {
      setLeads(await apiFetch<Lead[]>('/leads?ordenarPor=data&ordem=desc'));
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível carregar os leads.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => { void carregarLeads(); }, []);

  const moverLead = async (leadId: number, novoStatus: LeadStatus) => {
    const leadAtual = leads.find(item => item.id === leadId);
    if (!leadAtual || leadAtual.status === novoStatus || movimentos.includes(leadId)) return;
    setErroMovimento(null);
    setMovimentos(atuais => [...atuais, leadId]);
    setLeads(atuais => atuais.map(item => item.id === leadId ? { ...item, status: novoStatus } : item));
    try {
      await apiFetch<Lead>(`/leads/${leadId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: novoStatus })
      });
    } catch (err) {
      setLeads(atuais => atuais.map(item => item.id === leadId ? leadAtual : item));
      setErroMovimento(err instanceof Error ? `N?o foi poss?vel mover o lead. ${err.message}` : 'N?o foi poss?vel mover o lead. Tente novamente.');
    } finally {
      setMovimentos(atuais => atuais.filter(id => id !== leadId));
    }
  };

  const soltarLead = (event: React.DragEvent<HTMLElement>, status: LeadStatus) => {
    event.preventDefault();
    const leadId = Number(event.dataTransfer.getData('text/plain')) || leadArrastado;
    setLeadArrastado(null);
    if (leadId) void moverLead(leadId, status);
  };

  const valorAberto = useMemo(() => leads
    .filter(lead => lead.status === 'novo' || lead.status === 'abordado' || lead.status === 'respondeu' || lead.status === 'orcamento_enviado' || lead.status === 'standby')
    .reduce((total, lead) => total + (lead.valor_estimado || 0), 0), [leads]);
  const totalEmAndamento = leads.filter(lead => ['novo', 'abordado', 'respondeu', 'orcamento_enviado', 'standby'].includes(lead.status)).length;

  return <section className="funnel-page">
    <header className="funnel-heading">
      <div>
        <span className="funnel-eyebrow">VISÃO COMERCIAL</span>
        <h1 className="funnel-title">Funil de vendas</h1>
        <p className="funnel-subtitle">Acompanhe suas oportunidades em cada etapa da jornada.</p>
      </div>
      <Link to="/leads" className="btn-acao funnel-all-leads">Ver todos os leads <span aria-hidden="true">→</span></Link>
    </header>

    {erroMovimento && <div className="funnel-move-error" role="alert">{erroMovimento}</div>}
    {!carregando && !erro && <div className="funnel-summary">
      <div className="funnel-summary-card"><span>OPORTUNIDADES ATIVAS</span><strong>{totalEmAndamento}</strong><small>leads em andamento</small></div>
      <div className="funnel-summary-card"><span>VALOR EM ABERTO</span><strong>{formatarMoeda(valorAberto)}</strong><small>estimativa das etapas ativas</small></div>
      <div className="funnel-summary-card"><span>TOTAL NO FUNIL</span><strong>{leads.length}</strong><small>em todas as etapas</small></div>
    </div>}

    {carregando ? <LoadingState mensagem="Carregando funil de vendas..." /> : erro ? <ErrorState mensagem={erro} onTentarNovamente={() => void carregarLeads()} /> : <div className="funnel-board" aria-label="Etapas do funil de vendas">
      {etapas.map(etapa => {
        const leadsEtapa = leads.filter(lead => lead.status === etapa.status);
        const valorEtapa = leadsEtapa.reduce((total, lead) => total + (lead.valor_estimado || 0), 0);
        return <section className={`funnel-column ${etapa.cor}`} key={etapa.status} aria-labelledby={`funnel-${etapa.status}`} onDragOver={event => event.preventDefault()} onDrop={event => soltarLead(event, etapa.status)}>
          <header className="funnel-column-header">
            <div className="funnel-column-title-row"><span className="funnel-stage-dot" /><h2 id={`funnel-${etapa.status}`}>{etapa.titulo}</h2><span className="funnel-count">{leadsEtapa.length}</span></div>
            <p>{etapa.detalhe}</p>
            <strong>{formatarMoeda(valorEtapa)}</strong>
          </header>
          <div className="funnel-cards">
            {leadsEtapa.length === 0 ? <div className="funnel-empty">Nenhum lead nesta etapa</div> : leadsEtapa.map(lead => <Link to={`/leads/${lead.id}`} className={`funnel-lead-card${leadArrastado === lead.id ? ' is-dragging' : ''}`} key={lead.id} draggable={!movimentos.includes(lead.id)} onDragStart={event => { setLeadArrastado(lead.id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', String(lead.id)); }} onDragEnd={() => setLeadArrastado(null)}>
              <div className="funnel-card-top"><span className={`badge-status ${lead.status}`}>{formatarStatusLead(lead.status)}</span><span className="funnel-card-date">{formatarData(lead.criado_em)}</span></div>
              <h3>{lead.nome}</h3>
              <p className="funnel-card-service">{lead.servico || 'Serviço não informado'}</p>
              <div className="funnel-card-bottom"><strong>{formatarMoeda(lead.valor_estimado)}</strong><span>{lead.responsavel || lead.origem}</span></div>
            </Link>)}
          </div>
        </section>;
      })}
    </div>}
  </section>;
};
