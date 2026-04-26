# 🌸 Cosmos Petal Worlds

8枚の写真を花弁に表示するフォトフラワーサイト。

## セットアップ

```bash
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## 起動

```bash
python app.py
```

ブラウザで http://localhost:5000 を開く。

## 使い方

1. 8枚の画像を各花弁スロットに選択（プレビューがリアルタイム表示される）
2. 「花を咲かせる」ボタンを押す
3. アップロードした写真が花弁に表示される

画像は `static/uploads/` に保存される。未選択の花弁はプレースホルダー表示。

## ファイル構成

```
.
├── app.py                  # Flask サーバー
├── requirements.txt
├── templates/
│   └── index.html          # アップロードフォーム + 花の表示
└── static/
    └── uploads/            # アップロード画像の保存先
```

## 対応画像形式

PNG / JPEG / GIF / WebP / AVIF（上限 32 MB）
