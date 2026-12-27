'use client';

import React from 'react';
import {
  AwsBrandIcon,
  DatadogBrandIcon,
  DockerBrandIcon,
  ElasticsearchBrandIcon,
  FastApiBrandIcon,
  GithubActionsBrandIcon,
  GoogleCloudBrandIcon,
  GrafanaBrandIcon,
  GraphQlBrandIcon,
  HuggingFaceBrandIcon,
  KubernetesBrandIcon,
  LangChainBrandIcon,
  MongoDbBrandIcon,
  NextJsBrandIcon,
  NodeJsBrandIcon,
  OpenAiBrandIcon,
  PostgresBrandIcon,
  PyTorchBrandIcon,
  PythonBrandIcon,
  ReactBrandIcon,
  RedisBrandIcon,
  TailwindBrandIcon,
  TerraformBrandIcon,
  TypeScriptBrandIcon,
} from '@/components/ui/BrandLogos';

export function OpenAIIcon(props: React.SVGProps<SVGSVGElement>) {
  return <OpenAiBrandIcon {...props} />;
}

export interface TechItem {
  name: string;
  role?: string;
  accent?: string;
  Icon: React.ComponentType<{ className?: string }>;
}

export const allTechs: TechItem[] = [
  // Frontend
  { name: "React", role: "Frontend", accent: "#0f172a", Icon: ReactBrandIcon },
  { name: "Next.js", role: "Frontend", accent: "#0f172a", Icon: NextJsBrandIcon },
  { name: "TypeScript", role: "Frontend", accent: "#2563eb", Icon: TypeScriptBrandIcon },
  { name: "Tailwind CSS", role: "Frontend", accent: "#334155", Icon: TailwindBrandIcon },
  // Backend
  { name: "Node.js", role: "Backend", accent: "#0f172a", Icon: NodeJsBrandIcon },
  { name: "Python", role: "Backend", accent: "#334155", Icon: PythonBrandIcon },
  { name: "FastAPI", role: "Backend", accent: "#0f172a", Icon: FastApiBrandIcon },
  { name: "GraphQL", role: "Backend", accent: "#334155", Icon: GraphQlBrandIcon },
  // AI & ML
  { name: "OpenAI", role: "AI & ML", accent: "#0f172a", Icon: OpenAIIcon },
  { name: "PyTorch", role: "AI & ML", accent: "#334155", Icon: PyTorchBrandIcon },
  { name: "LangChain", role: "AI & ML", accent: "#0f172a", Icon: LangChainBrandIcon },
  { name: "Hugging Face", role: "AI & ML", accent: "#334155", Icon: HuggingFaceBrandIcon },
  // Data
  { name: "PostgreSQL", role: "Data", accent: "#2563eb", Icon: PostgresBrandIcon },
  { name: "Redis", role: "Data", accent: "#334155", Icon: RedisBrandIcon },
  { name: "MongoDB", role: "Data", accent: "#0f172a", Icon: MongoDbBrandIcon },
  { name: "Elasticsearch", role: "Data", accent: "#334155", Icon: ElasticsearchBrandIcon },
  // Cloud
  { name: "AWS", role: "Cloud", accent: "#0f172a", Icon: AwsBrandIcon },
  { name: "Google Cloud", role: "Cloud", accent: "#2563eb", Icon: GoogleCloudBrandIcon },
  { name: "Docker", role: "Cloud", accent: "#334155", Icon: DockerBrandIcon },
  { name: "Kubernetes", role: "Cloud", accent: "#0f172a", Icon: KubernetesBrandIcon },
  // DevOps
  { name: "Terraform", role: "DevOps", accent: "#334155", Icon: TerraformBrandIcon },
  { name: "GitHub Actions", role: "DevOps", accent: "#0f172a", Icon: GithubActionsBrandIcon },
  { name: "Datadog", role: "DevOps", accent: "#334155", Icon: DatadogBrandIcon },
  { name: "Grafana", role: "DevOps", accent: "#0f172a", Icon: GrafanaBrandIcon },
];

/** Converts shared technology items into DriftWall card props. */
export const techWallItems = allTechs.map((tech) => ({
  id: tech.name,
  title: tech.name,
  subtitle: tech.role,
  accent: tech.accent,
  icon: tech.Icon,
}));
