import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { GraphData, GraphNode as GraphNodeType } from '../types';
import { getLayoutedElements } from '../utils/layout';
import CustomNode from './NodeTypes';
import './GraphView.css';

interface GraphViewProps {
  graphData: GraphData;
  onNodeClick: (node: GraphNodeType) => void;
  selectedNodeId?: string;
}

const nodeTypes = {
  custom: CustomNode,
};

function GraphView({ graphData, onNodeClick, selectedNodeId }: GraphViewProps) {
  // 转换为 ReactFlow 格式并应用布局
  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = graphData.nodes.map((node) => ({
      id: node.id,
      type: 'custom',
      data: {
        ...node,
        isSelected: node.id === selectedNodeId,
      },
      position: node.position || { x: 0, y: 0 },
    }));

    const edges: Edge[] = graphData.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: ConnectionLineType.SmoothStep,
      animated: edge.type === 'import',
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
      },
      label: edge.label,
      style: {
        stroke: edge.type === 'import' ? '#3b82f6' : '#94a3b8',
        strokeWidth: 2,
      },
    }));

    // 应用自动布局
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      nodes,
      edges,
      graphData.projectType
    );

    return {
      initialNodes: layoutedNodes,
      initialEdges: layoutedEdges,
    };
  }, [graphData, selectedNodeId]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // 更新节点数据 (当 selectedNodeId 变化时)
  React.useEffect(() => {
    setNodes((nds) =>
      nds.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isSelected: node.id === selectedNodeId,
        },
      }))
    );
  }, [selectedNodeId, setNodes]);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      const graphNode = graphData.nodes.find((n) => n.id === node.id);
      if (graphNode) {
        onNodeClick(graphNode);
      }
    },
    [graphData.nodes, onNodeClick]
  );

  return (
    <div className="graph-view">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.1}
        maxZoom={2}
        defaultEdgeOptions={{
          type: ConnectionLineType.SmoothStep,
        }}
      >
        <Controls />
        <Background color="#aaa" gap={16} />
      </ReactFlow>
    </div>
  );
}

export default GraphView;
