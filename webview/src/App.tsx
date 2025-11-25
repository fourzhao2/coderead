import React, { useState, useEffect, useCallback } from 'react';
import GraphView from './components/GraphView';
import DetailPanel from './components/DetailPanel';
import Controls from './components/Controls';
import { GraphData, GraphNode } from './types';
import './App.css';

// VS Code API
declare const acquireVsCodeApi: () => {
  postMessage: (message: any) => void;
  getState: () => any;
  setState: (state: any) => void;
};

const vscode = acquireVsCodeApi();

function App() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [loading, setLoading] = useState(true);

  // 监听来自插件的消息
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;

      switch (message.type) {
        case 'initGraph':
        case 'updateGraph':
          setGraphData(message.data);
          setLoading(false);
          // 保存状态
          vscode.setState({ graphData: message.data });
          break;
      }
    };

    window.addEventListener('message', handleMessage);

    // 尝试恢复之前的状态
    const previousState = vscode.getState();
    if (previousState?.graphData) {
      setGraphData(previousState.graphData);
      setLoading(false);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleNodeClick = useCallback((node: GraphNode) => {
    setSelectedNode(node);
  }, []);

  const handleOpenFile = useCallback((filePath: string) => {
    vscode.postMessage({
      command: 'openFile',
      filePath,
    });
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedNode(null);
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>正在加载代码依赖图...</p>
      </div>
    );
  }

  if (!graphData) {
    return (
      <div className="error-container">
        <p>未能加载数据,请重试</p>
      </div>
    );
  }

  return (
    <div className="app">
      <Controls projectType={graphData.projectType} metadata={graphData.metadata} />
      <GraphView
        graphData={graphData}
        onNodeClick={handleNodeClick}
        selectedNodeId={selectedNode?.id}
      />
      {selectedNode && (
        <DetailPanel
          node={selectedNode}
          onClose={handleClosePanel}
          onOpenFile={handleOpenFile}
        />
      )}
    </div>
  );
}

export default App;
