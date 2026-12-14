# Histórico de mudanças

## 2.1.0 (24/11/2026): correção dos 66 itens da análise

Os códigos (B1, R1…) são os da análise "Automata Puzzle v2: análise de erros e inconsistências".
Verificação desta versão: `tsc -b` sem erros, `npm run lint` sem avisos, 139 testes passando,
build de produção e testes no Chromium dos bugs que tinham sido reproduzidos.

### Bugs de funcionamento

- **B1** Tela preta no Modo Treino ao errar o último cartão → fila reescrita (`src/lib/trainingQueue.ts`): errar o único cartão o mantém na tela. Coberto por teste.
- **B2** Progresso perdido ao sair por "Voltar ao mapa" → a fase é salva no momento do acerto, antes da comemoração.
- **B3** Tela cheia não fechava → fecha pelo ✕, pela tecla Esc e clicando fora.
- **B4** GIFs do Giphy (endereços de página, não de imagem) → feedback animado local, sem imagens externas.
- **B5** Arrastar e soltar sem alternativa por toque → tocar no rótulo e depois na seta (ou no botão da lacuna).
- **B6** Não havia como zerar o progresso → "Zerar progresso (novo jogador)" no menu, com confirmação.
- **B7** q3 cortado nas fases 13 e 19 → o diagrama calcula o enquadramento a partir das posições dos estados.
- **B8** Laços sobrepostos → transições do mesmo par viram uma única seta com rótulo "0, 1".
- **B9** Seta atravessando q1 na construção livre → estados em ziguezague; rótulos com contorno para leitura.
- **B10** Indicadores do treino incoerentes → "Concluídos X de Y" e barra da sessão reais; domínio = 2 acertos seguidos; zerar com confirmação.
- **B11** "Sem dica" não registrado quando a pontuação não melhorava → `mergeLevelResult` sempre junta `noHint`. Coberto por teste.
- **B12** Dica disponível durante a comemoração → botão desativado depois do acerto.

### Respostas expostas e pontuação

- **R1** Respostas à mostra nas fases 12, 14 e 18 → a tela da fase não desenha uma segunda cópia do diagrama quando a atividade tem o próprio; comentários "CORRIGIDO" enganosos removidos.
- **R2** Resposta sempre na opção A → opções embaralhadas a cada partida; a opção errada fica riscada e não penaliza duas vezes.
- **R3** Só o quiz penalizava erros → todas as atividades contam erros (associação, ordenar, identificar, caminho, completar e construção).
- **R4** Testes das construções aceitavam autômatos errados → conferência por equivalência com um AFD de referência (`activity.solution`); a mensagem mostra a menor string em que o autômato falha.
- **R5** Não determinismo aceito no construtor → a segunda seta com o mesmo símbolo saindo do mesmo estado é bloqueada, com explicação.
- **R6** "Em ordem" não era conferido → a seleção é uma sequência (com números sobre os estados), comparada em ordem; só estados são clicáveis; botões "Desfazer" e "Limpar".
- **R7** Contadores revelavam quantas respostas existiam → sem limite explícito, mostra só quantos itens foram marcados.
- **R8** Exemplos verdes antes de construir → exemplos neutros até o primeiro teste; depois, mostram o resultado do último teste.

### Conteúdo das fases

- **F1** Fase 20 afirmava "número par de a" → pergunta reescrita ("trace cada string"), com "aba" como distrator; o resumo explica a linguagem real.
- **F2** Fase 6 → "Repetir os três passos anteriores (ler, seguir e atualizar)".
- **F3** Fase 8 → completar diagrama conferido por equivalência: o inicial q2 também é aceito.
- **F4** Fase 17 → mostra a tabela de transição e esconde o diagrama; a pergunta exige ler a tabela.
- **F5** Fase 19 repetia a 13 → nova fase "Caminho de "abab"", com estados que se repetem.
- **F6** Fase 22 → os textos falam em estado de erro, não em "dois aceitadores".
- **F7** Fase 23 → texto sem "q0"; cabeçalho e nota pedagógica corrigidos.
- **F8** Fase 26 → alfabeto {0, 1} de verdade (rótulo "1" e exemplos com 1).
- **F9** Fase 30 → dicas corretas (2 estados bastam para "termina em 0"); as fases 29 e 30 trocaram de conteúdo e o desafio final agora é o cofre ("contém ab", 3 estados).
- **F10** Fase 27 → cabeçalho, conceito e nota alinhados ao quiz sobre AFD × AFND.
- **F11** Fase 28 → sem "posicione os estados"; o limite de transições passou a valer na construção livre.
- **F12** Fase 16 → o último passo é δ*(q0, "ab") = q2; a aceitação é explicada à parte; comentário com campo inexistente removido.
- **F13** Fase 1 → lâmpada sem estado de aceitação, com os eventos "ligar" e "desligar".
- **F14** Fase 13 → nome "Rastreie".

### Conceitos e flashcards

- **C1** Convenção única: AFD parcial com estado de erro implícito (flashcards fc-11, fc-12, fc-18 e fc-19, fase 27 e construtor).
- **C2** fc-04 reescrito (a aceitação vale no fim da leitura); fases 21 a 23 renomeadas para "Início e Aceitação".
- **C3** fc-05 separa estado de erro (armadilha) de rejeição; a legenda diz "Estado de erro".
- **C4** fc-29: o complemento exige AFD completo.
- **C5** fc-20: exemplo em várias linhas (fonte monoespaçada, quebras preservadas).
- **C6** Cartões de aprofundamento (fc-24, fc-25, fc-27, fc-28 e fc-29) marcados como opcionais e fora do treino por padrão.
- **C7** Completar diagrama aceita um único estado inicial.
- **C8** A frente do cartão mostra só o termo.
- **C9** fc-02, fc-23 e fc-28 ajustados.

### Interface, acessibilidade e navegação

- **I1** Introdução com botão "Começar" (sem contagem de 2 s); o contexto da fase fica visível durante o jogo.
- **I2** Novo campo `summary` para o aluno em todas as fases; `pedagogy` virou nota do professor; jargão removido de `concept`.
- **I3** Sem diagrama duplicado; ids de SVG únicos por diagrama.
- **I4** Diagramas escalam no celular (sem largura mínima, enquadramento justo, fontes maiores).
- **I5** Contraste: textos secundários acima do mínimo do WCAG AA (4,5:1); os que estavam em 1,9:1 e 2,6:1 foram clareados.
- **I6** Navegação com histórico: "←" volta para a tela de origem; "Próxima fase →" e "Jogar de novo" no resultado.
- **I7** Aviso de conquista desbloqueada.
- **I8** Construção: tocar de novo na origem cancela; botão "Cancelar"; aviso ao atingir o limite.
- **I9** Botões de ícone com nome acessível; cartões, estados e setas acessíveis pelo teclado; foco visível; respeita "reduzir movimento".
- **I10** Pontas de seta com a cor da aresta; legenda conforme o diagrama; arrastar para ordenar funciona no Firefox.

### Código, build e repositório

- **T1** Pasta `dist/` removida e ignorada no Git.
- **T2** `eslint.config.js` criado; `npm run lint` passa sem avisos.
- **T3** Vitest com 139 testes (`npm test`): motor de autômatos, dados das 30 fases, armazenamento e fila do treino.
- **T4** `tsconfig.json` com `references` para app e node; modo estrito e `noUnused*` ativos; `vite.config.ts` também verificado.
- **T5** Código morto removido (WorldScreen, Toast, SequenceDisplay, telas "gdd" e "splash", funções sem uso, imagens do template); ProgressBar e AchievementPopup passaram a ser usados.
- **T6** Armazenamento versionado, com migração das chaves antigas e descarte de dados inválidos; contagens calculadas a partir dos dados.
- **T7** Fases de construção com fonte única (`activity.starter`).
- **T8** Motor em `src/lib/automaton.ts`: arestas por par origem→destino (documentado e testado); símbolos de várias letras separados por espaço ou vírgula.
- **T9** Fontes empacotadas (@fontsource); nenhum recurso externo.
- **T10** README com instruções, estrutura, convenções e alinhamento com a BNCC.

### Alinhamento pedagógico

- **P1** Parcial: a fase 11 virou uma catraca orientada a eventos, e o README explica o que a EF09CO03 pede e sugere fazer a parte de programação por eventos em sala (Scratch ou MakeCode). O jogo continua sem programação.
- **P2** Parcial: contextos concretos (lâmpada, catraca, números binários, cofre) e flashcards de aprofundamento opcionais. A notação formal continua nas fases 4, 11, 13 e 16; reduzi-la é uma decisão pedagógica.
- **P3** Feedback de erro neutro e com orientação ("Ainda não. Revise e tente de novo!").

### Sem mudança

- Regra de pontuação: começa em 100; dica −20; erro −30 (−20 depois da dica); mínimo 10. Agora vale para todas as atividades.
