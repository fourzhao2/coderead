/**
 * 与插件后端共享的类型定义
 */

export type ProjectType = 'frontend' | 'backend' | 'fullstack' | 'scientific' | 'library';
export type NodeType = 'module' | 'class' | 'function' | 'component' | 'api' | 'model' | 'dataset';
export type EdgeType = 'import' | 'call' | 'inherit' | 'export';

export interface GraphNode {
  id: string;
  label: string;
  description?: string;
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

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: EdgeType;
  label?: string;
}

// 节点分组（按目录）
export interface NodeGroup {
  id: string;
  label: string;
  nodeIds: string[];
  bounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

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
