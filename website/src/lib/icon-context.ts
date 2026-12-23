import type { Locale } from './i18n';
import type { IconEntry } from './icons';

type Phrases = [en: string, cn: string, tw: string, ja: string];
const language = { en: 0, 'zh-CN': 1, 'zh-TW': 2, ja: 3 } as const;

const categories: Record<string, Phrases> = {
  ai: ['AI tools and integrations', 'AI 工具与服务集成', 'AI 工具與服務整合', 'AI ツールとサービス連携'],
  appearance: ['theme settings', '主题与外观设置', '主題與外觀設定', 'テーマ設定'],
  communication: ['messages and notifications', '消息与通知', '訊息與通知', 'メッセージと通知'],
  data: ['reports and dashboards', '报表与数据看板', '報表與儀表板', 'レポートとダッシュボード'],
  development: ['developer tools', '开发工具', '開發工具', '開発ツール'],
  editing: ['editing toolbars', '编辑工具栏', '編輯工具列', '編集ツールバー'],
  files: ['file managers', '文件管理器', '檔案管理員', 'ファイル管理'],
  finance: ['payments and calculators', '支付与计算工具', '支付與計算工具', '決済と計算ツール'],
  game: ['game menus and inventories', '游戏菜单与道具栏', '遊戲選單與道具欄', 'ゲームメニューとアイテム欄'],
  holiday: ['Christmas, winter and seasonal themes', '圣诞节、冬日与节日主题', '聖誕節、冬日與節日主題', 'クリスマス・冬・季節イベント'],
  lifestyle: ['daily activity logs', '日常活动记录', '日常活動紀錄', '日々の活動記録'],
  marks: ['labels and saved items', '标签与收藏', '標籤與收藏', 'ラベルとお気に入り'],
  media: ['audio and video players', '音视频播放器', '影音播放器', '音楽・動画プレーヤー'],
  nature: ['weather and outdoor apps', '天气与户外应用', '天氣與戶外應用', '天気・アウトドアアプリ'],
  navigation: ['menus and navigation bars', '菜单与导航栏', '選單與導覽列', 'メニューとナビゲーション'],
  notes: ['text editors and notes', '文本编辑与笔记', '文字編輯與筆記', 'テキスト編集とノート'],
  status: ['status messages', '状态提示', '狀態提示', 'ステータス表示'],
  system: ['device settings', '设备设置', '裝置設定', '端末設定'],
  time: ['schedules and reminders', '日程与提醒', '行程與提醒', '予定とリマインダー'],
  travel: ['route planning and public transit', '路线规划与公共交通', '路線規劃與大眾運輸', '経路検索と公共交通機関'],
  view: ['view controls', '视图控制', '檢視控制', '表示設定'],
};

const examples: Record<string, Phrases> = {
  heart: ['likes and favorites', '喜欢、点赞与收藏', '喜歡、按讚與收藏', 'いいねとお気に入り'],
  home: ['home page links and navigation tabs', '主页入口与底部导航', '首頁入口與底部導覽', 'ホーム画面と下部ナビゲーション'],
  search: ['magnifying glass buttons and search fields', '放大镜按钮与搜索框', '放大鏡按鈕與搜尋框', '虫眼鏡ボタンと検索欄'],
  bookmark: ['saved pages and reading lists', '网页收藏与稍后阅读', '網頁收藏與稍後閱讀', 'ブックマークとリーディングリスト'],
  sun: ['sunny forecasts and light mode', '晴天预报与浅色模式', '晴天預報與淺色模式', '晴れの予報とライトモード'],
  moon: ['night mode and sleep timers', '夜间模式与睡眠定时', '夜間模式與睡眠定時', '夜間モードとスリープタイマー'],
  clock: ['time displays and recent activity', '时间显示与历史记录', '時間顯示與歷史紀錄', '時刻表示と履歴'],
  'alarm-clock': ['wake-up alarms and reminders', '起床闹铃与定时提醒', '起床鬧鈴與定時提醒', '目覚ましと時刻通知'],
  'alarm-clock-off': ['disabled alarms', '已关闭的闹铃', '已關閉的鬧鈴', 'アラームのオフ表示'],
  airplane: ['flight schedules and airplane mode', '航班信息与飞行模式', '航班資訊與飛航模式', 'フライト情報と機内モード'],
  download: ['file downloads and offline access', '文件下载与离线保存', '檔案下載與離線儲存', 'ダウンロードとオフライン保存'],
  copy: ['clipboard actions', '复制到剪贴板', '複製到剪貼簿', 'クリップボードへのコピー'],
  settings: ['preferences and gear buttons', '偏好设置与齿轮按钮', '偏好設定與齒輪按鈕', '環境設定と歯車ボタン'],
  bell: ['notification centers and alerts', '通知中心与消息提醒', '通知中心與訊息提醒', '通知センターとお知らせ'],
};

export function aliases(name: string, locale: Locale) {
  return examples[name.replace(/-filled$/, '')]?.[language[locale]];
}

export function groupContext(group: string, locale: Locale) {
  return categories[group]?.[language[locale]] ?? group;
}

export function readableName(icon: IconEntry) {
  const english = icon.name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
  return /^[a-zA-Z0-9 .+-]+$/.test(icon.label) && icon.label !== icon.name ? icon.label : english;
}
