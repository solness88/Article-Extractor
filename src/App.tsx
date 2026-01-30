import { useEffect, useState } from 'react';
import TurndownService from 'turndown';
import ReactMarkdown from 'react-markdown';

function App() {
  const [mdContent, setMdContent] = useState('読み込み中...');
  const [title, setTitle] = useState('');

  useEffect(() => {
    const load = async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id) {
          const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_TEXT' });
          if (response) {
            setTitle(response.title || "Untitled");
            if (response.html) {
              const turndownService = new TurndownService({
                headingStyle: 'atx',
                codeBlockStyle: 'fenced'
              });
              turndownService.addRule('no-link', {
                filter: 'a',
                replacement: (content) => content
              });
              const markdown = turndownService.turndown(response.html);
              setMdContent(markdown);
            }
          }
        }
      } catch (e) {
        console.error(e);
        setMdContent('エラーが発生しました');
      }
    };
    load();
  }, []);

  const downloadFile = (format: 'md' | 'txt') => {
    let contentToSave = mdContent;

    // txt形式の場合のみ、Markdown記号を簡易的に除去する
    if (format === 'txt') {
      contentToSave = mdContent
        .replace(/^#+\s+/gm, '')    // 行頭の見出し記号（# ## ###）を削除
        .replace(/\*\*(.*?)\*\*/g, '$1') // 太字（**text**）の記号を削除
        .replace(/\*(.*?)\*/g, '$1')     // 斜体（*text*）の記号を削除
        .replace(/^- /gm, '・ ')     // リストの「- 」を「・ 」に置換（読みやすさのため）
        .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // リンク [text](url) を text だけにする
    }

    // 本文の先頭にタイトルを挿入
    // mdなら見出し記号付き、txtなら記号なしで
    const header = format === 'md' ? `# ${title}\n\n` : `${title}\n${'='.repeat(title.length)}\n\n`;
    const fullContent = `${header}${contentToSave}`;
    
    const safeTitle = title.replace(/[/\\?%*:|"<>]/g, '-');
    const fileName = `${safeTitle}.${format}`;
    
    const blob = new Blob([fullContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ 
      padding: '100px 20px 20px 20px', // ボタンエリアが広くなったので余白を増やしました
      backgroundColor: '#fff', 
      color: '#222', 
      minHeight: '100vh',
      lineHeight: '1.8'
    }}>
      
      {/* 固定ボタンエリア */}
      <div style={{ 
        position: 'fixed', top: 0, left: 0, width: '100%', 
        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
        padding: '15px 0', display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '10px', zIndex: 1000,
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', gap: '15px', width: '90%', justifyContent: 'center' }}>
          {/* Markdown保存ボタン */}
          <button 
            onClick={() => downloadFile('md')}
            style={{
              flex: 1, maxWidth: '200px', padding: '12px',
              backgroundColor: '#007bff', color: '#fff', border: 'none',
              borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
            }}
          >
            保存 (.md)
          </button>

          {/* Text保存ボタン */}
          <button 
            onClick={() => downloadFile('txt')}
            style={{
              flex: 1, maxWidth: '200px', padding: '12px',
              backgroundColor: '#c82333', // テキスト用は少し落ち着いたグレー
              color: '#fff', border: 'none',
              borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
            }}
          >
            保存 (.txt)
          </button>
        </div>
      </div>

      {/* タイトル表示 */}
      {title && (
        <header style={{ marginBottom: '30px', borderBottom: '3px solid #333', paddingBottom: '15px' }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', margin: 0, textAlign: 'center' }}>
            {title}
          </h1>
        </header>
      )}
      
      {/* 本文表示 */}
      <div style={{ 
        fontSize: '1.5rem', 
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        maxWidth: '800px', margin: '0 auto'
      }}>
        <ReactMarkdown>{mdContent}</ReactMarkdown>
      </div>

      <style>{`
        body { background-color: #fcfcfc; margin: 0; }
        h1, h2, h3 { margin-top: 1.5em; margin-bottom: 0.5em; }
        p { margin-bottom: 1.2em; }
      `}</style>
    </div>
  );
}

export default App;