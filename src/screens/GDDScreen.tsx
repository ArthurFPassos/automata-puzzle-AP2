import { FONT_MONO } from '@/styles/tokens';

interface Props {
  onBack: () => void;
}

const SECTIONS = [
  {
    title: '🎮 Jogo Inspirador',
    content:
      'Flow Free + Mini Metro. Flow Free oferece mecânica de conexão visual de pontos; ' +
      'Mini Metro apresenta grafos e rotas. Juntos inspiram o design de autômatos como ' +
      'grafos interativos com estados (nós) e transições (arestas) visuais.',
  },
  {
    title: '🎯 Objetivo Pedagógico',
    content:
      'Ensinar Autômatos Finitos Determinísticos (AFD) e Linguagens Baseadas em Eventos ' +
      'conforme BNCC EF09CO03. O aluno aprende estados, transições, eventos, reconhecimento ' +
      'de sequências e linguagens regulares de forma progressiva e interativa.',
  },
  {
    title: '📚 Design de Aprendizagem',
    content:
      'Aprendizagem Espiral: conceitos retornam em contextos mais complexos. ' +
      'Scaffolding: dicas com custo decrescente de relevância. ' +
      'Aprendizagem por Descoberta: o aluno explora o autômato antes de responder. ' +
      'Feedback imediato positivo e construtivo a cada interação.',
  },
  {
    title: '🌍 Estrutura: 6 Mundos × 5 Fases = 30 Níveis',
    content:
      'M1: Estados (conceito de estado, inicial, aceitação, erro). ' +
      'M2: Transições (δ, determinismo, loops, múltiplos caminhos). ' +
      'M3: Eventos (alfabeto Σ, gatilho, sequência, rejeição). ' +
      'M4: Reconhecimento (L(M), padrões, validação, busca). ' +
      'M5: Linguagens (L formal, ∅, ER, equivalência). ' +
      'M6: Desafios (AFD vs AFND, minimização, síntese, aplicação).',
  },
  {
    title: '⭐ Sistema de Pontuação',
    content:
      '100 pts iniciais por fase. −20 pts ao usar dica. −30 pts por cada resposta errada. ' +
      '≥90 pts → 3 estrelas. ≥60 pts → 2 estrelas. <60 pts → 1 estrela. ' +
      'O melhor desempenho histórico é sempre preservado.',
  },
  {
    title: '🏅 Conquistas (10 no total)',
    content:
      'Primeiro Passo, Sem Ajuda!, Perfeccionista, Mestre dos Estados, ' +
      'Mestre das Transições, Mestre dos Eventos, Meio Caminho, ' +
      'Explorador de Mundos, Campeão dos Autômatos, Colecionador de Estrelas.',
  },
  {
    title: '🖥️ Stack Tecnológica',
    content:
      'React 19 + TypeScript · Vite · Tailwind CSS v4 · SVG puro para visualização de autômatos. ' +
      'Google Fonts: Space Mono (notação formal), Outfit (textos). ' +
      'localStorage para persistência de progresso. Sem dependências externas de UI.',
  },
  {
    title: '📐 Notação Formal Ensinada',
    content:
      'M = (Q, Σ, δ, q₀, F) onde: Q = conjunto de estados, Σ = alfabeto de eventos, ' +
      'δ: Q × Σ → Q é a função de transição, q₀ ∈ Q é o estado inicial, ' +
      'F ⊆ Q é o conjunto de estados de aceitação. Apresentada progressivamente.',
  },
  {
    title: '♿ Acessibilidade',
    content:
      'Alto contraste: fundo #020817 com elementos coloridos. ' +
      'Círculo duplo para estados aceitadores (visual, não apenas cor). ' +
      'Legendas em todos os elementos do diagrama. ' +
      'Fonte monospace para notação formal garante alinhamento e legibilidade.',
  },
  {
    title: '🚀 Diferenciais',
    content:
      '1. Visualizador SVG dinâmico de autômatos reais. ' +
      '2. Progressão bloqueada para scaffold cognitivo. ' +
      '3. Sistema de conquistas motivacional. ' +
      '4. GDD embutido no jogo para transparência pedagógica. ' +
      '5. Contextos reais (email, senha, jogo, Morse, pipeline). ' +
      '6. Notação formal δ(q,a) introduzida progressivamente. ' +
      '7. Feedback de erro com animação de shake. ' +
      '8. Pré-visualização do conceito antes de jogar. ' +
      '9. Resumo pedagógico ao final de cada fase. ' +
      '10. Design system coeso com tema dark profissional.',
  },
];

export function GDDScreen({ onBack }: Props) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#020817' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-4
                      border-b border-slate-800/60">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white transition-colors"
          style={{ fontFamily: FONT_MONO }}
        >
          ←
        </button>
        <span className="text-white font-black" style={{ fontFamily: FONT_MONO }}>
          GAME DESIGN DOCUMENT
        </span>
        <span className="text-slate-600 text-xs" style={{ fontFamily: FONT_MONO }}>
          v1.0
        </span>
      </div>

      {/* Hero banner */}
      <div className="px-4 pt-4">
        <div className="rounded-2xl p-4 border border-blue-800/30 bg-blue-950/20">
          <div
            className="text-blue-400 font-black text-sm mb-1"
            style={{ fontFamily: FONT_MONO }}
          >
            AUTOMATA PUZZLE · GDD v1.0
          </div>
          <div className="text-slate-400 text-xs">
            Oficina de Desenvolvimento de Software Educacionais ·
            9º Ano EF · BNCC EF09CO03
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 pb-8">
        {SECTIONS.map((s, i) => (
          <div
            key={i}
            className="rounded-2xl p-4 border border-slate-800 bg-slate-900/40"
          >
            <div
              className="text-white font-bold text-sm mb-2"
              style={{ fontFamily: FONT_MONO }}
            >
              {s.title}
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              {s.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
