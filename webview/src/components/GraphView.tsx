import React, { useMemo, useCallback, useState } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  ConnectionLineType,
  MarkerType,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { GraphData, GraphNode as GraphNodeType, NodeGroup } from '../types';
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

// 分组背景组件 - 作为 ReactFlow 的子组件
function GroupBackgrounds({ groups }: { groups: NodeGroup[] }) {
  const { getViewport } = useReactFlow();
  const viewport = getViewport();

  return (
    <svg
      className="group-backgrounds"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible',
        zIndex: -1,
      }}
    >
      <g transform={`translate(${viewport.x}, ${viewport.y}) scale(${viewport.zoom})`}>
        {groups.map(group => {
          if (!group.bounds) return null;
          return (
            <g key={group.id}>
              <rect
                x={group.bounds.x}
                y={group.bounds.y}
                width={group.bounds.width}
                height={group.bounds.height}
                className="group-rect"
                rx={12}
                ry={12}
              />
              <text
                x={group.bounds.x + 12}
                y={group.bounds.y + 18}
                className="group-label"
              >
                {group.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function GraphViewInner({ graphData, onNodeClick, selectedNodeId }: GraphViewProps) {
  const [groups, setGroups] = useState<NodeGroup[]>([]);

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
    const layoutResult = getLayoutedElements(
      nodes,
      edges,
      graphData.projectType
    );

    // 更新分组信息
    setGroups(layoutResult.groups);

    return {
      initialNodes: layoutResult.nodes,
      initialEdges: layoutResult.edges,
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
      <GroupBackgrounds groups={groups} />
      <Controls />
      <Background color="#aaa" gap={16} />
    </ReactFlow>
  );
}

function GraphView(props: GraphViewProps) {
  return (
    <div className="graph-view">
      <ReactFlowProvider>
        <GraphViewInner {...props} />
      </ReactFlowProvider>
    </div>
  );
}

export default GraphView;
