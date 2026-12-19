import React from 'react';
import type { SvgRuntimeState } from '../types';

export type SystemIconKey =
  // Core System Design
  | 'load-balancer'
  | 'api-gateway'
  | 'rate-limiter'
  | 'auth-gateway'
  | 'waf-firewall'
  | 'cdn-edge'
  | 'cache-redis'
  | 'message-queue'
  | 'event-bus'
  | 'database'
  | 'vector-db'
  | 'object-storage'
  | 'microservice'
  | 'circuit-breaker'
  | 'search-engine'
  | 'monitoring'
  | 'scheduler'
  | 'llm-ai'
  | 'dag-workflow'
  | 'service-discovery'
  // Extended System Design
  | 'replication'
  | 'sharding'
  | 'distributed-lock'
  | 'backup-restore'
  | 'trace-span'
  | 'log-aggregator'
  | 'multi-region'
  | 'person'
  // DSA (Algorithms, Data Structures, Trees / Graphs)
  | 'binary-tree'
  | 'graph-network'
  | 'hash-table'
  | 'stack-queue'
  | 'linked-list'
  | 'sort-bars'
  | 'binary-search'
  // AI / ML (All 22 categories)
  | 'agent-loop'
  | 'rag-pipeline'
  | 'transformer'
  | 'dl-layers'
  | 'cv-vision'
  | 'nlp-audio'
  | 'embedding'
  | 'clustering'
  | 'classification'
  | 'regression'
  | 'anomaly-detect'
  | 'training-loop'
  | 'guardrail'
  | 'recsys'
  | 'eval-xai'
  | 'feature-store'
  | 'ingestion'
  | 'preprocess'
  | 'dim-reduce'
  | 'ts-rl';

interface AnimatedSystemIconProps {
  iconKey: SystemIconKey;
  color: string;
  state?: SvgRuntimeState;
  className?: string;
}

export const AnimatedSystemIcon: React.FC<AnimatedSystemIconProps> = ({
  iconKey,
  color,
  state = 'active',
  className = 'w-7 h-7',
}) => {
  const effectiveColor = state === 'error' ? '#ef4444' : state === 'off' ? '#737373' : color;

  const baseProps = {
    viewBox: '0 0 48 48',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 3.1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: `sys-svg ${className}`,
    style: { color: effectiveColor },
    'data-state': state,
  };

  switch (iconKey) {
    // ===== CORE SYSTEM DESIGN (matching user's Load Balancer logo style) =====
    case 'load-balancer':
      return (
        <svg {...baseProps}>
          <path d="M13 19.5C15.5 13 19 10.5 24 10.5" />
          <path d="M15.5 24H24" />
          <path d="M13 28.5C15.5 35 19 37.5 24 37.5" />
          <circle cx="9.5" cy="24" r="5.5" className="sys-anim-pulse" />
          <circle cx="28" cy="10.5" r="3.8" />
          <circle cx="28" cy="24" r="3.8" />
          <circle cx="28" cy="37.5" r="3.8" />
          <g className="sys-anim-arrow-1">
            <path d="M35.5 10.5H42.5" />
            <path d="M39.5 7.2L42.8 10.5L39.5 13.8" />
          </g>
          <g className="sys-anim-arrow-2">
            <path d="M35.5 24H42.5" />
            <path d="M39.5 20.7L42.8 24L39.5 27.3" />
          </g>
          <g className="sys-anim-arrow-3">
            <path d="M35.5 37.5H42.5" />
            <path d="M39.5 34.2L42.8 37.5L39.5 40.8" />
          </g>
        </svg>
      );

    case 'api-gateway':
      return (
        <svg {...baseProps}>
          <rect x="15" y="7" width="18" height="34" rx="5" />
          <circle cx="24" cy="24" r="4" className="sys-anim-pulse" />
          <g className="sys-anim-arrow-1">
            <path d="M5 24H15" />
            <path d="M11 20L15 24L11 28" />
          </g>
          <g className="sys-anim-arrow-2">
            <path d="M33 24H43" />
            <path d="M39 20L43 24L39 28" />
          </g>
        </svg>
      );

    case 'rate-limiter':
      return (
        <svg {...baseProps}>
          <path d="M9 32A15 15 0 0 1 39 32" />
          <g className="sys-anim-needle">
            <path d="M24 31L24 16" />
          </g>
          <circle cx="24" cy="31" r="4" />
          <circle cx="13" cy="39" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="24" cy="39" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
          <circle cx="35" cy="39" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-3" />
        </svg>
      );

    case 'auth-gateway':
      return (
        <svg {...baseProps}>
          <path d="M16 21V15A8 8 0 0 1 32 15V21" />
          <rect x="11" y="21" width="26" height="20" rx="5" />
          <circle cx="24" cy="30" r="3.2" className="sys-anim-pulse" />
          <path d="M24 33.2V36.5" />
        </svg>
      );

    case 'waf-firewall':
      return (
        <svg {...baseProps}>
          <path d="M24 6L39 12V23C39 32.5 32.5 38.5 24 42C15.5 38.5 9 32.5 9 23V12L24 6Z" />
          <line x1="15" y1="24" x2="33" y2="24" className="sys-anim-scan" />
          <circle cx="24" cy="18" r="2.2" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
        </svg>
      );

    case 'cdn-edge':
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="24" r="15" />
          <ellipse cx="24" cy="24" rx="7" ry="15" />
          <path d="M9 24H39" />
          <g className="sys-anim-spin">
            <circle cx="24" cy="9" r="3.2" fill="currentColor" stroke="none" />
          </g>
        </svg>
      );

    case 'cache-redis':
      return (
        <svg {...baseProps}>
          <path d="M27 6L12 27H23L21 42L36 21H25L27 6Z" className="sys-anim-pulse" />
        </svg>
      );

    case 'message-queue':
      return (
        <svg {...baseProps}>
          <path d="M6 15H42" />
          <path d="M6 33H42" />
          <circle cx="18" cy="24" r="3.6" className="sys-anim-packet-1" />
          <circle cx="24" cy="24" r="3.6" className="sys-anim-packet-2" />
          <circle cx="30" cy="24" r="3.6" className="sys-anim-packet-3" />
        </svg>
      );

    case 'event-bus':
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="24" r="5" className="sys-anim-pulse" />
          <path d="M14 14A14 14 0 0 0 14 34" className="sys-anim-blink-1" />
          <path d="M34 14A14 14 0 0 1 34 34" className="sys-anim-blink-2" />
          <path d="M8.5 8.5A22 22 0 0 0 8.5 39.5" className="sys-anim-blink-3" />
          <path d="M39.5 8.5A22 22 0 0 1 39.5 39.5" className="sys-anim-blink-3" />
        </svg>
      );

    case 'database':
      return (
        <svg {...baseProps}>
          <ellipse cx="24" cy="12" rx="14" ry="5.5" />
          <path d="M10 12V36C10 39 16.3 41.5 24 41.5C31.7 41.5 38 39 38 36V12" />
          <path d="M10 24C10 27 16.3 29.5 24 29.5C31.7 29.5 38 27 38 24" />
          <circle cx="17" cy="19" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="17" cy="33" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
        </svg>
      );

    case 'replication':
      return (
        <svg {...baseProps}>
          <circle cx="11" cy="24" r="5.5" className="sys-anim-pulse" />
          <path d="M16.5 21L29 14" className="sys-anim-dash" />
          <path d="M16.5 27L29 34" className="sys-anim-dash" />
          <circle cx="34" cy="12" r="4.8" />
          <circle cx="34" cy="36" r="4.8" />
          <circle cx="34" cy="12" r="1.5" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="34" cy="36" r="1.5" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
        </svg>
      );

    case 'sharding':
      return (
        <svg {...baseProps}>
          <rect x="11" y="7" width="26" height="8" rx="3" />
          <path d="M15 15V22M24 15V22M33 15V22" className="sys-anim-dash" />
          <rect x="7" y="23" width="9" height="17" rx="3" className="sys-anim-blink-1" />
          <rect x="19.5" y="23" width="9" height="17" rx="3" className="sys-anim-blink-2" />
          <rect x="32" y="23" width="9" height="17" rx="3" className="sys-anim-blink-3" />
        </svg>
      );

    case 'distributed-lock':
      return (
        <svg {...baseProps}>
          <circle cx="10" cy="24" r="4.2" />
          <circle cx="38" cy="24" r="4.2" />
          <path d="M14.2 24H18.5" className="sys-anim-dash" />
          <path d="M29.5 24H33.8" className="sys-anim-dash" />
          <rect x="18.5" y="18" width="11" height="12" rx="3" className="sys-anim-pulse" />
          <path d="M21 18V15A3 3 0 0 1 27 15V18" />
        </svg>
      );

    case 'backup-restore':
      return (
        <svg {...baseProps}>
          <path d="M12 24A12 12 0 0 1 33 15" />
          <path d="M36 24A12 12 0 0 1 15 33" />
          <path d="M33 9V15.5H26.5" className="sys-anim-arrow-1" />
          <path d="M15 39V32.5H21.5" className="sys-anim-arrow-2" />
          <circle cx="24" cy="24" r="4" className="sys-anim-pulse" />
        </svg>
      );

    case 'trace-span':
      return (
        <svg {...baseProps}>
          <line x1="8" y1="12" x2="40" y2="12" className="sys-anim-blink-1" />
          <line x1="12" y1="24" x2="34" y2="24" className="sys-anim-blink-2" />
          <line x1="18" y1="36" x2="40" y2="36" className="sys-anim-blink-3" />
          <circle cx="8" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="24" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="18" cy="36" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'log-aggregator':
      return (
        <svg {...baseProps}>
          <path d="M7 13H17" className="sys-anim-arrow-1" />
          <path d="M7 24H17" className="sys-anim-arrow-2" />
          <path d="M7 35H17" className="sys-anim-arrow-3" />
          <path d="M21 10H38C39.5 10 40.5 11 40.5 12.5V35.5C40.5 37 39.5 38 38 38H21V10Z" />
          <path d="M26 19H35M26 26H35M26 32H31" />
        </svg>
      );

    case 'multi-region':
      return (
        <svg {...baseProps}>
          <circle cx="13" cy="27" r="7" />
          <circle cx="35" cy="27" r="7" />
          <path d="M13 20C13 10 35 10 35 20" className="sys-anim-dash" />
          <circle cx="24" cy="12.5" r="2.6" fill="currentColor" stroke="none" className="sys-anim-pulse" />
        </svg>
      );

    case 'vector-db':
      return (
        <svg {...baseProps}>
          <path d="M14 14L34 14L24 34Z" />
          <path d="M14 14L24 34" className="sys-anim-dash" />
          <circle cx="13" cy="13" r="4.2" className="sys-anim-pulse" />
          <circle cx="35" cy="13" r="4.2" />
          <circle cx="24" cy="35" r="4.2" />
        </svg>
      );

    case 'object-storage':
      return (
        <svg {...baseProps}>
          <rect x="8" y="21" width="32" height="19" rx="5" />
          <g className="sys-anim-upload">
            <path d="M24 29V8" />
            <path d="M17.5 14.5L24 8L30.5 14.5" />
          </g>
        </svg>
      );

    case 'microservice':
      return (
        <svg {...baseProps}>
          <path d="M24 6L39.5 15V33L24 42L8.5 33V15L24 6Z" />
          <g className="sys-anim-spin">
            <circle cx="24" cy="24" r="5" />
            <circle cx="24" cy="14" r="1.8" fill="currentColor" stroke="none" />
          </g>
        </svg>
      );

    case 'circuit-breaker':
      return (
        <svg {...baseProps}>
          <circle cx="11" cy="24" r="4.5" />
          <circle cx="37" cy="24" r="4.5" />
          <path d="M15.5 22L31 12" className="sys-anim-pulse" />
          <path d="M5 24H6.5" />
          <path d="M41.5 24H43" />
          <circle cx="24" cy="33" r="2.2" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
        </svg>
      );

    case 'search-engine':
      return (
        <svg {...baseProps}>
          <circle cx="21" cy="21" r="11.5" />
          <path d="M30 30L40 40" />
          <g className="sys-anim-spin">
            <path d="M16 17A6.5 6.5 0 0 1 25 17" strokeWidth="2.6" />
          </g>
        </svg>
      );

    case 'monitoring':
      return (
        <svg {...baseProps}>
          <rect x="6" y="9" width="36" height="28" rx="6" />
          <path d="M11 24H17L21 15L27 32L31 24H37" className="sys-anim-wave" />
        </svg>
      );

    case 'scheduler':
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="24" r="16" />
          <path d="M24 24L31 24" />
          <g className="sys-anim-spin">
            <path d="M24 24V13" />
          </g>
          <circle cx="24" cy="24" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'person':
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="15" r="7" className="sys-anim-pulse" />
          <path d="M9 40C9 31.5 15.5 26 24 26C32.5 26 39 31.5 39 40" />
        </svg>
      );

    // ===== DSA (Trees, Graphs, Data Structures, Algorithms) =====
    case 'binary-tree':
      return (
        <svg {...baseProps}>
          <path d="M21 15L14 23" />
          <path d="M27 15L34 23" />
          <path d="M12 31L9 36" />
          <path d="M16 31L19 36" />
          <circle cx="24" cy="11" r="4.5" className="sys-anim-pulse" />
          <circle cx="13" cy="27" r="4" className="sys-anim-blink-1" />
          <circle cx="35" cy="27" r="4" className="sys-anim-blink-2" />
          <circle cx="9" cy="39" r="3" />
          <circle cx="20" cy="39" r="3" />
        </svg>
      );

    case 'graph-network':
      return (
        <svg {...baseProps}>
          <path d="M14 14L34 12M14 14L12 33M34 12L36 33M12 33L36 33M14 14L36 33" strokeWidth="2.4" />
          <path d="M14 14L36 33" className="sys-anim-dash" />
          <circle cx="14" cy="14" r="4" className="sys-anim-pulse" />
          <circle cx="34" cy="12" r="4" />
          <circle cx="12" cy="33" r="4" />
          <circle cx="36" cy="33" r="4" className="sys-anim-blink-2" />
        </svg>
      );

    case 'hash-table':
      return (
        <svg {...baseProps}>
          <rect x="24" y="8" width="16" height="8" rx="2.5" />
          <rect x="24" y="20" width="16" height="8" rx="2.5" />
          <rect x="24" y="32" width="16" height="8" rx="2.5" />
          <g className="sys-anim-arrow-1">
            <path d="M7 24H20" />
            <path d="M16 20L20 24L16 28" />
          </g>
          <circle cx="32" cy="24" r="1.8" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
        </svg>
      );

    case 'stack-queue':
      return (
        <svg {...baseProps}>
          <rect x="10" y="9" width="28" height="7" rx="3" className="sys-anim-pop" />
          <rect x="10" y="21" width="28" height="7" rx="3" />
          <rect x="10" y="33" width="28" height="7" rx="3" />
        </svg>
      );

    case 'linked-list':
      return (
        <svg {...baseProps}>
          <circle cx="9.5" cy="24" r="4.5" className="sys-anim-blink-1" />
          <circle cx="24" cy="24" r="4.5" className="sys-anim-blink-2" />
          <circle cx="38.5" cy="24" r="4.5" className="sys-anim-blink-3" />
          <path d="M14 24H19.5" />
          <path d="M28.5 24H34" />
        </svg>
      );

    case 'sort-bars':
      return (
        <svg {...baseProps}>
          <rect x="8" y="24" width="5" height="16" rx="2" fill="currentColor" stroke="none" className="sys-anim-bar-1" />
          <rect x="17" y="14" width="5" height="26" rx="2" fill="currentColor" stroke="none" className="sys-anim-bar-2" />
          <rect x="26" y="20" width="5" height="20" rx="2" fill="currentColor" stroke="none" className="sys-anim-bar-3" />
          <rect x="35" y="9" width="5" height="31" rx="2" fill="currentColor" stroke="none" className="sys-anim-bar-4" />
        </svg>
      );

    case 'binary-search':
      return (
        <svg {...baseProps}>
          <path d="M6 24H42" strokeOpacity="0.35" />
          <circle cx="10" cy="24" r="3" />
          <circle cx="20" cy="24" r="3" />
          <circle cx="30" cy="24" r="3" />
          <circle cx="40" cy="24" r="3" />
          <rect x="16" y="15" width="16" height="18" rx="4" className="sys-anim-shift" />
        </svg>
      );

    // ===== AI / ML / GENAI / RAG / CV / NLP / MLOPS =====
    case 'llm-ai':
      return (
        <svg {...baseProps}>
          <path
            d="M24 8L27.8 20.2L40 24L27.8 27.8L24 40L20.2 27.8L8 24L20.2 20.2L24 8Z"
            className="sys-anim-pulse"
          />
          <circle cx="11" cy="11" r="2" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="37" cy="11" r="2" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
          <circle cx="37" cy="37" r="2" fill="currentColor" stroke="none" className="sys-anim-blink-3" />
        </svg>
      );

    case 'agent-loop':
      return (
        <svg {...baseProps}>
          <g className="sys-anim-spin">
            <path d="M24 7A17 17 0 0 1 39 16" />
            <path d="M39 32A17 17 0 0 1 9 32" />
            <path d="M9 16A17 17 0 0 1 18 8.2" />
          </g>
          <circle cx="24" cy="24" r="6" className="sys-anim-pulse" />
        </svg>
      );

    case 'rag-pipeline':
      return (
        <svg {...baseProps}>
          <rect x="7" y="10" width="14" height="28" rx="3.5" />
          <path d="M11 18H17M11 24H17M11 30H15" strokeWidth="2.4" />
          <g className="sys-anim-arrow-1">
            <path d="M22 24H29" />
            <path d="M26 20.5L29.5 24L26 27.5" />
          </g>
          <path d="M36.5 14L38.5 21L44 24L38.5 27L36.5 34L34.5 27L29 24L34.5 21L36.5 14Z" strokeWidth="2.2" className="sys-anim-pulse" />
        </svg>
      );

    case 'transformer':
      return (
        <svg {...baseProps}>
          <rect x="8" y="9" width="32" height="7" rx="3" className="sys-anim-blink-1" />
          <rect x="8" y="20.5" width="32" height="7" rx="3" className="sys-anim-blink-2" />
          <rect x="8" y="32" width="32" height="7" rx="3" className="sys-anim-blink-3" />
          <path d="M16 16L32 20.5M32 16L16 20.5M16 27.5L32 32M32 27.5L16 32" strokeWidth="2" />
        </svg>
      );

    case 'dl-layers':
      return (
        <svg {...baseProps}>
          <path d="M12 13L24 19L36 13M12 24L24 19M12 24L24 29M12 35L24 29L36 35M24 19L36 24M24 29L36 24" strokeWidth="1.9" />
          <circle cx="11" cy="13" r="3.4" className="sys-anim-blink-1" />
          <circle cx="11" cy="24" r="3.4" className="sys-anim-blink-1" />
          <circle cx="11" cy="35" r="3.4" className="sys-anim-blink-1" />
          <circle cx="24" cy="19" r="3.6" className="sys-anim-blink-2" />
          <circle cx="24" cy="29" r="3.6" className="sys-anim-blink-2" />
          <circle cx="37" cy="13" r="3.4" className="sys-anim-blink-3" />
          <circle cx="37" cy="24" r="3.4" className="sys-anim-blink-3" />
          <circle cx="37" cy="35" r="3.4" className="sys-anim-blink-3" />
        </svg>
      );

    case 'cv-vision':
      return (
        <svg {...baseProps}>
          <path d="M7 16V10H13M35 10H41V16M41 32V38H35M13 38H7V32" />
          <path d="M11 24C14.5 17 20 15 24 15C28 15 33.5 17 37 24C33.5 31 28 33 24 33C20 33 14.5 31 11 24Z" />
          <circle cx="24" cy="24" r="4" className="sys-anim-pulse" />
        </svg>
      );

    case 'nlp-audio':
      return (
        <svg {...baseProps}>
          <line x1="9" y1="20" x2="9" y2="28" className="sys-anim-bar-1" />
          <line x1="16.5" y1="12" x2="16.5" y2="36" className="sys-anim-bar-2" />
          <line x1="24" y1="8" x2="24" y2="40" className="sys-anim-bar-3" />
          <line x1="31.5" y1="14" x2="31.5" y2="34" className="sys-anim-bar-4" />
          <line x1="39" y1="19" x2="39" y2="29" className="sys-anim-bar-2" />
        </svg>
      );

    case 'embedding':
      return (
        <svg {...baseProps}>
          <path d="M9 9V39H39" />
          <path d="M9 39L32 16" className="sys-anim-dash" />
          <circle cx="33" cy="15" r="3.4" className="sys-anim-pulse" />
          <circle cx="22" cy="18" r="2.2" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="31" cy="28" r="2.2" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
        </svg>
      );

    case 'clustering':
      return (
        <svg {...baseProps}>
          <circle cx="15" cy="17" r="8" strokeDasharray="4 4" strokeWidth="2.2" className="sys-anim-spin" />
          <circle cx="33" cy="31" r="8" strokeDasharray="4 4" strokeWidth="2.2" className="sys-anim-spin" />
          <circle cx="13" cy="15" r="2" fill="currentColor" stroke="none" />
          <circle cx="18" cy="19" r="2" fill="currentColor" stroke="none" />
          <circle cx="31" cy="29" r="2" fill="currentColor" stroke="none" />
          <circle cx="36" cy="33" r="2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'classification':
      return (
        <svg {...baseProps}>
          <line x1="8" y1="38" x2="40" y2="10" className="sys-anim-dash" />
          <circle cx="14" cy="15" r="3.5" className="sys-anim-blink-1" />
          <circle cx="22" cy="11" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="34" cy="33" r="3.5" className="sys-anim-blink-2" />
          <circle cx="26" cy="37" r="2.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'regression':
      return (
        <svg {...baseProps}>
          <path d="M9 9V39H39" />
          <path d="M12 34C18 28 24 22 37 12" className="sys-anim-wave" />
          <circle cx="16" cy="28" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="25" cy="24" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="34" cy="13" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'anomaly-detect':
      return (
        <svg {...baseProps}>
          <path d="M7 28H24L33 13L41 28" />
          <circle cx="33" cy="13" r="6" strokeDasharray="3 3" strokeWidth="2.2" className="sys-anim-pulse" />
          <circle cx="33" cy="13" r="2.4" fill="currentColor" stroke="none" />
        </svg>
      );

    case 'training-loop':
      return (
        <svg {...baseProps}>
          <path d="M9 9V39H39" />
          <path d="M12 14C16 29 22 33 38 35" className="sys-anim-wave" />
          <circle cx="38" cy="35" r="2.8" fill="currentColor" stroke="none" className="sys-anim-pulse" />
        </svg>
      );

    case 'guardrail':
      return (
        <svg {...baseProps}>
          <path d="M24 6L39 12V23C39 32.5 32.5 38.5 24 42C15.5 38.5 9 32.5 9 23V12L24 6Z" />
          <path d="M17.5 24.5L22 29L31 19.5" className="sys-anim-pulse" />
        </svg>
      );

    case 'recsys':
      return (
        <svg {...baseProps}>
          <circle cx="11" cy="24" r="4.5" />
          <path d="M15.5 21L26 12M15.5 24H26M15.5 27L26 36" strokeWidth="2.4" />
          <rect x="27" y="8" width="13" height="7" rx="2.5" className="sys-anim-blink-1" />
          <rect x="27" y="20.5" width="13" height="7" rx="2.5" className="sys-anim-blink-2" />
          <rect x="27" y="33" width="13" height="7" rx="2.5" className="sys-anim-blink-3" />
        </svg>
      );

    case 'eval-xai':
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="24" r="15" />
          <circle cx="24" cy="24" r="9" strokeDasharray="5 4" className="sys-anim-spin" />
          <circle cx="24" cy="24" r="3" fill="currentColor" stroke="none" className="sys-anim-pulse" />
        </svg>
      );

    case 'feature-store':
      return (
        <svg {...baseProps}>
          <rect x="8" y="8" width="13" height="13" rx="3.5" className="sys-anim-blink-1" />
          <rect x="27" y="8" width="13" height="13" rx="3.5" className="sys-anim-blink-2" />
          <rect x="8" y="27" width="13" height="13" rx="3.5" className="sys-anim-blink-3" />
          <rect x="27" y="27" width="13" height="13" rx="3.5" className="sys-anim-pulse" />
        </svg>
      );

    case 'ingestion':
      return (
        <svg {...baseProps}>
          <path d="M9 11L21 20M9 24H21M9 37L21 28" className="sys-anim-arrow-1" />
          <rect x="25" y="13" width="15" height="22" rx="4" />
          <circle cx="32.5" cy="24" r="3" fill="currentColor" stroke="none" className="sys-anim-pulse" />
        </svg>
      );

    case 'preprocess':
      return (
        <svg {...baseProps}>
          <path d="M8 12H40L28 26V38L20 35V26L8 12Z" />
          <circle cx="24" cy="18" r="2.2" fill="currentColor" stroke="none" className="sys-anim-upload" />
        </svg>
      );

    case 'dim-reduce':
      return (
        <svg {...baseProps}>
          <path d="M8 14L20 24L8 34" className="sys-anim-arrow-1" />
          <path d="M40 14L28 24L40 34" className="sys-anim-arrow-2" />
          <circle cx="24" cy="24" r="4" className="sys-anim-pulse" />
        </svg>
      );

    case 'ts-rl':
      return (
        <svg {...baseProps}>
          <path d="M6 26C10 12 16 12 20 26C24 40 30 40 34 26C36 19 39 16 42 16" className="sys-anim-wave" />
          <circle cx="42" cy="16" r="2.6" fill="currentColor" stroke="none" className="sys-anim-pulse" />
        </svg>
      );

    case 'dag-workflow':
      return (
        <svg {...baseProps}>
          <path d="M13 21.5L20.5 14.5" />
          <path d="M13 26.5L20.5 33.5" />
          <path d="M27.5 14.5L35 21.5" />
          <path d="M27.5 33.5L35 26.5" />
          <circle cx="9.5" cy="24" r="4.2" className="sys-anim-pulse" />
          <circle cx="24" cy="12" r="4.2" />
          <circle cx="24" cy="36" r="4.2" />
          <circle cx="38.5" cy="24" r="4.2" className="sys-anim-blink-2" />
        </svg>
      );

    case 'service-discovery':
    default:
      return (
        <svg {...baseProps}>
          <circle cx="24" cy="24" r="15.5" />
          <circle cx="24" cy="24" r="3" fill="currentColor" stroke="none" />
          <g className="sys-anim-spin">
            <path d="M24 24L33 15" />
          </g>
          <circle cx="14" cy="18" r="2" fill="currentColor" stroke="none" className="sys-anim-blink-1" />
          <circle cx="34" cy="30" r="2" fill="currentColor" stroke="none" className="sys-anim-blink-2" />
        </svg>
      );
  }
};
