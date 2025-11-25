import * as vscode from 'vscode';
import { WebviewProvider } from './webview/provider';
import { ProjectAnalyzer } from './analyzer/projectAnalyzer';

export function activate(context: vscode.ExtensionContext) {
  console.log('Code Visualizer 插件已激活');

  // 创建 Webview Provider
  const webviewProvider = new WebviewProvider(context);

  // 注册命令: 显示代码依赖图
  const showGraphCommand = vscode.commands.registerCommand(
    'codeVisualizer.showGraph',
    async () => {
      // 获取当前工作区
      const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
      if (!workspaceFolder) {
        vscode.window.showErrorMessage('请先打开一个项目文件夹');
        return;
      }

      // 显示加载提示
      await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: '正在分析代码结构...',
          cancellable: false,
        },
        async (progress) => {
          try {
            // 创建分析器
            const analyzer = new ProjectAnalyzer(workspaceFolder.uri.fsPath, context);

            // 分析项目
            progress.report({ message: '扫描文件...' });
            const graphData = await analyzer.analyze();

            // 显示 Webview
            await webviewProvider.show(graphData);

            vscode.window.showInformationMessage(
              `分析完成! 发现 ${graphData.nodes.length} 个模块`
            );
          } catch (error) {
            vscode.window.showErrorMessage(
              `分析失败: ${error instanceof Error ? error.message : String(error)}`
            );
          }
        }
      );
    }
  );

  context.subscriptions.push(showGraphCommand);
}

export function deactivate() {
  console.log('Code Visualizer 插件已停用');
}
