import { AI_ML_DOCS } from './docsAiMl';
import { SYSTEM_AND_DSA_DOCS, type RawToolDoc } from './docsSystemDsa';
import { EXTRA_SYSTEM_NODES } from './extraSystemNodes';
import { TOOL_OFFICIAL_LINKS } from './toolDocLinks';

export interface ToolDoc extends RawToolDoc {
  categoryLabel: string;
  inputPort: string;
  outputPort: string;
  officialUrl: string;
  officialLabel: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  'traffic-api': 'Traffic & API',
  'compute-services': 'Compute & Services',
  caching: 'Caching',
  databases: 'Databases',
  messaging: 'Messaging & Queues',
  'storage-delivery': 'Storage & Delivery',
  reliability: 'Reliability',
  'networking-security': 'Networking & Security',
  observability: 'Observability',
  ingestion: 'Data Ingestion',
  preprocessing: 'Preprocessing',
  'feature-engineering': 'Feature Engineering',
  regression: 'Regression',
  classification: 'Classification',
  clustering: 'Clustering',
  'anomaly-detection': 'Anomaly Detection',
  'dim-reduction': 'Dim. Reduction',
  recommendation: 'Recommendation',
  'building-blocks': 'DL Building Blocks',
  'transformers-gen': 'Transformers & GenAI',
  'training-optim': 'Training & Optim.',
  'eval-explain': 'Eval & Explainability',
  'llm-core': 'LLM Core',
  'rag-pipeline': 'RAG Pipeline',
  'agents-tools': 'Agents & Tools',
  'finetuning-guardrails': 'Fine-Tuning & Guards',
  'computer-vision': 'Computer Vision',
  'nlp-speech': 'NLP & Speech',
  'timeseries-rl': 'Time-Series & RL',
  'deployment-serving': 'Deployment & Serving',
  'mlops-monitoring': 'MLOps & Monitoring',
  'linear-hash': 'Linear & Hash',
  'trees-graphs': 'Trees & Graphs',
  algorithms: 'Algorithms',
};

const baseDocs: ToolDoc[] = [...SYSTEM_AND_DSA_DOCS, ...AI_ML_DOCS].map((doc) => {
  const [inputPort = 'any', outputPort = 'any'] = doc.ports.split('->').map((s) => s.trim());
  const link = TOOL_OFFICIAL_LINKS[doc.slug] ?? {
    url: `https://www.google.com/search?q=${encodeURIComponent(doc.name + ' official documentation')}`,
    label: 'Official Docs',
  };
  return {
    ...doc,
    categoryLabel: CATEGORY_LABELS[doc.category] ?? doc.category.replace(/-/g, ' '),
    inputPort,
    outputPort,
    officialUrl: link.url,
    officialLabel: link.label,
  };
});

const baseSlugSet = new Set(baseDocs.map((d) => d.slug));

// Include individual doc entries for extra system design nodes not already in the 242 pack
const extraDocs: ToolDoc[] = EXTRA_SYSTEM_NODES.filter((n) => !baseSlugSet.has(n.slug)).map((n) => {
  const inP = n.ports.inputs[0]?.dataType ?? 'any';
  const outP = n.ports.outputs[0]?.dataType ?? 'any';
  const link = TOOL_OFFICIAL_LINKS[n.slug] ?? {
    url: `https://www.google.com/search?q=${encodeURIComponent(n.name + ' official documentation')}`,
    label: 'Official Docs',
  };
  return {
    slug: n.slug,
    name: n.name,
    svg: `/svgs/${n.file}`,
    group: n.group,
    category: n.category,
    categoryLabel: n.categoryLabel,
    mode: n.mode,
    ports: `${inP}->${outP}`,
    inputPort: inP,
    outputPort: outP,
    officialUrl: link.url,
    officialLabel: link.label,
    theory: `${n.name}: ${n.subtitle}. Used in scalable production architectures to improve reliability, throughput, or separation of concerns across ${n.categoryLabel.toLowerCase()} layers.`,
    realWorld: [
      `Deploying ${n.name} inside high-availability cloud architectures`,
      `Pairing ${n.name} with monitoring, timeouts, and failover safeguards`,
    ],
    code: `// ${n.name} (${inP} -> ${outP})\nconfigureNode('${n.slug}', { enabled: true, retries: 2 });`,
  };
});

export const TOOL_DOCS: ToolDoc[] = [...baseDocs, ...extraDocs];

const TOOL_DOC_MAP = new Map<string, ToolDoc>(TOOL_DOCS.map((d) => [d.slug, d]));

export function getToolDocBySlug(slug?: string): ToolDoc | undefined {
  if (!slug) return undefined;
  return TOOL_DOC_MAP.get(slug);
}
