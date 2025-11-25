import * as vscode from 'vscode';
import * as path from 'path';
import { GraphData } from '../types';

export class WebviewProvider {
  private panel: vscode.WebviewPanel | undefined;
  private context: vscode.ExtensionContext;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  async show(graphData: GraphData) {
    if (this.panel) {
      // 如果已有面板,更新数据
      this.panel.reveal(vscode.ViewColumn.One);
      this.panel.webview.postMessage({ type: 'updateGraph', data: graphData });
      return;
    }

    // 创建新面板
    this.panel = vscode.window.createWebviewPanel(
      'codeVisualizer',
      'Code Dependency Graph',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [
          vscode.Uri.file(path.join(this.context.extensionPath, 'dist')),
        ],
      }
    );

    // 设置 HTML 内容
    this.panel.webview.html = this.getWebviewContent(this.panel.webview);

    // 监听面板关闭
    this.panel.onDidDispose(() => {
      this.panel = undefined;
    });

    // 监听来自 Webview 的消息
    this.panel.webview.onDidReceiveMessage(async (message) => {
      await this.handleMessage(message);
    });

    // 发送初始数据
    setTimeout(() => {
      this.panel?.webview.postMessage({ type: 'initGraph', data: graphData });
    }, 100);
  }

  private async handleMessage(message: any) {
    switch (message.command) {
      case 'openFile':
        // 打开文件
        const uri = vscode.Uri.file(message.filePath);
        const doc = await vscode.workspace.openTextDocument(uri);
        await vscode.window.showTextDocument(doc);
        break;

      case 'analyzeWithLLM':
        // TODO: LLM 分析
        console.log('LLM 分析请求:', message.data);
        break;
    }
  }

  private getWebviewContent(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'dist', 'webview.js'))
    );

    const styleUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'dist', 'webview.css'))
    );

    // 生成 nonce 用于 CSP
    const nonce = this.getNonce();

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    style-src ${webview.cspSource} 'unsafe-inline';
    script-src 'nonce-${nonce}';
    img-src ${webview.cspSource} data:;
    font-src ${webview.cspSource};
  ">
  <link href="${styleUri}" rel="stylesheet">
  <title>Code Dependency Graph</title>
</head>
<body>
  <div id="root"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  private getNonce(): string {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
      text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
  }
}
