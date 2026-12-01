# Estojo de Talentos — Feedback Assistentes

Autoavaliação interativa e gamificada das assistentes (baseada no [feedback-integral](https://github.com/luisfilipegdc/feedback-integral)).

- Página única e estática (`index.html`), sem servidor nem instalação: abra o arquivo no navegador ou publique pelo GitHub Pages.
- A pessoa entra com o e-mail institucional e responde às 18 afirmações, organizadas em 6 eixos (Acima do esperado = 4 · Dentro do esperado = 3 · Mínimo esperado = 2 · Abaixo do esperado = 1).
- No fim vem a **pergunta de compromisso** (não vale pontos; dá para marcar várias opções, inclusive "Outro" com texto livre).
- O resultado mostra a pontuação, o material escolar, a data, o horário e o local do feedback e o compromisso escolhido.
- **Faixas (máximo de 72 pontos):** 18–35 Borracha · 36–48 Grampeador · 49–62 Lápis de Cor · 63–66 Lapiseira · 67–72 Tinta.
  A tabela original ia até 80 pontos (20–39 · 40–54 · 55–69 · 70–74 · 75–80); como 18 afirmações somam no máximo 72, as faixas foram ajustadas na mesma proporção. Para mudar, edite `RANGES` no `index.html`.
- **Impressão:** "Imprimir / salvar PDF" gera uma folha A4 com resultado, agendamento, compromisso e todas as respostas. Na tela inicial também há a "versão em branco" para responder no papel.
- O progresso fica salvo no navegador: se fechar a página no meio, é só entrar de novo com o mesmo e-mail.

Para testar, use o e-mail `teste@maristabrasil.org`. Para alterar assistentes, datas ou horários, edite `TEACHERS`; perguntas em `SECTIONS`; local em `LOCAL`.

## Painel da coordenação

`painel.html` mostra, protegido por senha, as respostas que chegam ao Supabase (mesmo projeto do feedback-integral):

- quem respondeu e quem está pendente, a média de pontos e o próximo feedback;
- quantas pessoas caíram em cada material (faixas de `RANGES`);
- a média por afirmação e por eixo;
- o quadro **Compromissos** (quantas marcaram cada opção e os textos de "Outro");
- as respostas individuais, a exportação em CSV e a impressão da folha de cada pessoa (ou de todas).

O e-mail `teste@maristabrasil.org` aparece com o selo "teste" e não entra nas contagens.

**Como funciona:** ao terminar, o `index.html` envia o resultado com `feedback_assistentes_enviar` (se falhar, tenta de novo, quando a conexão voltar e no próximo login). O painel chama `feedback_assistentes_painel(p_senha)`. A tabela `feedback_assistentes_respostas` tem RLS ligada e não pode ser lida diretamente; só as duas funções ficam expostas. Os dados compartilhados (assistentes, perguntas, faixas e a função `rpc()`) ficam em `dados.js`.

**Instalação:** rode `supabase/feedback_assistentes.sql` no SQL Editor do Supabase, trocando `__SENHA_DO_PAINEL__` pela senha (ela fica só no banco), (a chave publicável do projeto já está em `SUPABASE_KEY`, no `dados.js`). Para trocar a senha depois, rode de novo só a função `feedback_assistentes_painel`.
