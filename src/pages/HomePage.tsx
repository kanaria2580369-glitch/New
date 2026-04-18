import { Link } from 'react-router-dom'

const MODULES = [
  {
    path: '/osi',
    title: 'OSI / TCP-IPモデル',
    icon: '🔗',
    description: 'ネットワーク通信の7層構造を視覚化。パケットがどのようにカプセル化・デカプセル化されるかをアニメーションで学ぶ。',
    color: 'from-blue-900 to-blue-800',
    border: 'border-blue-700',
  },
  {
    path: '/dns',
    title: 'DNS解決',
    icon: '🌐',
    description: 'ドメイン名がIPアドレスに変換される仕組みを段階的なアニメーションで体験。リゾルバ・ルートサーバ・TLD・権威サーバの連携を可視化。',
    color: 'from-green-900 to-green-800',
    border: 'border-green-700',
  },
  {
    path: '/tcp',
    title: 'TCP 3ウェイハンドシェイク',
    icon: '🤝',
    description: 'TCPコネクション確立の3段階(SYN→SYN-ACK→ACK)をアニメーションで確認。フラグやシーケンス番号の変化も追跡できる。',
    color: 'from-purple-900 to-purple-800',
    border: 'border-purple-700',
  },
  {
    path: '/subnet',
    title: 'IPアドレス / サブネット',
    icon: '📐',
    description: 'IPアドレスを入力するとビットレベルで分解・表示。ネットワーク部とホスト部の境界、サブネットマスク、使用可能ホスト数を即座に計算。',
    color: 'from-orange-900 to-orange-800',
    border: 'border-orange-700',
  },
  {
    path: '/http',
    title: 'HTTP リクエスト / レスポンス',
    icon: '📡',
    description: 'HTTPリクエストを組み立ててサーバに送信。メソッド・ヘッダー・ボディの役割と、レスポンスのステータスコードの意味を実践的に学ぶ。',
    color: 'from-teal-900 to-teal-800',
    border: 'border-teal-700',
  },
  {
    path: '/routing',
    title: 'パケット転送 / ルーティング',
    icon: '🗺️',
    description: 'ネットワークトポロジ上でパケットがルータを経由して転送される様子をアニメーションで確認。ルーティングテーブルの読み方も学べる。',
    color: 'from-red-900 to-red-800',
    border: 'border-red-700',
  },
]

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-white mb-4">
          ネットワーク学習アプリ
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          インタラクティブなデモンストレーションを通して、ネットワークの仕組みを実践的に学びましょう。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MODULES.map(mod => (
          <Link
            key={mod.path}
            to={mod.path}
            className={`group block rounded-xl bg-gradient-to-br ${mod.color} border ${mod.border} p-6 hover:scale-[1.02] transition-transform duration-200`}
          >
            <div className="text-4xl mb-3">{mod.icon}</div>
            <h2 className="text-xl font-semibold text-white mb-2 group-hover:text-blue-200 transition-colors">
              {mod.title}
            </h2>
            <p className="text-gray-300 text-sm leading-relaxed">
              {mod.description}
            </p>
            <div className="mt-4 text-xs text-blue-300 font-medium group-hover:underline">
              学習を開始 →
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
