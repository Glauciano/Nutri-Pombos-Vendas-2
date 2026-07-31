"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { T } from "../theme";

type Msg = { from: "user" | "ia"; text: string };

const SUGESTOES = [
  "Como está o vento essa semana?",
  "O que alimentar hoje?",
  "Analise meu plantel",
  "Qual protocolo seguir esta semana?",
  "Algum alerta no meu pombal?",
  "Qual pombo tem melhor desempenho?",
  "Como preparar uma prova de fundo?",
  "Mistura para velocidade",
  "Como evitar doenças no pombal?",
  "Suplementação para provas",
  "Como funciona a viuvez?",
  "Vermifugação dos pombos",
  "Treinamento de pombos-correio",
  "Sinais de doença no pombo",
  "Como calcular a velocidade?",
  "Melhor mistura para muda",
];

function resposta(pergunta: string) {
  const q = pergunta.toLowerCase();

  // SAUDAÇÕES
  if (q.includes("oi") || q.includes("olá") || q.includes("ola") || q.includes("bom dia") || q.includes("boa tarde") || q.includes("boa noite"))
    return "Olá! 🐦 Sou o **Assistente IA** do Nutri Pombos. Posso ajudar com clima, provas, plantel, protocolos, saúde e desempenho.\n\nEscolha uma sugestão ou faça sua pergunta!";

  // VENTO E CLIMA
  if (q.includes("vento") || q.includes("direção") || q.includes("direcao do vento"))
    return "💨 **Vento — como consultar:**\n\nAcesse o módulo **'Previsão do Tempo'** no Centro de Provas para ver:\n\n• Velocidade do vento em km/h\n• Direção do vento (N, NE, L, SE, etc.)\n• Análise se o vento é favorável ou contra para o pombal\n• Previsão de vento para os próximos 7 dias\n\n💡 Selecione a cidade da prova e a direção do pombal para ver a análise completa.";
  if (q.includes("clima") || q.includes("tempo") || q.includes("chuva") || q.includes("quente") || q.includes("frio") || q.includes("semana") || q.includes("previsão") || q.includes("previsao"))
    return "🌤️ **Clima para a próxima prova:**\n\nAcesse o módulo **'Previsão do Tempo'** no Centro de Provas para ver:\n\n• Temperatura atual e prevista\n• Probabilidade de chuva\n• Velocidade e direção do vento\n• Score climático (0% a 100%)\n• Recomendação de alimentação baseada no clima\n\n💡 Selecione a cidade da soltura para ver dados reais via Open-Meteo.";

  // ALIMENTAÇÃO
  if (q.includes("alimentar") || q.includes("alimentação") || q.includes("alimentacao") || q.includes("ração") || q.includes("racao") || q.includes("comer") || q.includes("o que dar") || q.includes("o que alimentar"))
    return "🌾 **Alimentação recomendada:**\n\n• Verifique o módulo **'Protocolos'** para a mistura específica por categoria\n• Use o 'Mix Final' conforme protocolo e consumo configurado\n• Ajuste quantidade conforme clima e condição corporal\n• Acesse **'Receitas'** para misturas prontas e **'Suplementação'** para detalhes de produtos\n\n💡 Mistura base para manutenção: 40% milho, 20% trigo, 15% sorgo, 15% ervilha, 10% girassol.";

  // PLANTEL
  if (q.includes("plantel") || q.includes("analise") || q.includes("pombos") || q.includes("quantos") || q.includes("meus pombos"))
    return "📊 **Análise do plantel:**\n\n• Registre todos os pombos no módulo **'Pombos e Pedigree'**\n• Mantenha status atualizado (ativo, inativo, vendido)\n• Use **'Performance'** para comparar velocidade e consistência\n• Acesse **'Controle Sanitário'** para vacinas e checkups\n• Verifique a árvore genealógica e coeficiente de endogamia\n\n💡 Pombos com velocidade média acima de 1200 m/min são competitivos.";

  // PROTOCOLO
  if (q.includes("protocolo") || q.includes("semana") || q.includes("preparação") || q.includes("preparacao") || q.includes("antes da prova"))
    return "📋 **Protocolo semanal de referência:**\n\n• 7 dias antes: iniciar protocolo e ajustar alimentação\n• 5 dias: mistura específica por categoria\n• 3 dias: carga energética e Mix Final\n• 2 dias: verificar condição física\n• 1 dia: alimentação leve e motivação\n• 0 dia: acompanhar o retorno\n\n💡 Acesse **'Protocolos'** e **'Dia da Prova'** para detalhes completos.";

  // ALERTAS
  if (q.includes("alerta") || q.includes("pombal") || q.includes("aviso") || q.includes("lembrete"))
    return "🔔 **Alertas do plantel:**\n\n• Verifique **'Central de Alertas'** para avisos dinâmicos\n• Confira vacinas e vermifugos pendentes\n• Observe pombos com performance abaixo da média\n• Monitore condição corporal e peso\n\n💡 Mantenha registros atualizados no **'Controle Sanitário'**.\n💡 Os horários da rotina diária são editáveis — clique em ⏰ para ajustar.";

  // DESEMPENHO
  if (q.includes("desempenho") || q.includes("performance") || q.includes("melhor") || q.includes("rápido") || q.includes("rapido") || q.includes("velocidade média"))
    return "📊 **Melhor desempenho:**\n\n• Use **'Performance'** e **'Histórico'** para comparar pombos\n• Compare velocidade média por distância\n• Observe consistência em pelo menos 4 semanas\n• Pombos com média ≥ 1300 m/min são excelentes\n• Pombos com média ≥ 1200 m/min são competitivos\n\n💡 Registre resultados no **'Dia da Prova'** para dados reais.";

  // PROVA DE FUNDO
  if (q.includes("fundo") || q.includes("prova de fundo") || q.includes("longa distância") || q.includes("longa distancia") || q.includes("800km") || q.includes("1000km"))
    return "🦅 **Preparação para prova de fundo (800–1200km):**\n\n• Alimentação energética: mais gordura (girassol, amendoim)\n• Mix Final: 10g/pombo conforme protocolo\n• Transição gradual de mistura 5 dias antes\n• Hidratação reforçada 48h antes\n• Não enceste aves com sinais clínicos\n• Suplementação: Bioxan Composto + Eletrólitos\n\n💡 Acesse **'Fundo Extremo'** no Centro de Provas.";

  // VELOCIDADE
  if (q.includes("velocidade") || q.includes("sprint") || q.includes("mistura") || q.includes("curta distância") || q.includes("curta distancia") || q.includes("300km"))
    return "🚀 **Mistura para velocidade (10kg):**\n\n• 4kg milho pequeno\n• 2,5kg trigo\n• 2kg sorgo\n• 1kg ervilha\n• 0,5kg girassol\n\n⚗️ Mix Final: 5g/pombo na quinta-feira.\n\n💡 Acesse **'Velocidade Extrema'** e **'Protocolos'** para detalhes.";

  // MEIO FUNDO
  if (q.includes("meio fundo") || q.includes("500km") || q.includes("400km") || q.includes("600km"))
    return "🎯 **Preparação para meio fundo (300–600km):**\n\n• Mistura equilibrada: 35% milho, 20% trigo, 15% ervilha, 15% sorgo, 10% girassol, 5% linhaça\n• Mix Final: 7g/pombo 3 dias antes\n• Suplementação: Aminomix + Eletrólitos\n• Treinamento: solturas de 50-100km na semana\n\n💡 Acesse **'Meio Fundo'** no Centro de Provas.";

  // DOENÇAS
  if (q.includes("doença") || q.includes("doenca") || q.includes("doente") || q.includes("sinais") || q.includes("sintoma") || q.includes("evitar doença") || q.includes("prevenção") || q.includes("prevencao"))
    return "🏥 **Prevenção de doenças no pombal:**\n\n• **Higiene**: limpe o pombal diariamente, troque água 2x ao dia\n• **Vermifugação**: a cada 3 meses (consulte o Guia Terapêutico)\n• **Vacinação**: Paramixovirose é obrigatória — dose anual\n• **Quarentena**: isole aves novas por 21 dias\n• **Ventilação**: evite umidade e correntes de ar\n• **Nutrição**: suplementação adequada previne doenças carenciais\n\n💡 Acesse **'Guia Terapêutico'** para 22 doenças catalogadas com tratamento.\n💡 Acesse **'Controle Sanitário'** para registrar vacinas e tratamentos.";

  // SINAIS DE DOENÇA
  if (q.includes("sinal") || q.includes("sintoma") || q.includes("espirro") || q.includes("pena arrepiada") || q.includes("pena") || q.includes("diarreia") || q.includes("diarréia") || q.includes("inapetência") || q.includes("não come") || q.includes("não come") || q.includes("letárgico") || q.includes("letargico"))
    return "⚠️ **Sinais de alerta no pombo:**\n\n• 🪶 Penas arrepiadas ou sem brilho\n• 😴 Letargia, isolamento do grupo\n• 💧 Diarreia ou fezes verdes/liquidas\n• 🤧 Espirros, corrimento nasal ou ocular\n• 🍽️ Inapetência (não come)\n• 💧 Bebe água em excesso\n• ⚖️ Perda de peso visível\n• 🦶 Dificuldade de voar ou caminhar\n\n🚨 **Ação imediata**: Isole o pombo doente e consulte o **Guia Terapêutico** para identificar a doença e tratamento.";

  // SUPLEMENTAÇÃO
  if (q.includes("suplement") || q.includes("vitamina") || q.includes("bioxan") || q.includes("aminomix") || q.includes("eletrólito") || q.includes("eletrólito") || q.includes("organew") || q.includes("potenfort") || q.includes("emolitan"))
    return "💊 **Suplementação para provas:**\n\n• **Bioxan Composto** (Vallée/MSD): Vitamina A, D3, E, B-complexo — 1mL/L água, 3-5 dias\n• **Aminomix** (Vetnil): Aminoácidos + minerais — 0,5g/kg ração\n• **Eletrólitos**: Reidratação pós-prova — 5g/L água\n• **Organew** (Vetnil): Probiótico — 1-2g/kg ração\n• **Emolitan**: Reconstituinte respiratório — conforme bula\n\n⚠️ **Potenfort** contém Mefentermina — USE COM EXTREMO CUIDADO!\n\n💡 Acesse **'Suplementação'** para bulas completas e protocolo semanal.";

  // VERMIFUGAÇÃO
  if (q.includes("vermifugo") || q.includes("vermifugação") || q.includes("vermifugacao") || q.includes("lombriga") || q.includes("parasita") || q.includes("coccidiose") || q.includes("tricomonia"))
    return "🪱 **Vermifugação dos pombos:**\n\n• **Frequência**: A cada 3 meses (preventivo)\n• **Pré-prova**: Vermifugar 15-20 dias antes da prova\n• **Coccidiose**: Sulfonamidas (sulfadimethoxina) — 5 dias\n• **Tricomoníase**: Ronidazol ou Metronidazol — 5-7 dias\n• **Ascaridíase**: Ivermectina ou Albendazol — dose única\n• **Capilariose**: Fenbendazol — 3 dias\n\n💡 Acesse **'Guia Terapêutico'** → aba Medicamentos para dosagens completas.\n💡 Acesse **'Controle Sanitário'** para registrar vermifugações.";

  // VIUVEZ
  if (q.includes("viuvez") || q.includes("viúvo") || q.includes("viuva") || q.includes("sistema de viuvez"))
    return "💕 **Sistema de viuvez:**\n\nO sistema de viuvez é uma técnica de motivação onde o pombo corre para retornar ao parceiro:\n\n• **Princípio**: Separar casais, mostrar a fêmea antes do encestamento\n• **Motivação**: O macho voa mais rápido para reencontrar a fêmea\n• **Cuidado**: Não exagere — pombos estressados perdem performance\n• **Reprodução**: Pode ser combinado com período reprodutivo\n• **Treinamento**: Solturas curtas com a fêmea visível no pombal\n\n💡 Acesse **'Sistema de Viuvez'** no Centro de Provas para detalhes.";

  // TREINAMENTO
  if (q.includes("treinamento") || q.includes("treino") || q.includes("soltura") || q.includes("orientação") || q.includes("orientacao") || q.includes("como treinar"))
    return "🏃 **Treinamento de pombos-correio:**\n\n• **Início**: 8-12 semanas de idade\n• **Fase 1**: Solturas circulares (1-5km) ao redor do pombal\n• **Fase 2**: Solturas em linha (10-30km) em diferentes direções\n• **Fase 3**: Distâncias progressivas (50-100km)\n• **Frequência**: 3-4 solturas por semana\n• **Registros**: Anote distância, tempo e condições\n\n⚠️ Não treine com mau tempo ou pombos doentes!\n\n💡 Acesse **'Treinamentos'** e **'Orientação'** no Centro de Provas.";

  // CALCULAR VELOCIDADE
  if (q.includes("calcular") || q.includes("velocidade") && q.includes("como") || q.includes("calculadora") || q.includes("m/min") || q.includes("fórmula") || q.includes("formula"))
    return "🧮 **Como calcular a velocidade:**\n\n**Fórmula:** Velocidade (m/min) = Distância (m) ÷ Tempo (min)\n\n**Exemplo:**\n• Distância: 300km = 300.000m\n• Tempo: 4h 10min = 250min\n• Velocidade: 300.000 ÷ 250 = **1.200 m/min**\n\n**Referências:**\n• ≥ 1300 m/min: Excelente\n• 1200-1300 m/min: Bom\n• 1100-1200 m/min: Regular\n• < 1100 m/min: Precisa melhorar\n\n💡 Use a **'Calculadora do Plantel'** no Centro de Provas.";

  // MUDA
  if (q.includes("muda") || q.includes("pena") && q.includes("cair") || q.includes("muda de pena") || q.includes("depurativa"))
    return "🪶 **Período de muda de penas:**\n\n• **Quando**: Outubro a janeiro (aprox.)\n• **Alimentação**: Mistura depurativa — mais fibras, menos gordura\n• **Proteína**: Aumentar para 18-20% (ervilha, favo)\n• **Suplementação**: Aminomix + Bioxan Composto (vitaminas)\n• **Descanso**: Sem provas, sem treinamento intenso\n• **Banho**: 2x por semana com água morna\n\n💡 Acesse **'Protocolos'** para mistura depurativa.";

  // REPRODUÇÃO
  if (q.includes("reprodução") || q.includes("reproducao") || q.includes("acasalamento") || q.includes("ninho") || q.includes("ovo") || q.includes("filhote") || q.includes("criar") || q.includes("chocar"))
    return "🥚 **Reprodução de pombos:**\n\n• **Época**: Primavera/verão (set-mar)\n• **Acasalamento**: Separar casais em ninhos individuais\n• **Postura**: 2 ovos por ninhada, 17-18 dias de incubação\n• **Anilhamento**: Filhotes recebem anilha aos 7-10 dias\n• **Alimentação**: Mistura de reprodução (mais proteína)\n• **Suplementação**: Organew (probiótico) + Bioxan para pais e filhotes\n• **Pedigree**: Registre pai e mãe no sistema de **Pombos e Pedigree**\n\n💡 Use o coeficiente de endogamia para evitar cruzamentos consanguíneos.";

  // ÁGUA
  if (q.includes("água") || q.includes("agua") || q.includes("hidratação") || q.includes("hidratacao") || q.includes("beber"))
    return "💧 **Hidratação dos pombos:**\n\n• **Consumo**: 30-50mL por dia (mais no calor)\n• **Troca**: Mínimo 2x ao dia\n• **Sedeira**: Limpar semanalmente com vinagre\n• **Pré-prova**: Água disponível até o encestamento\n• **Pós-prova**: Eletrólitos na água (5g/L) por 2 dias\n• **Verão**: Adicionar vitamina C na água\n\n⚠️ Água limpa é a BASE da saúde do pombo!";

  // PEDIGREE
  if (q.includes("pedigree") || q.includes("linhagem") || q.includes("sangue") || q.includes("endogamia") || q.includes("consanguin"))
    return "🧬 **Pedigree e linhagem:**\n\n• Acesse **'Pombos e Pedigree'** no Centro de Provas\n• Cadastre pai e mãe para montar a árvore genealógica\n• Visualize até 3 gerações (pais, avós)\n• O sistema calcula automaticamente o **Coeficiente de Endogamia**\n• Coeficiente > 6.25% indica endocruzamento próximo — evitar!\n• Veja filhos e irmãos completos de cada pombo\n\n💡 Para manter linhagem forte, cruzar pombos de diferentes linhagens.";

  // CALCULADORA
  if (q.includes("calculadora") || q.includes("calcular") || q.includes("consumo") || q.includes("gasto"))
    return "🧮 **Calculadora do plantel:**\n\nAcesse **'Calculadora do Plantel'** no Centro de Provas para:\n\n• Calcular consumo diário de ração por pombo\n• Estimar custo mensal de alimentação\n• Ajustar quantidade por fase (treino, prova, descanso)\n• Mix Final conforme número de pombos\n\n💡 Consumo médio: 30-40g de ração/pombo/dia.";

  // AGRADDECIMENTO
  if (q.includes("obrigado") || q.includes("obrigada") || q.includes("valeu") || q.includes("thanks") || q.includes("brigado"))
    return "De nada! 😊🐦 Estou aqui para ajudar seu plantel a voar mais alto! Se tiver mais dúvidas, é só perguntar!";

  // DESPEDIDA
  if (q.includes("tchau") || q.includes("até") || q.includes("ate") || q.includes("bye"))
    return "Até mais! 🐦✨ Bom voo e sucesso nas provas! Se precisar, estou sempre aqui!";

  // RESPOSTA PADRÃO
  return "🤖 Posso ajudar com:\n\n💨 **Vento e clima** — previsão para a prova\n🌾 **Nutrição e misturas** — alimentação ideal\n🏥 **Saúde e doenças** — prevenção e tratamento\n📊 **Performance e histórico** — análise do plantel\n📋 **Protocolos por categoria** — velocidade, fundo, meio fundo\n💊 **Suplementação** — bulas e dosagens\n🧬 **Pedigree e linhagem** — endogamia e sangue\n🪱 **Vermifugação** — produtos e frequência\n💕 **Viuvez** — sistema de motivação\n🥚 **Reprodução** — acasalamento e filhotes\n\nEscolha uma sugestão ou reformule sua pergunta!";
}

export default function AssistenteIA() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([{ from: "ia", text: "Olá! Sou o **Assistente IA** do Nutri Pombos 🤖\n\nPosso ajudar com clima, provas, plantel, protocolos, saúde, suplementação e desempenho.\n\nEscolha uma sugestão ou faça sua pergunta! 🐦" }]);
  }, []);

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  function enviar(suggestion?: string) {
    const text = (suggestion || input).trim();
    if (!text) return;
    const userMsg: Msg = { from: "user", text };
    const next = [...msgs, userMsg];
    setInput("");
    setMsgs([...next, { from: "ia", text: "⏳ Analisando..." }]);
    window.setTimeout(() => {
      setMsgs([...next, { from: "ia", text: resposta(text) }]);
    }, 400);
  }

  return (
    <main style={{ minHeight: "100vh", background: T.bg, color: T.white, padding: "18px 12px 50px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", minHeight: "88vh" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 10 }}>
          <div>
            <h1 style={T.h1}>🤖 Assistente IA</h1>
            <p style={{ ...T.small, marginTop: 4 }}>Respostas inteligentes • Clima e plantel</p>
          </div>
          <Link href="/centro-provas" style={{ ...T.btnGhost, textDecoration: "none" }}>← Centro</Link>
        </header>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0" }}>
          <Status color={T.green}>🟢 Online</Status>
          <Status color={T.blue}>🌤️ Clima</Status>
          <Status color={T.gold}>🧠 IA</Status>
        </div>

        <section style={{ flex: 1, overflowY: "auto", minHeight: 330, padding: "8px 0" }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-end" : "flex-start", gap: 8, marginBottom: 12 }}>
              {m.from === "ia" && (
                <span style={{ width: 32, height: 32, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: "50%", background: T.gold }}>🤖</span>
              )}
              <div>
                <div style={{
                  maxWidth: 620, padding: "11px 14px",
                  borderRadius: m.from === "user" ? "17px 17px 4px 17px" : "4px 17px 17px 17px",
                  background: m.from === "user" ? T.gold : "#ffffff10",
                  color: m.from === "user" ? T.bg : T.white,
                  fontSize: 13, lineHeight: 1.65, whiteSpace: "pre-wrap"
                }}>
                  {render(m.text)}
                </div>
              </div>
            </div>
          ))}
          <div ref={bottom} />
        </section>

        {msgs.length <= 1 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ ...T.small, marginBottom: 6 }}>💡 Sugestões:</div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
              {SUGESTOES.map(s => (
                <button key={s} onClick={() => enviar(s)} style={{ padding: "6px 10px", borderRadius: 20, cursor: "pointer", color: T.dim, background: "#ffffff08", border: `1px solid ${T.border}`, fontSize: 11 }}>{s}</button>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, alignItems: "end" }}>
          <textarea
            rows={2}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); enviar(); } }}
            placeholder="Pergunte sobre clima, provas, plantel, saúde ou protocolos..."
            style={{ ...T.input, flex: 1, height: 65, resize: "none" }}
          />
          <button disabled={!input.trim()} onClick={() => enviar()} style={{ ...T.btn, width: "auto", height: 50, opacity: input.trim() ? 1 : .4 }}>
            📨
          </button>
        </div>

        {msgs.length > 2 && (
          <button onClick={() => setMsgs([{ from: "ia", text: "Nova conversa iniciada! 🤖 Como posso ajudar?" }])} style={{ ...T.btnGhost, alignSelf: "flex-end", marginTop: 8 }}>
            🔄 Nova conversa
          </button>
        )}
      </div>
      <style jsx global>{`button,input,textarea{font-family:inherit}`}</style>
    </main>
  );
}

function Status({ children, color }: { children: React.ReactNode; color: string }) {
  return <span style={{ padding: "4px 9px", borderRadius: 20, color, background: `${color}15`, fontSize: 10, fontWeight: 800 }}>{children}</span>;
}

function render(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <b key={i} style={{ color: T.gold }}>{part.slice(2, -2)}</b>
      : <span key={i}>{part}</span>
  );
}
