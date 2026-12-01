// Dados compartilhados entre index.html (autoavaliação) e painel.html (coordenação).

// Supabase (mesmo projeto do feedback-integral). A chave publicável pode ficar no código:
// a tabela não é legível pela internet, só as funções feedback_assistentes_* são expostas.
const SUPABASE_URL = "https://frsidsdrexolvcfxzroe.supabase.co";
const SUPABASE_KEY = ""; // TODO: colar aqui a chave publicável (sb_publishable_…) do projeto

// E-mail de teste: aparece com o selo "teste" no painel e não entra nas contagens.
const TEST_EMAIL = "teste@maristabrasil.org";

// Lista de assistentes: nome, e-mail institucional, data e horário do feedback.
const TEACHERS = [
  ["TESTE","teste@maristabrasil.org","data de teste","horário de teste"],
  ["RENATA DINIZ","renata.ramos@maristabrasil.org","23 de novembro, 2ª feira","9h"],
  ["NATÁLIA DE SOUSA","natalia.nascimento@maristabrasil.org","23 de novembro, 2ª feira","10h30"],
].map(([name,email,date,time]) => ({name,email,date,time}));

// Afirmações agrupadas por eixo (a numeração é contínua: 1 a 18).
const SECTIONS = [
  ["Organização e Gestão das Demandas", [
    "Consigo organizar minhas demandas priorizando aquilo que é mais urgente e impacta diretamente a rotina escolar.",
    "Atendo às solicitações das professoras com agilidade, buscando soluções eficientes para suas necessidades.",
    "Quando recebo várias demandas ao mesmo tempo, consigo definir prioridades sem comprometer a qualidade do atendimento.",
  ]],
  ["Comunicação e Relacionamento", [
    "Mantenho uma comunicação clara, respeitosa e colaborativa com professoras, estagiárias e demais colaboradores.",
    "Demonstro disponibilidade para ouvir e acolher as necessidades da equipe com empatia e respeito.",
    "Consigo comunicar orientações e informações de forma assertiva, contribuindo para o bom andamento do trabalho.",
  ]],
  ["Resolução de Problemas e Adaptabilidade", [
    "Diante de imprevistos, procuro agir rapidamente para minimizar impactos na rotina escolar.",
    "Adapto-me com tranquilidade às mudanças e necessidades que surgem ao longo do dia.",
    "Identifico situações que exigem atenção imediata e tomo as providências necessárias com responsabilidade.",
  ]],
  ["Organização Administrativa", [
    "Mantenho materiais, espaços e recursos organizados, contribuindo para a eficiência da rotina escolar.",
    "Realizo registros, acompanhamentos e processos administrativos com atenção e responsabilidade.",
    "Acompanho os canais institucionais de comunicação, contribuindo para o fluxo adequado das informações.",
  ]],
  ["Atendimento e Suporte à Equipe", [
    "Atendo professores e colaboradores com cordialidade, disponibilidade e espírito de colaboração.",
    "Respondo às demandas recebidas pelos canais de comunicação de forma ágil, organizada e respeitosa.",
  ]],
  ["Ética e Sigilo Profissional", [
    "Mantenho postura ética diante de situações delicadas envolvendo alunos, famílias e colaboradores.",
    "Evito comentários ou atitudes que possam prejudicar colegas ou comprometer o ambiente de trabalho.",
    "Utilizo os grupos institucionais e canais de comunicação de forma profissional e adequada.",
    "Sou uma pessoa em quem colegas e gestores podem confiar para lidar com informações sensíveis de forma ética e responsável.",
  ]],
];
const QUESTIONS = SECTIONS.flatMap(([sec, qs]) => qs.map(text => ({sec, text})));

// Pergunta final de compromisso (não soma pontos; pode marcar várias).
const COMMIT_Q = "Após refletir sobre sua avaliação, qual aspecto você deseja desenvolver ainda mais no próximo semestre?";
const COMMIT_OPTS = [
  "Organização e gestão do tempo",
  "Comunicação assertiva",
  "Agilidade na resolução de problemas",
  "Atendimento e relacionamento interpessoal",
  "Organização administrativa",
  "Confidencialidade e ética profissional",
  "Liderança e protagonismo",
];

const LOCAL = "Sala de artes do prédio do Integral";

const OPTIONS = [
  {label:"Acima do esperado", pts:4, color:"var(--green)"},
  {label:"Dentro do esperado", pts:3, color:"var(--blue)"},
  {label:"Mínimo esperado", pts:2, color:"var(--orange)"},
  {label:"Abaixo do esperado", pts:1, color:"var(--purple)"},
];

// Material icons (simple inline SVG drawings)
const ICONS = {
  borracha:`<svg viewBox="0 0 64 64"><g transform="rotate(-20 32 32)"><rect x="10" y="22" width="44" height="20" rx="5" fill="#ff8fab"/><rect x="34" y="22" width="20" height="20" rx="5" fill="#4d96ff"/><rect x="34" y="22" width="6" height="20" fill="#4d96ff"/></g></svg>`,
  grampeador:`<svg viewBox="0 0 64 64"><rect x="8" y="42" width="48" height="8" rx="4" fill="#555"/><path d="M10 40 Q10 26 24 26 H52 a4 4 0 0 1 4 4 v6 a4 4 0 0 1 -4 4 Z" fill="#ff6b6b"/><circle cx="14" cy="42" r="4" fill="#333"/></svg>`,
  lapisdecor:`<svg viewBox="0 0 64 64"><g transform="rotate(-35 32 32)"><rect x="12" y="14" width="10" height="34" fill="#ff6b6b"/><path d="M12 14 L17 4 L22 14Z" fill="#ff6b6b"/><rect x="27" y="14" width="10" height="34" fill="#ffc93c"/><path d="M27 14 L32 4 L37 14Z" fill="#ffc93c"/><rect x="42" y="14" width="10" height="34" fill="#3bb273"/><path d="M42 14 L47 4 L52 14Z" fill="#3bb273"/></g></svg>`,
  lapiseira:`<svg viewBox="0 0 64 64"><g transform="rotate(45 32 32)"><rect x="27" y="6" width="10" height="38" rx="3" fill="#9b5de5"/><rect x="27" y="10" width="10" height="4" fill="#ccc"/><path d="M27 44 h10 l-3 8 h-4z" fill="#bbb"/><rect x="31" y="52" width="2" height="6" fill="#333"/><rect x="36" y="14" width="3" height="16" rx="1" fill="#777"/></g></svg>`,
  tinta:`<svg viewBox="0 0 64 64"><rect x="10" y="30" width="44" height="24" rx="6" fill="#e8e1d3"/><circle cx="20" cy="38" r="5" fill="#ff6b6b"/><circle cx="32" cy="38" r="5" fill="#ffc93c"/><circle cx="44" cy="38" r="5" fill="#4d96ff"/><circle cx="26" cy="47" r="5" fill="#3bb273"/><circle cx="38" cy="47" r="5" fill="#9b5de5"/><g transform="rotate(30 46 14)"><rect x="43" y="2" width="6" height="22" rx="2" fill="#a0522d"/><path d="M43 24 h6 l-1 8 h-4z" fill="#333"/></g></svg>`,
};

// Faixas de pontuação.
// A tabela original (20–39 Borracha · 40–54 Grampeador · 55–69 Lápis de Cor ·
// 70–74 Lapiseira · 75–80 Tinta) foi feita para 80 pontos, mas com 18 afirmações
// o máximo é 72 (e o mínimo 18). Por isso as faixas foram ajustadas na mesma
// proporção (× 72/80), para que todos os materiais continuem alcançáveis.
const RANGES = [
  {min:18, max:35, key:"borracha", name:"BORRACHA", article:"da"},
  {min:36, max:48, key:"grampeador", name:"GRAMPEADOR", article:"do"},
  {min:49, max:62, key:"lapisdecor", name:"LÁPIS DE COR", article:"do"},
  {min:63, max:66, key:"lapiseira", name:"LAPISEIRA", article:"da"},
  {min:67, max:72, key:"tinta", name:"TINTA", article:"da"},
];
const materialFor = s => RANGES.find(r => s <= r.max) || RANGES[RANGES.length-1];

// Chama uma função do Supabase (POST /rest/v1/rpc/<fn>). Lança um Error com .code em caso de falha.
async function rpc(fn, args){
  if(!SUPABASE_KEY) { const e = new Error("Supabase não configurado (SUPABASE_KEY vazio em dados.js)."); e.code = "NOCONFIG"; throw e; }
  const headers = {"Content-Type":"application/json", apikey:SUPABASE_KEY};
  if(SUPABASE_KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + SUPABASE_KEY;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {method:"POST", headers, body:JSON.stringify(args||{})});
  const txt = await r.text();
  let data = null; try{ data = txt ? JSON.parse(txt) : null; }catch(e){}
  if(!r.ok){ const e = new Error((data && data.message) || `Erro ${r.status}`); e.code = data && data.code; e.status = r.status; throw e; }
  return data;
}
