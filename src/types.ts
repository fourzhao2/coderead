/**
 * 项目类型
 */
export type ProjectType = 'frontend' | 'backend' | 'fullstack' | 'scientific' | 'library';

/**
 * 节点类型
 */
export type NodeType = 'module' | 'class' | 'function' | 'component' | 'api' | 'model' | 'dataset';

/**
 * 依赖关系类型
 */
export type EdgeType = 'import' | 'call' | 'inherit' | 'export';

/**
 * 图节点
 */
export interface GraphNode {
  id: string;
  label: string; // 文件名
  description?: string; // LLM 生成的功能描述
  type: NodeType;
  filePath: string;
  language: string;
  projectType?: ProjectType;
  position?: { x: number; y: number };
  data?: {
    imports: string[];
    exports: string[];
    codeSnippet?: string;
    functions?: string[];
    classes?: string[];
  };
}

/**
 * 图边
 */
export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label?: string;
}

/**
 * 完整图数据
 */
export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  projectType: ProjectType;
  metadata: {
    totalFiles: number;
    analyzedFiles: number;
    languages: string[];
    timestamp: number;
  };
}

/**
 * 依赖关系
 */
export interface Dependency {
  source: string; // 源文件路径
  target: string; // 目标文件/模块名
  type: EdgeType;
  lineNumber?: number;
}

/**
 * 项目检测结果
 */
export interface ProjectDetection {
  type: ProjectType;
  confidence: number;
  features: string[];
}
