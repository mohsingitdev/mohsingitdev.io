// /hire: data for the recruiter page. Each role maps to one CV variant and the delivery examples
// (ids from WORK in content.ts) that best support it. Keep claims to what the CVs already say.
//
// Application links: add ?role=<id>&c=<company> to the page URL when you apply, for example
//   https://mohsingitdev.github.io/mohsingitdev.io/hire?role=fde&c=Acme
// The page opens on that CV, greets the company, and logs the visit in analytics.

export type RoleId = 'fde' | 'aiml' | 'platform' | 'architect';

export interface HireRole {
  id: RoleId;
  label: string;
  title: string;
  summary: string;
  work: string[];
  keywords: string[];
  // Path under public/ (e.g. 'cv/Forward_Deployed_AI_Engineer.pdf'). Empty = the page asks for an
  // email and the CV is sent by hand, so no CV file is public.
  cvFile: string;
}

export const HIRE_ROLES: HireRole[] = [
  {
    id: 'fde',
    label: 'Forward-deployed engineer',
    title: 'Forward-deployed AI engineer',
    summary:
      'I sit with the client team, scope one use case, build it in their environment and stay until people use it. Most of my work since 2021 has been delivered this way, inside client teams.',
    work: ['commerce', 'pharma'],
    keywords: ['forward deployed', 'forward-deployed', 'fde', 'deployment engineer', 'deployment strategist', 'customer', 'client', 'stakeholder', 'onsite', 'implementation', 'solutions engineer', 'field', 'discovery', 'adoption', 'integration'],
    cvFile: '',
  },
  {
    id: 'aiml',
    label: 'AI / ML engineer',
    title: 'AI and ML engineer',
    summary:
      'Retrieval, agents, NLP and computer vision taken to production, with evaluation sets that decide what ships.',
    work: ['pharma', 'industrial'],
    keywords: ['machine learning', 'ml engineer', 'ai engineer', 'llm', 'rag', 'retrieval', 'nlp', 'computer vision', 'pytorch', 'fine-tuning', 'fine tuning', 'embeddings', 'agents', 'agentic', 'langchain', 'langgraph', 'evaluation', 'model'],
    cvFile: '',
  },
  {
    id: 'platform',
    label: 'AI platform / LLMOps',
    title: 'AI platform and LLMOps engineer',
    summary:
      'Serving, routing, release pipelines and monitoring, so models reach production faster and stay affordable after launch.',
    work: ['commerce', 'industrial'],
    keywords: ['platform', 'llmops', 'mlops', 'infrastructure', 'inference', 'serving', 'vllm', 'kubernetes', 'docker', 'ci/cd', 'observability', 'monitoring', 'latency', 'cost', 'gpu', 'routing', 'pipeline', 'drift'],
    cvFile: '',
  },
  {
    id: 'architect',
    label: 'Solutions architect',
    title: 'Applied AI solutions architect',
    summary:
      'Architecture and build-or-buy calls for AI systems, written down so the client team can run them after handover.',
    work: ['pharma', 'telecom'],
    keywords: ['architect', 'architecture', 'solutions', 'pre-sales', 'presales', 'design', 'enterprise', 'technical lead', 'consultant', 'advisory', 'roadmap', 'governance', 'aws', 'gcp', 'azure', 'security'],
    cvFile: '',
  },
];

export const findRole = (id: string | null | undefined): HireRole | undefined =>
  HIRE_ROLES.find((r) => r.id === id);

// Scores a pasted job post against each role's keywords. Returns roles best-first with the words found.
export const matchRoles = (text: string): { role: HireRole; hits: string[] }[] => {
  const t = ` ${text.toLowerCase().replace(/\s+/g, ' ')} `;
  return HIRE_ROLES
    .map((role) => ({ role, hits: role.keywords.filter((k) => t.includes(k)) }))
    .sort((a, b) => b.hits.length - a.hits.length);
};

// Company name from the application link: plain text only, short.
export const cleanCompany = (raw: string | null): string =>
  (raw || '').replace(/[^\p{L}\p{N} .&'-]/gu, '').trim().slice(0, 60);
