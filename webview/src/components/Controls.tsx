import React from 'react';
import { ProjectType, GraphData } from '../types';
import './Controls.css';

interface ControlsProps {
  projectType: ProjectType;
  metadata: GraphData['metadata'];
}

// 项目类型图标和名称
const projectTypeInfo: Record<ProjectType, { icon: string; name: string }> = {
  frontend: { icon: '🎨', name: '前端项目' },
  backend: { icon: '⚙️', name: '后端项目' },
  fullstack: { icon: '🔄', name: '全栈项目' },
  scientific: { icon: '🔬', name: '科研项目' },
  library: { icon: '📚', name: '库项目' },
};

function Controls({ projectType, metadata }: ControlsProps) {
  const info = projectTypeInfo[projectType];

  return (
    <div className="controls-bar">
      <div className="controls-section">
        <div className="project-type">
          <span className="type-icon">{info.icon}</span>
          <span className="type-name">{info.name}</span>
        </div>
      </div>

      <div className="controls-section stats">
        <div className="stat-item">
          <span className="stat-label">文件:</span>
          <span className="stat-value">{metadata.analyzedFiles} / {metadata.totalFiles}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">语言:</span>
          <span className="stat-value">{metadata.languages.join(', ')}</span>
        </div>
      </div>
    </div>
  );
}

export default Controls;
