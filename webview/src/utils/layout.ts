import dagre from 'dagre';
import { Node, Edge } from 'reactflow';
import { ProjectType } from '../types';

const nodeWidth = 200;
const nodeHeight = 80;

export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  projectType: ProjectType
) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // 根据项目类型设置不同的布局方向
  let rankdir = 'TB'; // Top to Bottom (默认)

  switch (projectType) {
    case 'frontend':
      rankdir = 'TB'; // 组件层级从上到下
      break;
    case 'backend':
      rankdir = 'LR'; // API 路由从左到右
      break;
    case 'scientific':
      rankdir = 'LR'; // 数据流从左到右
      break;
    case 'fullstack':
      rankdir = 'TB';
      break;
    default:
      rankdir = 'TB';
  }

  dagreGraph.setGraph({
    rankdir,
    nodesep: 100,
    ranksep: 150,
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
