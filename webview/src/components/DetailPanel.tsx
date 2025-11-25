import React from 'react';
import { GraphNode } from '../types';
import './DetailPanel.css';

interface DetailPanelProps {
  node: GraphNode;
  onClose: () => void;
  onOpenFile: (filePath: string) => void;
}

function DetailPanel({ node, onClose, onOpenFile }: DetailPanelProps) {
  return (
    <div className="detail-panel">
      <div className="panel-header">
        <h3 className="panel-title">📄 {node.label}</h3>
        <button className="close-button" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="panel-content">
        {/* 文件路径 */}
        <div className="info-section">
          <div className="info-label">文件路径</div>
          <div className="info-value file-path" onClick={() => onOpenFile(node.filePath)}>
            {node.filePath}
          </div>
        </div>

        {/* 功能说明 */}
        {node.description && (
          <div className="info-section">
            <div className="info-label">🎯 功能说明</div>
            <div className="info-value">{node.description}</div>
          </div>
        )}

        {/* 语言和类型 */}
        <div className="info-section">
          <div className="info-row">
            <div className="info-item">
              <span className="info-label">语言:</span>
              <span className="info-badge">{node.language}</span>
            </div>
            <div className="info-item">
              <span className="info-label">类型:</span>
              <span className="info-badge">{node.type}</span>
            </div>
          </div>
        </div>

        {/* 依赖模块 */}
        {node.data?.imports && node.data.imports.length > 0 && (
          <div className="info-section">
            <div className="info-label">📦 依赖模块 ({node.data.imports.length})</div>
            <div className="dependency-list">
              {node.data.imports.slice(0, 10).map((imp, idx) => (
                <div key={idx} className="dependency-item">
                  → {imp}
                </div>
              ))}
              {node.data.imports.length > 10 && (
                <div className="dependency-item more">
                  还有 {node.data.imports.length - 10} 个依赖...
                </div>
              )}
            </div>
          </div>
        )}

        {/* 导出内容 */}
        {node.data?.exports && node.data.exports.length > 0 && (
          <div className="info-section">
            <div className="info-label">📤 导出内容 ({node.data.exports.length})</div>
            <div className="dependency-list">
              {node.data.exports.map((exp, idx) => (
                <div key={idx} className="dependency-item">
                  ← {exp}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 代码片段 */}
        {node.data?.codeSnippet && (
          <div className="info-section">
            <div className="info-label">💻 代码片段</div>
            <pre className="code-snippet">
              <code>{node.data.codeSnippet}</code>
            </pre>
          </div>
        )}

        {/* 功能列表 */}
        {node.data?.functions && node.data.functions.length > 0 && (
          <div className="info-section">
            <div className="info-label">⚡ 函数 ({node.data.functions.length})</div>
            <div className="dependency-list">
              {node.data.functions.map((fn, idx) => (
                <div key={idx} className="dependency-item">
                  {fn}()
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 类列表 */}
        {node.data?.classes && node.data.classes.length > 0 && (
          <div className="info-section">
            <div className="info-label">🔷 类 ({node.data.classes.length})</div>
            <div className="dependency-list">
              {node.data.classes.map((cls, idx) => (
                <div key={idx} className="dependency-item">
                  class {cls}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DetailPanel;
