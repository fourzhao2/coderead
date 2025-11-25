import React from 'react';
import { Handle, Position } from 'reactflow';
import { GraphNode, NodeType, ProjectType } from '../types';
import './NodeTypes.css';

interface CustomNodeProps {
  data: GraphNode & { isSelected?: boolean; isEntry?: boolean };
}

// 根据节点类型和项目类型获取图标和颜色
function getNodeStyle(type: NodeType, projectType?: ProjectType, isEntry?: boolean) {
  // 入口节点特殊样式
  if (isEntry) {
    return {
      icon: '🚀',
      bgColor: '#fef3c7',
      borderColor: '#f59e0b',
    };
  }

  const baseStyle = {
    icon: '📄',
    bgColor: '#f3f4f6',
    borderColor: '#9ca3af',
  };

  // 科研项目特殊标记
  if (projectType === 'scientific') {
    if (type === 'model') {
      return { icon: '🧠', bgColor: '#ede9fe', borderColor: '#a78bfa' };
    }
    if (type === 'dataset') {
      return { icon: '📊', bgColor: '#dbeafe', borderColor: '#60a5fa' };
    }
    if (type === 'module' && baseStyle) {
      return { icon: '🔬', bgColor: '#fef3c7', borderColor: '#fbbf24' };
    }
  }

  // 前端组件
  if (type === 'component') {
    return { icon: '🎨', bgColor: '#dbeafe', borderColor: '#3b82f6' };
  }

  // 后端 API
  if (type === 'api') {
    return { icon: '⚙️', bgColor: '#d1fae5', borderColor: '#10b981' };
  }

  // 类
  if (type === 'class') {
    return { icon: '🔷', bgColor: '#fef3c7', borderColor: '#f59e0b' };
  }

  // 函数
  if (type === 'function') {
    return { icon: '⚡', bgColor: '#fce7f3', borderColor: '#ec4899' };
  }

  return baseStyle;
}

function CustomNode({ data }: CustomNodeProps) {
  const style = getNodeStyle(data.type, data.projectType, data.isEntry);
  const isEntry = data.isEntry;

  return (
    <div
      className={`custom-node ${data.isSelected ? 'selected' : ''} ${isEntry ? 'entry-node' : ''}`}
      style={{
        backgroundColor: style.bgColor,
        borderColor: style.borderColor,
      }}
    >
      <Handle type="target" position={Position.Top} className="handle" />

      <div className="node-content">
        <div className="node-icon">{style.icon}</div>
        <div className="node-info">
          <div className="node-label" title={data.label}>
            {data.label}
          </div>
          {data.description && (
            <div className="node-description" title={data.description}>
              {data.description}
            </div>
          )}
        </div>
      </div>

      <Handle type="source" position={Position.Bottom} className="handle" />
    </div>
  );
}

export default CustomNode;
