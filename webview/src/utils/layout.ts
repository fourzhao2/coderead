import dagre from 'dagre';
import { Node, Edge } from 'reactflow';
import { ProjectType, NodeGroup } from '../types';

const nodeWidth = 200;
const nodeHeight = 80;
const groupPadding = 40;

// 入口文件模式识别
const ENTRY_PATTERNS = [
  /^index\.(ts|js|tsx|jsx|mjs)$/i,
  /^main\.(ts|js|tsx|jsx|mjs)$/i,
  /^app\.(ts|js|tsx|jsx|mjs)$/i,
  /^server\.(ts|js|tsx|jsx|mjs)$/i,
  /^extension\.(ts|js)$/i,
];

// 判断是否为入口文件
export function isEntryFile(fileName: string): boolean {
  return ENTRY_PATTERNS.some(pattern => pattern.test(fileName));
}

// 从文件路径获取文件名
function getFileName(filePath: string): string {
  const parts = filePath.replace(/\\/g, '/').split('/');
  return parts[parts.length - 1] || '';
}

// 按二级目录分组节点
export function groupNodesByDirectory(nodes: Node[]): NodeGroup[] {
  const groups = new Map<string, string[]>();

  nodes.forEach(node => {
    const filePath = node.data?.filePath || node.id;
    const normalizedPath = filePath.replace(/\\/g, '/');
    const parts = normalizedPath.split('/');

    // 获取二级目录名（如 src/analyzer -> analyzer）
    let groupKey = 'root';
    if (parts.length >= 2) {
      // 找到 src 后的第一个目录
      const srcIndex = parts.findIndex((p: string) => p === 'src');
      if (srcIndex !== -1 && parts[srcIndex + 1]) {
        groupKey = parts[srcIndex + 1];
      } else if (parts.length >= 2) {
        // 没有 src，取倒数第二个目录
        groupKey = parts[parts.length - 2];
      }
    }

    if (!groups.has(groupKey)) {
      groups.set(groupKey, []);
    }
    groups.get(groupKey)!.push(node.id);
  });

  // 过滤掉只有一个节点的分组
  const result: NodeGroup[] = [];
  groups.forEach((nodeIds, dir) => {
    if (nodeIds.length > 1) {
      result.push({
        id: `group-${dir}`,
        label: dir,
        nodeIds: nodeIds,
      });
    }
  });

  return result;
}

// 计算节点入度（被依赖次数）
function calculateInDegree(edges: Edge[]): Map<string, number> {
  const inDegree = new Map<string, number>();
  edges.forEach(edge => {
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  });
  return inDegree;
}

export interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
  groups: NodeGroup[];
}

export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  projectType: ProjectType
): LayoutResult {
  const dagreGraph = new dagre.graphlib.Graph({ compound: true });
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // 根据项目类型设置不同的布局方向
  let rankdir = 'TB';

  switch (projectType) {
    case 'frontend':
      rankdir = 'TB';
      break;
    case 'backend':
      rankdir = 'LR';
      break;
    case 'scientific':
      rankdir = 'LR';
      break;
    case 'fullstack':
      rankdir = 'TB';
      break;
    default:
      rankdir = 'TB';
  }

  dagreGraph.setGraph({
    rankdir,
    nodesep: 80,
    ranksep: 120,
    marginx: 50,
    marginy: 50,
    acyclicer: 'greedy',
    ranker: 'network-simplex',
    align: 'UL',
  });

  // 计算入度
  const inDegree = calculateInDegree(edges);

  // 分组
  const groups = groupNodesByDirectory(nodes);

  // 设置分组节点
  groups.forEach(group => {
    dagreGraph.setNode(group.id, {
      label: group.label,
      clusterLabelPos: 'top',
    });
  });

  // 创建节点ID到分组的映射
  const nodeToGroup = new Map<string, string>();
  groups.forEach(group => {
    group.nodeIds.forEach(nodeId => {
      nodeToGroup.set(nodeId, group.id);
    });
  });

  // 添加节点，标记入口节点
  nodes.forEach((node) => {
    const fileName = getFileName(node.data?.filePath || node.id);
    const isEntry = isEntryFile(fileName);
    const nodeInDegree = inDegree.get(node.id) || 0;

    // 入口节点或入度为0的节点设置更高的rank优先级
    const rank = (isEntry || nodeInDegree === 0) ? 0 : undefined;

    dagreGraph.setNode(node.id, {
      width: nodeWidth,
      height: nodeHeight,
      rank,
    });

    // 设置节点的父分组
    const groupId = nodeToGroup.get(node.id);
    if (groupId) {
      dagreGraph.setParent(node.id, groupId);
    }
  });

  // 添加边，设置权重
  edges.forEach((edge) => {
    const sourceFileName = getFileName(
      nodes.find(n => n.id === edge.source)?.data?.filePath || edge.source
    );
    // 从入口节点出发的边权重更高
    const weight = isEntryFile(sourceFileName) ? 2 : 1;
    dagreGraph.setEdge(edge.source, edge.target, { weight });
  });

  dagre.layout(dagreGraph);

  // 标记入口节点
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    const fileName = getFileName(node.data?.filePath || node.id);
    const isEntry = isEntryFile(fileName);
    const nodeInDegree = inDegree.get(node.id) || 0;

    return {
      ...node,
      data: {
        ...node.data,
        isEntry: isEntry || nodeInDegree === 0,
      },
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  // 计算分组边界
  const layoutedGroups = groups.map(group => {
    const groupNodes = layoutedNodes.filter(n => group.nodeIds.includes(n.id));
    if (groupNodes.length === 0) {
      return { ...group, bounds: undefined };
    }

    const minX = Math.min(...groupNodes.map(n => n.position.x)) - groupPadding;
    const minY = Math.min(...groupNodes.map(n => n.position.y)) - groupPadding - 20; // 额外空间给标题
    const maxX = Math.max(...groupNodes.map(n => n.position.x + nodeWidth)) + groupPadding;
    const maxY = Math.max(...groupNodes.map(n => n.position.y + nodeHeight)) + groupPadding;

    return {
      ...group,
      bounds: {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
      },
    };
  });

  return { nodes: layoutedNodes, edges, groups: layoutedGroups };
}
