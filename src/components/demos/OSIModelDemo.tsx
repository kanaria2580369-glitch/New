import { useState } from 'react'

const OSI_LAYERS = [
  {
    id: 7, name: 'アプリケーション層', eng: 'Application', pdu: 'データ',
    protocols: ['HTTP', 'HTTPS', 'DNS', 'FTP', 'SMTP', 'SSH'],
    desc: 'ユーザーが直接使用するサービスを提供する層。Webブラウザやメールクライアントなどのアプリケーションがこの層で動作します。',
    color: 'bg-green-700', border: 'border-green-500', text: 'text-green-300',
    headerColor: 'bg-green-600',
  },
  {
    id: 6, name: 'プレゼンテーション層', eng: 'Presentation', pdu: 'データ',
    protocols: ['SSL/TLS', 'JPEG', 'MPEG', 'ASCII', 'UTF-8'],
    desc: 'データの形式変換・暗号化・圧縮を行う層。異なるコンピュータ間でデータを正しく解釈できるよう変換します。',
    color: 'bg-lime-700', border: 'border-lime-500', text: 'text-lime-300',
    headerColor: 'bg-lime-600',
  },
  {
    id: 5, name: 'セッション層', eng: 'Session', pdu: 'データ',
    protocols: ['NetBIOS', 'RPC', 'PPTP'],
    desc: '通信セッションの確立・維持・終了を管理する層。複数の通信セッションを識別・制御します。',
    color: 'bg-yellow-700', border: 'border-yellow-500', text: 'text-yellow-300',
    headerColor: 'bg-yellow-600',
  },
  {
    id: 4, name: 'トランスポート層', eng: 'Transport', pdu: 'セグメント (TCP) / データグラム (UDP)',
    protocols: ['TCP', 'UDP'],
    desc: 'エンドツーエンドの信頼性ある通信を提供。TCPはポート番号・シーケンス番号・フロー制御を使って確実な配送を保証します。',
    color: 'bg-blue-700', border: 'border-blue-500', text: 'text-blue-300',
    headerColor: 'bg-blue-600',
  },
  {
    id: 3, name: 'ネットワーク層', eng: 'Network', pdu: 'パケット',
    protocols: ['IP', 'ICMP', 'ARP', 'BGP', 'OSPF'],
    desc: 'IPアドレスを使ったルーティング(経路選択)を行う層。パケットを送信元から宛先まで転送します。',
    color: 'bg-purple-700', border: 'border-purple-500', text: 'text-purple-300',
    headerColor: 'bg-purple-600',
  },
  {
    id: 2, name: 'データリンク層', eng: 'Data Link', pdu: 'フレーム',
    protocols: ['Ethernet', 'Wi-Fi (802.11)', 'PPP', 'ARP'],
    desc: 'MACアドレスを使って同一ネットワーク内のノード間通信を管理。フレームにエラー検出(CRC)を付加します。',
    color: 'bg-orange-700', border: 'border-orange-500', text: 'text-orange-300',
    headerColor: 'bg-orange-600',
  },
  {
    id: 1, name: '物理層', eng: 'Physical', pdu: 'ビット',
    protocols: ['Ethernet (電気信号)', '光ファイバー', 'Wi-Fi (電波)', 'Bluetooth'],
    desc: '0と1のビット列を電気・光・電波などの物理的な信号に変換して伝送します。ケーブルや無線など実際の伝送媒体を扱います。',
    color: 'bg-gray-700', border: 'border-gray-500', text: 'text-gray-300',
    headerColor: 'bg-gray-600',
  },
]

type Mode = 'idle' | 'encap' | 'decap'

export default function OSIModelDemo() {
  const [selected, setSelected] = useState<number | null>(null)
  const [encapStep, setEncapStep] = useState(0)
  const [mode, setMode] = useState<Mode>('idle')

  const startEncap = () => {
    setMode('encap')
    setEncapStep(0)
    setSelected(null)
  }

  const startDecap = () => {
    setMode('decap')
    setEncapStep(7)
    setSelected(null)
  }

  const next = () => {
    if (mode === 'encap') {
      if (encapStep < 7) setEncapStep(s => s + 1)
      else setMode('idle')
    } else if (mode === 'decap') {
      if (encapStep > 0) setEncapStep(s => s - 1)
      else setMode('idle')
    }
  }

  const selectedLayer = OSI_LAYERS.find(l => l.id === selected)

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">🔗 OSI / TCP-IPモデル</h1>
      <p className="text-gray-400 mb-8">ネットワーク通信の7層構造。各層をクリックして詳細を確認し、カプセル化アニメーションで仕組みを学ぼう。</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Layer Stack */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">OSI 7層モデル</h2>
          <div className="space-y-1">
            {OSI_LAYERS.map(layer => {
              const isActive = mode !== 'idle' && (
                mode === 'encap' ? layer.id >= (7 - encapStep + 1) : layer.id <= encapStep
              )
              return (
                <button
                  key={layer.id}
                  onClick={() => { setSelected(selected === layer.id ? null : layer.id); setMode('idle') }}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all duration-300 ${
                    selected === layer.id
                      ? `${layer.color} ${layer.border} shadow-lg scale-[1.02]`
                      : isActive
                      ? `${layer.color} ${layer.border} opacity-100`
                      : `bg-gray-800 border-gray-700 hover:bg-gray-750`
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-bold rounded px-1.5 py-0.5 ${layer.color}`}>
                        L{layer.id}
                      </span>
                      <div>
                        <div className={`font-medium ${selected === layer.id ? 'text-white' : 'text-gray-200'}`}>
                          {layer.name}
                        </div>
                        <div className="text-xs text-gray-400">{layer.eng}</div>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded ${layer.text} bg-black/30`}>
                      {layer.pdu.split(' ')[0]}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Controls */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={startEncap}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              ↓ カプセル化を見る
            </button>
            <button
              onClick={startDecap}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
            >
              ↑ デカプセル化を見る
            </button>
          </div>

          {mode !== 'idle' && (
            <div className="mt-4 p-4 bg-gray-800 rounded-lg">
              <div className="text-sm text-gray-300 mb-3">
                {mode === 'encap'
                  ? `送信側: L${7} → L${7 - encapStep} まで処理完了`
                  : `受信側: L1 → L${encapStep} まで処理完了`}
              </div>
              <button
                onClick={next}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 rounded-lg transition-colors"
              >
                {mode === 'encap'
                  ? encapStep < 7 ? `次へ: L${7 - encapStep - 1}で処理` : 'リセット'
                  : encapStep > 0 ? `次へ: L${encapStep - 1}で処理` : 'リセット'}
              </button>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div>
          {selectedLayer ? (
            <div className={`rounded-xl border ${selectedLayer.border} ${selectedLayer.color} p-6`}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold text-white">L{selectedLayer.id}</span>
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedLayer.name}</h3>
                  <p className="text-sm opacity-75 text-white">{selectedLayer.eng} Layer</p>
                </div>
              </div>
              <div className="mb-4">
                <div className="text-xs font-semibold uppercase tracking-wider opacity-75 text-white mb-1">PDU (データ単位)</div>
                <div className="text-white font-medium">{selectedLayer.pdu}</div>
              </div>
              <div className="mb-4">
                <div className="text-xs font-semibold uppercase tracking-wider opacity-75 text-white mb-1">説明</div>
                <p className="text-sm text-white leading-relaxed">{selectedLayer.desc}</p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider opacity-75 text-white mb-2">主なプロトコル・技術</div>
                <div className="flex flex-wrap gap-2">
                  {selectedLayer.protocols.map(p => (
                    <span key={p} className="text-xs bg-black/30 text-white px-2 py-1 rounded-full">{p}</span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Packet visualization during animation */}
              {mode !== 'idle' && (
                <div>
                  <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    {mode === 'encap' ? 'カプセル化の様子' : 'デカプセル化の様子'}
                  </h2>
                  <div className="bg-gray-800 rounded-xl p-4 space-y-2">
                    {mode === 'encap' ? (
                      [...OSI_LAYERS].map((layer, idx) => {
                        const isAdded = encapStep >= idx + 1
                        return isAdded ? (
                          <div
                            key={layer.id}
                            className={`${layer.headerColor} rounded px-3 py-2 text-white text-sm font-mono transition-all duration-500`}
                            style={{ opacity: isAdded ? 1 : 0 }}
                          >
                            {idx === 0 ? '📦 データ (元のペイロード)' : `[L${layer.id} ヘッダ: ${layer.eng}]`}
                          </div>
                        ) : null
                      })
                    ) : (
                      [...OSI_LAYERS].map((layer, idx) => {
                        const isPresent = encapStep > idx
                        return isPresent ? (
                          <div
                            key={layer.id}
                            className={`${layer.headerColor} rounded px-3 py-2 text-white text-sm font-mono`}
                          >
                            {idx === 0 ? '📦 データ (元のペイロード)' : `[L${layer.id} ヘッダ: ${layer.eng}]`}
                          </div>
                        ) : null
                      })
                    )}
                  </div>
                </div>
              )}

              {mode === 'idle' && (
                <div className="bg-gray-800 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-3">👈</div>
                  <p className="text-gray-400">左の層をクリックして詳細を確認するか、カプセル化アニメーションを開始してください。</p>

                  {/* TCP/IP comparison */}
                  <div className="mt-6 text-left">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3">TCP/IPモデルとの対応</h3>
                    <div className="space-y-1 text-xs">
                      {[
                        { tcpip: 'アプリケーション層', osi: 'L7 + L6 + L5', color: 'bg-green-800' },
                        { tcpip: 'トランスポート層', osi: 'L4', color: 'bg-blue-800' },
                        { tcpip: 'インターネット層', osi: 'L3', color: 'bg-purple-800' },
                        { tcpip: 'ネットワークアクセス層', osi: 'L2 + L1', color: 'bg-orange-800' },
                      ].map(row => (
                        <div key={row.tcpip} className={`${row.color} rounded flex items-center justify-between px-3 py-2`}>
                          <span className="text-white font-medium">{row.tcpip}</span>
                          <span className="text-gray-300">← {row.osi}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
