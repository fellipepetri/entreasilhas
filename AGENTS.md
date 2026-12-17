# Diretrizes de Design e Qualidade — Entre as Ilhas

Este arquivo registra regras obrigatórias de UI/UX e qualidade visual para o projeto **Entre as Ilhas** (`entreasilhas.com.br`).

---

## Padrões Anti-AI Slop (O que evitar na interface)

Interfaces devem parecer desenhadas sob medida para a experiência náutica da Baía de Todos-os-Santos — com clareza, autenticidade, contraste WCAG 2.2 AA e intenção real — evitando padrões visuais genéricos produzidos em massa por IA (**AI Slop**):

### 01. UI com cores vibrantes, excesso de efeito glow e excesso de gradientes
- **O que evitar:** Layouts saturados (estilo roxo/neon genérico), fundos escuros cobertos de halos luminosos, botões com brilho artificial exagerado (`glow`), gradientes agressivos em várias superfícies e textos/métricas clichês sem contexto real.
- **Padrão do projeto:** Preservar a identidade náutica sob medida da marca (azul profundo, branco/espuma e acentos em ciano/turquesa equilibrados), usando gradientes apenas de forma pontual na hierarquia de ações principais e mantendo alto contraste e legibilidade em desktop e mobile.

### 02. Excesso de labels/badges (etiquetas) em tudo que é lugar
- **O que evitar:** Espalhar pílulas, tags e badges coloridas (ex.: `🔥 Label criado`, selos decorativos acima de cada título, ou múltiplas etiquetas de status empilhadas em listas e cards) que poluem a leitura e competem com o conteúdo principal.
- **Padrão do projeto:** Utilizar badges apenas quando agregam informação prática e indispensável (ex.: confirmação de status de reserva ou indicador objetivo de maré no agendamento), evitando etiquetas meramente decorativas.

### 03. Uso exagerado de ícones e emojis para tudo
- **O que evitar:** Inserir emojis ou ícones decorativos em praticamente todos os títulos, subtítulos, botões e blocos de texto (ex.: foguetes, brilhos `✨`, raios e cadeados em cada item), gerando ruído visual e aparência robótica.
- **Padrão do projeto:** Adotar iconografia vetorial consistente apenas onde melhora a navegação e a compreensão rápida (como ações de contato, WhatsApp, calendário e controles), mantendo títulos e botões limpos.

### 04. Excesso de cards em tudo que é lugar
- **O que evitar:** Construir toda seção como uma grade repetitiva de cards idênticos (blocos padronizados com borda lateral colorida, ícone, título, duas linhas genéricas e botão, ou fileiras artificiais de cards numéricos), tornando a página monótona e com cara de template genérico.
- **Padrão do projeto:** Variar intencionalmente a composição e o ritmo visual entre as seções (composição editorial, texto integrado à fotografia/vídeo, fluxos contínuos) e agrupar informações em vez de envelopar qualquer conteúdo em caixas repetitivas.
