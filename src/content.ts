import { Readability } from '@mozilla/readability';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_TEXT') {
    try {
      // 1. 文字列化してクリーンなDOMを作成
      const docStr = document.documentElement.outerHTML;
      const parser = new DOMParser();
      const doc = parser.parseFromString(docStr, 'text/html');

      // 2. 画像(img)と動画(video, iframe)を物理的に削除
      const removals = doc.querySelectorAll('img, video, iframe, figure, noscript, svg');
      removals.forEach(el => el.remove());

      // 3. Readabilityで解析
      const reader = new Readability(doc);
      const article = reader.parse();

      if (article) {
        sendResponse({ 
          // 画像が消えた状態のHTML
          html: article.content, 
          // article.titleが取れなければdocument.titleを予備にする
          title: article.title || document.title 
        });
      }
    } catch (e) {
      console.error("Extraction error:", e);
      sendResponse({ html: "抽出失敗", title: "Error" });
    }
  }
  return true; 
});