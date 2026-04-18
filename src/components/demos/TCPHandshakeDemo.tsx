import { useState, useRef } from 'react'

type ConnState = 'CLOSED' | 'LISTEN' | 'SYN_SENT' | 'SYN_RECEIVED' | 'ESTABLISHED' | 'FIN_WAIT_1' | 'FIN_WAIT_2' | 'TIME_WAIT' | 'CLOSE_WAIT' | 'LAST_ACK'

interface PacketInfo {
  flags: { SYN: boolean; ACK: boolean; FIN: boolean; RST: boolean }
  seq: number
  ack: number
  desc: string
}

const HANDSHAKE_STEPS = [
  {
    packet: { flags: { SYN: true, ACK: false, FIN: false, RST: false }, seq: 0, ack: 0, desc: 'SYN' } as PacketInfo,
    direction: 'toServer' as const,
    clientState: 'SYN_SENT' as ConnState,
    serverState: 'LISTEN' as ConnState,
    desc: 'クライアントがSYNフラグを立てたセグメントを送信。SEQ=0(初期シーケンス番号)。「接続を開始したい」という要求です。',
    label: 'SYN → (接続要求)',
  },
  {
    packet: { flags: { SYN: true, ACK: true, FIN: false, RST: false }, seq: 0, ack: 1, desc: 'SYN-ACK' } as PacketInfo,
    direction: 'toClient' as const,
    clientState: 'SYN_SENT' as ConnState,
    serverState: 'SYN_RECEIVED' as ConnState,
    desc: 'サーバはSYN+ACKで応答。ACK=1でクライアントのSYNを確認応答。自身のSEQ=0を提示。「接続を受け入れる、こちらも同期したい」という意味。',
    label: '← SYN-ACK (受け入れ + 同期)',
  },
  {
    packet: { flags: { SYN: false, ACK: true, FIN: false, RST: false }, seq: 1, ack: 1, desc: 'ACK' } as PacketInfo,
    direction: 'toServer' as const,
    clientState: 'ESTABLISHED' as ConnState,
    serverState: 'ESTABLISHED' as ConnState,
    desc: 'クライアントがACKを送信してサーバのSYN-ACKを確認。これでコネクションが確立(ESTABLISHED)。データの送受信が可能になります。',
    label: 'ACK → (接続確立)',
  },
]

const FIN_STEPS = [
  {
    direction: 'toServer' as const, label: 'FIN → (切断要求)',
    clientState: 'FIN_WAIT_1' as ConnState, serverState: 'ESTABLISHED' as ConnState,
    desc: 'クライアントがFINを送信。「送信データは以上です」という意思表示。クライアント→サーバ方向の通信が終了。',
  },
  {
    direction: 'toClient' as const, label: '← ACK (受け取り確認)',
    clientState: 'FIN_WAIT_2' as ConnState, serverState: 'CLOSE_WAIT' as ConnState,
    desc: 'サーバがFINのACKを返す。サーバはまだデータを送信できる(半二重クローズ)。',
  },
  {
    direction: 'toClient' as const, label: '← FIN (サーバも終了)',
    clientState: 'FIN_WAIT_2' as ConnState, serverState: 'LAST_ACK' as ConnState,
    desc: 'サーバもFINを送信。サーバ→クライアント方向の通信終了。',
  },
  {
    direction: 'toServer' as const, label: 'ACK → (最終確認)',
    clientState: 'TIME_WAIT' as ConnState, serverState: 'CLOSED' as ConnState,
    desc: 'クライアントが最後のACKを返す。クライアントはTIME_WAIT状態で2MSL待機後にCLOSEDへ。',
  },
]

const STATE_COLORS: Record<ConnState, string> = {
  CLOSED: 'bg-gray-700 text-gray-300',
  LISTEN: 'bg-blue-900 text-blue-300',
  SYN_SENT: 'bg-yellow-800 text-yellow-300',
  SYN_RECEIVED: 'bg-orange-800 text-orange-300',
  ESTABLISHED: 'bg-green-800 text-green-300',
  FIN_WAIT_1: 'bg-purple-900 text-purple-300',
  FIN_WAIT_2: 'bg-purple-800 text-purple-300',
  TIME_WAIT: 'bg-indigo-800 text-indigo-300',
  CLOSE_WAIT: 'bg-orange-900 text-orange-300',
  LAST_ACK: 'bg-red-900 text-red-300',
}

const TCP_FLAGS = ['URG', 'ACK', 'PSH', 'RST', 'SYN', 'FIN'] as const

export default function TCPHandshakeDemo() {
  const [phase, setPhase] = useState<'idle' | 'handshake' | 'data' | 'teardown'>('idle')
  const [step, setStep] = useState(-1)
  const [showFin, setShowFin] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clientState: ConnState = step < 0 ? 'CLOSED' : step < 3 ? HANDSHAKE_STEPS[step].clientState : 'ESTABLISHED'
  const serverState: ConnState = step < 0 ? 'LISTEN' : step < 3 ? HANDSHAKE_STEPS[step].serverState : 'ESTABLISHED'

  const currentPacket = step >= 0 && step < 3 ? HANDSHAKE_STEPS[step] : null

  const start = () => {
    setPhase('handshake')
    setStep(0)
    setShowFin(false)
  }

  const next = () => {
    if (step < 2) setStep(s => s + 1)
    else { setPhase('data'); setStep(3) }
  }

  const autoPlay = () => {
    setPhase('handshake')
    setStep(0)
    let s = 0
    const advance = () => {
      s++
      if (s > 2) { setPhase('data'); setStep(3); return }
      setStep(s)
      timerRef.current = setTimeout(advance, 1800)
    }
    timerRef.current = setTimeout(advance, 1800)
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">🤝 TCP 3ウェイハンドシェイク</h1>
      <p className="text-gray-400 mb-8">TCPコネクションの確立プロセス。SYN → SYN-ACK → ACK の3ステップを体験しましょう。</p>

      {/* Main visualization */}
      <div className="bg-gray-900 rounded-xl p-6 mb-6">
        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Client */}
          <div className={`rounded-xl border-2 p-4 text-center transition-all duration-500 ${
            clientState === 'ESTABLISHED' ? 'bg-green-900 border-green-600' : 'bg-blue-900 border-blue-600'
          }`}>
            <div className="text-3xl mb-2">💻</div>
            <div className="text-white font-bold text-sm">クライアント</div>
            <div className="text-gray-300 text-xs mt-1">192.168.1.100:54321</div>
            <div className={`mt-2 text-xs px-2 py-1 rounded-full font-mono ${STATE_COLORS[clientState]}`}>
              {clientState}
            </div>
          </div>

          {/* Packet animation area */}
          <div className="flex flex-col items-center justify-center gap-3 min-h-[120px]">
            {currentPacket && (
              <div className={`w-full rounded-lg p-3 text-center text-sm font-medium transition-all duration-500 ${
                currentPacket.direction === 'toServer'
                  ? 'bg-blue-800 border border-blue-600 text-blue-200'
                  : 'bg-orange-800 border border-orange-600 text-orange-200'
              }`}>
                <div className="text-lg mb-1">
                  {currentPacket.direction === 'toServer' ? '→' : '←'}
                </div>
                <div className="font-bold">{currentPacket.packet.desc}</div>
                <div className="text-xs mt-1 opacity-75">
                  SEQ={currentPacket.packet.seq} ACK={currentPacket.packet.ack}
                </div>
              </div>
            )}
            {phase === 'data' && (
              <div className="text-green-400 text-xs text-center font-medium animate-pulse">
                ✅ 接続確立<br />データ送受信可能
              </div>
            )}
            {phase === 'idle' && (
              <div className="text-gray-600 text-xs text-center">通信なし</div>
            )}
          </div>

          {/* Server */}
          <div className={`rounded-xl border-2 p-4 text-center transition-all duration-500 ${
            serverState === 'ESTABLISHED' ? 'bg-green-900 border-green-600' : 'bg-purple-900 border-purple-600'
          }`}>
            <div className="text-3xl mb-2">🖥️</div>
            <div className="text-white font-bold text-sm">サーバ</div>
            <div className="text-gray-300 text-xs mt-1">93.184.216.34:80</div>
            <div className={`mt-2 text-xs px-2 py-1 rounded-full font-mono ${STATE_COLORS[serverState]}`}>
              {serverState}
            </div>
          </div>
        </div>

        {/* TCP Flags display */}
        {currentPacket && (
          <div className="mb-4">
            <div className="text-xs text-gray-400 mb-2">TCPフラグ:</div>
            <div className="flex gap-2">
              {TCP_FLAGS.map(flag => {
                const isSet = currentPacket.packet.flags[flag as keyof typeof currentPacket.packet.flags] === true
                return (
                  <div
                    key={flag}
                    className={`text-xs px-2 py-1 rounded font-mono font-bold transition-all ${
                      isSet ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-600'
                    }`}
                  >
                    {flag}={isSet ? '1' : '0'}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Step indicators */}
        {(phase === 'handshake' || phase === 'data') && (
          <div className="flex gap-2">
            {HANDSHAKE_STEPS.map((s, i) => (
              <div
                key={i}
                className={`flex-1 rounded-lg px-3 py-2 text-center text-xs transition-all duration-300 ${
                  i < step ? 'bg-green-800 text-green-300' :
                  i === step ? 'bg-blue-700 text-white font-bold' :
                  'bg-gray-800 text-gray-500'
                }`}
              >
                {i < step ? '✓ ' : ''}{s.label}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={start}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          🔌 接続開始
        </button>
        <button
          onClick={autoPlay}
          className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          ▶ 自動再生
        </button>
        {phase === 'handshake' && step < 3 && (
          <button
            onClick={next}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            次のステップ →
          </button>
        )}
        <button
          onClick={() => { setPhase('idle'); setStep(-1); setShowFin(false) }}
          className="ml-auto bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors"
        >
          リセット
        </button>
      </div>

      {/* Description */}
      {step >= 0 && step < 3 && (
        <div className="bg-gray-800 rounded-xl p-5 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded font-bold">
              ステップ {step + 1}/3
            </span>
            <span className="text-white font-semibold">{HANDSHAKE_STEPS[step].label}</span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">{HANDSHAKE_STEPS[step].desc}</p>
        </div>
      )}

      {/* 4-way teardown */}
      <div className="bg-gray-900 rounded-xl p-5">
        <button
          onClick={() => setShowFin(!showFin)}
          className="w-full text-left flex items-center justify-between text-gray-300 hover:text-white transition-colors"
        >
          <span className="font-semibold">4ウェイ FINハンドシェイク (コネクション切断)</span>
          <span>{showFin ? '▲' : '▼'}</span>
        </button>
        {showFin && (
          <div className="mt-4 space-y-2">
            {FIN_STEPS.map((s, i) => (
              <div key={i} className="flex items-start gap-3 bg-gray-800 rounded-lg p-3">
                <span className="text-gray-500 text-xs font-mono shrink-0 mt-0.5">{i + 1}</span>
                <div>
                  <div className={`text-sm font-medium mb-1 ${s.direction === 'toServer' ? 'text-blue-300' : 'text-orange-300'}`}>
                    {s.label}
                  </div>
                  <p className="text-gray-400 text-xs">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
