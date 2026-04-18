import { useState, useRef } from 'react'

const DNS_STEPS = [
  {
    from: 0, to: 1,
    label: 'クエリ: {domain} のIPアドレスは?',
    desc: 'ユーザーがブラウザに {domain} を入力。OSはまずローカルキャッシュ・hostsファイルを確認後、設定されたDNSリゾルバ(通常はISPや8.8.8.8)に問い合わせます。',
    direction: 'right', type: 'query',
  },
  {
    from: 1, to: 2,
    label: 'クエリ: {domain} のIPアドレスは?',
    desc: 'リゾルバはキャッシュを確認。見つからない場合、ルートサーバ(世界に13組存在)に問い合わせます。リゾルバはこの反復処理をクライアントの代わりに行います。',
    direction: 'right', type: 'query',
  },
  {
    from: 2, to: 1,
    label: '応答: .com のTLDサーバを聞いて → 192.5.6.30',
    desc: 'ルートサーバは {domain} のTLD(.com)を担当するサーバのアドレスを返します。ルートサーバ自体はIPアドレスを知らず、次に聞くべきサーバを教えます。',
    direction: 'left', type: 'response',
  },
  {
    from: 1, to: 3,
    label: 'クエリ: {domain} のIPアドレスは?',
    desc: 'リゾルバは.com TLDサーバに問い合わせます。TLDサーバは各ドメイン(example.com)の権威サーバ情報を管理しています。',
    direction: 'right', type: 'query',
  },
  {
    from: 3, to: 1,
    label: '応答: example.comの権威サーバは ns1.example.com',
    desc: 'TLDサーバはexample.comの権威サーバ(ネームサーバ)のアドレスを返します。権威サーバこそが実際のIPアドレスを知っています。',
    direction: 'left', type: 'response',
  },
  {
    from: 1, to: 4,
    label: 'クエリ: {domain} のIPアドレスは?',
    desc: 'リゾルバはexample.comの権威サーバ(ns1.example.com)に最終的な問い合わせを行います。',
    direction: 'right', type: 'query',
  },
  {
    from: 4, to: 1,
    label: '応答: {domain} = 93.184.216.34 (TTL: 3600秒)',
    desc: '権威サーバが正式なIPアドレスを返します。TTL(Time To Live)はキャッシュの有効時間。3600秒=1時間この結果がキャッシュされます。',
    direction: 'left', type: 'response',
  },
  {
    from: 1, to: 0,
    label: '最終応答: 93.184.216.34 (キャッシュ済み)',
    desc: 'リゾルバはIPアドレスをクライアントに返し、結果をキャッシュします。ブラウザはこのIPアドレスを使いTCP接続を開始。次回は同じドメインをキャッシュから即座に返せます。',
    direction: 'left', type: 'response',
  },
]

const ACTORS = [
  { id: 0, label: 'クライアント', sub: 'あなたのPC', icon: '💻', color: 'bg-blue-800 border-blue-600' },
  { id: 1, label: 'DNSリゾルバ', sub: '再帰的リゾルバ (例: 8.8.8.8)', icon: '🔄', color: 'bg-teal-800 border-teal-600' },
  { id: 2, label: 'ルートサーバ', sub: '13組のルートサーバ', icon: '🌍', color: 'bg-gray-700 border-gray-500' },
  { id: 3, label: 'TLDサーバ', sub: '.com / .jp / .net など', icon: '📋', color: 'bg-purple-800 border-purple-600' },
  { id: 4, label: '権威サーバ', sub: 'example.com のNS', icon: '📌', color: 'bg-green-800 border-green-600' },
]

export default function DNSResolutionDemo() {
  const [domain, setDomain] = useState('www.example.com')
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const currentStep = DNS_STEPS[step]

  const start = () => {
    setStep(0)
    setRunning(false)
  }

  const next = () => {
    if (step < DNS_STEPS.length - 1) setStep(s => s + 1)
    else { setStep(-1); setRunning(false) }
  }

  const autoPlay = () => {
    if (running) {
      if (timerRef.current) clearTimeout(timerRef.current)
      setRunning(false)
      return
    }
    setRunning(true)
    setStep(0)
    let s = 0
    const advance = () => {
      s++
      if (s >= DNS_STEPS.length) {
        setStep(-1)
        setRunning(false)
        return
      }
      setStep(s)
      timerRef.current = setTimeout(advance, 2000)
    }
    timerRef.current = setTimeout(advance, 2000)
  }

  const formatLabel = (label: string) => label.replace('{domain}', domain)

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">🌐 DNS解決シミュレーション</h1>
      <p className="text-gray-400 mb-8">ドメイン名がIPアドレスに変換される仕組みを段階的に体験しましょう。</p>

      {/* Domain Input */}
      <div className="flex gap-3 mb-8">
        <input
          type="text"
          value={domain}
          onChange={e => { setDomain(e.target.value); setStep(-1); setRunning(false) }}
          placeholder="例: www.example.com"
          className="flex-1 bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={start}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          🔍 解決する
        </button>
        <button
          onClick={autoPlay}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${running ? 'bg-red-600 hover:bg-red-500' : 'bg-gray-700 hover:bg-gray-600'} text-white`}
        >
          {running ? '⏸ 停止' : '▶ 自動再生'}
        </button>
      </div>

      {/* Network Diagram */}
      <div className="bg-gray-900 rounded-xl p-6 mb-6">
        {/* Actors */}
        <div className="grid grid-cols-5 gap-2 mb-8">
          {ACTORS.map(actor => (
            <div
              key={actor.id}
              className={`rounded-xl border-2 p-3 text-center transition-all duration-300 ${actor.color} ${
                step >= 0 && (currentStep?.from === actor.id || currentStep?.to === actor.id)
                  ? 'scale-105 shadow-lg ring-2 ring-white/30'
                  : ''
              }`}
            >
              <div className="text-2xl mb-1">{actor.icon}</div>
              <div className="text-white text-xs font-semibold">{actor.label}</div>
              <div className="text-gray-400 text-xs mt-0.5">{actor.sub}</div>
            </div>
          ))}
        </div>

        {/* Step Progress */}
        {step >= 0 && (
          <div>
            {/* Progress bar */}
            <div className="flex gap-1 mb-4">
              {DNS_STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                    i < step ? 'bg-blue-500' : i === step ? 'bg-blue-400 animate-pulse' : 'bg-gray-700'
                  }`}
                />
              ))}
            </div>

            {/* Current arrow */}
            <div className={`flex items-center gap-3 mb-4 ${currentStep?.direction === 'right' ? '' : 'flex-row-reverse'}`}>
              <div className="text-sm text-gray-400">
                {ACTORS[currentStep?.from ?? 0]?.label}
              </div>
              <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg ${
                currentStep?.type === 'query' ? 'bg-blue-900/50 border border-blue-700' : 'bg-green-900/50 border border-green-700'
              }`}>
                <span className="text-xs">{currentStep?.direction === 'right' ? '→' : '←'}</span>
                <span className={`text-sm ${currentStep?.type === 'query' ? 'text-blue-300' : 'text-green-300'}`}>
                  {formatLabel(currentStep?.label ?? '')}
                </span>
              </div>
              <div className="text-sm text-gray-400">
                {ACTORS[currentStep?.to ?? 0]?.label}
              </div>
            </div>

            {/* Step counter */}
            <div className="text-xs text-gray-500 text-right">
              ステップ {step + 1} / {DNS_STEPS.length}
            </div>
          </div>
        )}

        {step === -1 && (
          <div className="text-center text-gray-500 text-sm py-4">
            ドメイン名を入力して「解決する」をクリックしてください
          </div>
        )}
      </div>

      {/* Explanation */}
      {step >= 0 && (
        <div className="bg-gray-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-bold px-2 py-1 rounded ${
              currentStep?.type === 'query' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
            }`}>
              {currentStep?.type === 'query' ? 'クエリ' : 'レスポンス'} (ステップ {step + 1})
            </span>
          </div>
          <p className="text-gray-300 text-sm leading-relaxed">
            {formatLabel(currentStep?.desc ?? '')}
          </p>
          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-40 text-white text-sm rounded-lg transition-colors"
            >
              ← 前へ
            </button>
            <button
              onClick={next}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm py-2 rounded-lg transition-colors"
            >
              {step < DNS_STEPS.length - 1 ? '次のステップ →' : '完了 (リセット)'}
            </button>
          </div>
        </div>
      )}

      {/* DNS Cache Info */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'キャッシュのメリット', desc: 'TTL期間内は再問い合わせ不要。レスポンスが速くなり、DNSサーバの負荷も軽減。', icon: '⚡' },
          { label: 'DNSSEC', desc: 'DNSの応答が改ざんされていないことを電子署名で検証する仕組み。DNSスプーフィング攻撃を防ぐ。', icon: '🔒' },
          { label: 'DoH / DoT', desc: 'DNS over HTTPS/TLSによりDNSクエリを暗号化。ISPやネットワーク管理者にクエリ内容が見えなくなる。', icon: '🛡️' },
        ].map(card => (
          <div key={card.label} className="bg-gray-800 rounded-lg p-4">
            <div className="text-xl mb-1">{card.icon}</div>
            <div className="text-white text-sm font-semibold mb-1">{card.label}</div>
            <p className="text-gray-400 text-xs leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
