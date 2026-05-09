# 🌸 Cosmos Petal Worlds

8枚の写真を花弁に表示するフォトフラワーサイト。Claude Vision で Midjourney プロンプトも自動生成できる。

## セットアップ

```bash
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

`.env` ファイルを作成して Anthropic API キーを設定：

```
ANTHROPIC_API_KEY=sk-ant-...
```

## 起動

```bash
python app.py
```

ブラウザで http://localhost:15000 を開く。

## 使い方

1. 8枚の花弁画像 ＋ 1枚の花芯画像をスロットに選択（プレビューがリアルタイム表示）
2. 「花を咲かせる」ボタンを押す
3. 花が表示されたら以下の操作が可能：
   - **📷 コピー** — html2canvas でスクリーンショットをクリップボードにコピー
   - **✨ プロンプト生成** — Claude Vision が各写真を解析し、Midjourney プロンプトを自動生成

## ファイル構成

```
.
├── app.py                  # Flask サーバー
├── requirements.txt
├── .env                    # ANTHROPIC_API_KEY（git 管理外）
├── petal-flower.html       # スタンドアロン版（サーバー不要）
├── templates/
│   └── index.html          # アップロードフォーム + 花の表示
└── static/
    ├── css/
    │   └── style.css       # スタイル
    ├── js/
    │   ├── flower.js       # 花表示画面のJS（プロンプト生成・スクショ）
    │   └── upload.js       # アップロードフォームのJS（圧縮・プレビュー）
    └── uploads/            # アップロード画像の保存先（git 管理外）
```

## 対応画像形式

PNG / JPEG / GIF / WebP / AVIF（上限 200 MB）
