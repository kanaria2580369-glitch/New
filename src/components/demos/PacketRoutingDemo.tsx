import { useState, useRef } from 'react'

interface Node {
  id: string
  label: string
  sub: string
  x: number
  y: number
  type: 'host' | 'router'
  ip: string
}

interface Link {
  from: string
  to: string
  bandwidth: string
  latency: string
  failed?: boolean
}

interface Route {
  path: string[]
  label: string
}

const NODES: Node[] = [
  { id: 'pc-a', label: 'PC-A', sub: '送信元', x: 60, y: 220, type: 'host', ip: '10.1.0.10/24' },
  { id: 'r1', label: 'R1', sub: 'ルータ1', x: 230, y: 220, type: 'router', ip: '10.1.0.1 / 10.12.0.1' },
  { id: 'r2', label: 'R2', sub: 'ルータ2 (上)', x: 420, y: 100, type: 'router', ip: '10.12.0.2 / 10.24.0.1' },
  { id: 'r3', label: 'R3', sub: 'ルータ3 (下)', x: 420, y: 340, type: 'router', ip: '10.13.0.2 / 10.34.0.1' },
  { id: 'r4', label: 'R4', sub: 'ルータ4', x: 610, y: 220, type: 'router', ip: '10.24.0.2 / 10.4.0.1' },
  { id: 'pc-b', label: 'PC-B', sub: '宛先', x: 780, y: 220, type: 'host', ip: '10.4.0.10/24' },
]

const LINKS: Link[] = [
  { from: 'pc-a', to: 'r1', bandwidth: '1Gbps', latency: '0.1ms' },
  { from: 'r1', to: 'r2', bandwidth: '100Mbps', latency: '5ms' },
  { from: 'r1', to: 'r3', bandwidth: '10Mbps', latency: '20ms' },
  { from: 'r2', to: 'r4', bandwidth: '100Mbps', latency: '5ms' },
  { from: 'r3', to: 'r4', bandwidth: '10Mbps', latency: '20ms' },
  { from: 'r4', to: 'pc-b', bandwidth: '1Gbps', latency: '0.1ms' },
]

const ROUTES: Route[] = [
  { path: ['pc-a', 'r1', 'r2', 'r4', 'pc-b'], label: '上ルート (R1→R2→R4) — 高速' },
  { path: ['pc-a', 'r1', 'r3', 'r4', 'pc-b'], label: '下ルート (R1→R3→R4) — 低速' },
]

const ROUTING_TABLES: Record<string, Array<{ dest: string; nextHop: string; iface: string }>> = {
  r1: [
    { dest: '10.1.0.0/24', nextHop: 'direct', iface: 'eth0' },
    { dest: '10.4.0.0/24', nextHop: '10.12.0.2', iface: 'eth1' },
    { dest: '0.0.0.0/0', nextHop: '10.12.0.2', iface: 'eth1' },
  ],
  r2: [
    { dest: '10.12.0.0/24', nextHop: 'direct', iface: 'eth0' },
    { dest: '10.24.0.0/24', nextHop: 'direct', iface: 'eth1' },
    { dest: '10.1.0.0/24', nextHop: '10.12.0.1', iface: 'eth0' },
    { dest: '10.4.0.0/24', nextHop: '10.24.0.2', iface: 'eth1' },
  ],
  r3: [
    { dest: '10.13.0.0/24', nextHop: 'direct', iface: 'eth0' },
    { dest: '10.34.0.0/24', nextHop: 'direct', iface: 'eth1' },
    { dest: '10.4.0.0/24', nextHop: '10.34.0.2', iface: 'eth1' },
  ],
  r4: [
    { dest: '10.24.0.0/24', nextHop: 'direct', iface: 'eth0' },
    { dest: '10.34.0.0/24', nextHop: 'direct', iface: 'eth1' },
    { dest: '10.4.0.0/24', nextHop: 'direct', iface: 'eth2' },
    { dest: '0.0.0.0/0', nextHop: '10.24.0.1', iface: 'eth0' },
  ],
}

function getNode(id: string) { return NODES.find(n => n.id === id)! }

export default function PacketRoutingDemo() {
  const [routeIdx, setRouteIdx] = useState(0)
  const [step, setStep] = useState(-1)
  const [ttl, setTtl] = useState(64)
  const [failedLinks, setFailedLinks] = useState<Set<string>>(new Set())
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const route = ROUTES[routeIdx]
  const currentHop = step >= 0 ? getNode(route.path[step]) : null

  const startSending = () => {
    setStep(0)
    setTtl(64)
  }

  const nextHop = () => {
    if (step < route.path.length - 1) {
      setStep(s => s + 1)
      if (step > 0) setTtl(t => t - 1)
    } else {
      setStep(-1)
      setTtl(64)
    }
  }

  const autoPlay = () => {
    setStep(0)
    setTtl(64)
    let s = 0
    let t = 64
    const advance = () => {
      s++
      if (s >= route.path.length) { setStep(-1); setTtl(64); return }
      if (s > 0) { t--; setTtl(t) }
      setStep(s)
      timerRef.current = setTimeout(advance, 1500)
    }
    timerRef.current = setTimeout(advance, 1500)
  }

  const toggleFailedLink = (from: string, to: string) => {
    const key = `${from}-${to}`
    const key2 = `${to}-${from}`
    setFailedLinks(prev => {
      const next = new Set(prev)
      if (next.has(key) || next.has(key2)) { next.delete(key); next.delete(key2) }
      else next.add(key)
      return next
    })
  }

  const isLinkFailed = (from: string, to: string) =>
    failedLinks.has(`${from}-${to}`) || failedLinks.has(`${to}-${from}`)

  const isNodeActive = (id: string) => step >= 0 && route.path[step] === id
  const isNodeVisited = (id: string) => step >= 0 && route.path.slice(0, step).includes(id)

  const isLinkActive = (from: string, to: string) => {
    if (step <= 0) return false
    return (route.path[step - 1] === from && route.path[step] === to) ||
           (route.path[step - 1] === to && route.path[step] === from)
  }

  const isLinkOnRoute = (from: string, to: string) => {
    const path = route.path
    for (let i = 0; i < path.length - 1; i++) {
      if ((path[i] === from && path[i + 1] === to) || (path[i] === to && path[i + 1] === from)) return true
    }
    return false
  }

  const W = 840
  const H = 460

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">🗺️ パケット転送 / ルーティング</h1>
      <p className="text-gray-400 mb-6">パケットがルータを経由して宛先に届くまでの仕組みをアニメーションで確認。ルーティングテーブルも見てみよう。</p>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div>
          <label className="text-xs text-gray-400 block mb-1">経路選択</label>
          <select
            value={routeIdx}
            onChange={e => { setRouteIdx(Number(e.target.value)); setStep(-1); setTtl(64) }}
            className="bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 text-sm"
          >
            {ROUTES.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            onClick={startSending}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            📦 送信開始
          </button>
          <button
            onClick={autoPlay}
            className="bg-gray-700 hover:bg-gray-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            ▶ 自動
          </button>
          {step >= 0 && step < route.path.length - 1 && (
            <button
              onClick={nextHop}
              className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              次のホップ →
            </button>
          )}
          <button
            onClick={() => { setStep(-1); setTtl(64) }}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors"
          >
            リセット
          </button>
        </div>
        {step >= 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-gray-400">TTL:</span>
            <span className={`text-sm font-mono font-bold ${ttl > 10 ? 'text-green-400' : 'text-red-400'}`}>{ttl}</span>
          </div>
        )}
      </div>

      {/* Network Map */}
      <div className="bg-gray-900 rounded-xl p-4 mb-6 overflow-x-auto">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="min-w-[600px]">
          {/* Links */}
          {LINKS.map(link => {
            const a = getNode(link.from)
            const b = getNode(link.to)
            const failed = isLinkFailed(link.from, link.to)
            const active = isLinkActive(link.from, link.to)
            const onRoute = isLinkOnRoute(link.from, link.to)
            return (
              <g key={`${link.from}-${link.to}`}>
                <line
                  x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={failed ? '#ef4444' : active ? '#3b82f6' : onRoute ? '#4b5563' : '#374151'}
                  strokeWidth={active ? 4 : onRoute ? 2.5 : 1.5}
                  strokeDasharray={failed ? '6,4' : undefined}
                  className="transition-all duration-300 cursor-pointer"
                  onClick={() => toggleFailedLink(link.from, link.to)}
                />
                {/* Link labels */}
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 8}
                  textAnchor="middle"
                  fill="#6b7280"
                  fontSize="10"
                >
                  {link.bandwidth} / {link.latency}
                </text>
                {failed && (
                  <text
                    x={(a.x + b.x) / 2}
                    y={(a.y + b.y) / 2 + 6}
                    textAnchor="middle"
                    fill="#ef4444"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    ✕
                  </text>
                )}
              </g>
            )
          })}

          {/* Packet animation */}
          {step >= 0 && step < route.path.length && (() => {
            const node = getNode(route.path[step])
            return (
              <g>
                <circle
                  cx={node.x}
                  cy={node.y - 30}
                  r={10}
                  fill="#f59e0b"
                  className="transition-all duration-700"
                />
                <text x={node.x} y={node.y - 26} textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">
                  📦
                </text>
              </g>
            )
          })()}

          {/* Nodes */}
          {NODES.map(node => {
            const active = isNodeActive(node.id)
            const visited = isNodeVisited(node.id)
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.type === 'host' ? 26 : 30}
                  fill={active ? '#1d4ed8' : visited ? '#166534' : node.type === 'router' ? '#374151' : '#1e3a5f'}
                  stroke={active ? '#60a5fa' : visited ? '#4ade80' : '#6b7280'}
                  strokeWidth={active ? 3 : 1.5}
                  className="transition-all duration-300"
                />
                <text x={node.x} y={node.y - 3} textAnchor="middle" fill="white" fontSize={node.type === 'host' ? '16' : '12'} fontWeight="bold">
                  {node.type === 'host' ? '💻' : '📡'}
                </text>
                <text x={node.x} y={node.y + 10} textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">
                  {node.label}
                </text>
                <text x={node.x} y={node.y + 48} textAnchor="middle" fill="#9ca3af" fontSize="9">
                  {node.ip}
                </text>
                <text x={node.x} y={node.y + 60} textAnchor="middle" fill="#6b7280" fontSize="8">
                  {node.sub}
                </text>
              </g>
            )
          })}
        </svg>
        <p className="text-xs text-gray-500 mt-2">ヒント: リンク(線)をクリックすると障害をシミュレーションできます</p>
      </div>

      {/* Step info + Routing table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current hop info */}
        <div className="bg-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">現在地点</h2>
          {step >= 0 && currentHop ? (
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{currentHop.type === 'host' ? '💻' : '📡'}</span>
                <div>
                  <div className="text-white font-bold">{currentHop.label}</div>
                  <div className="text-gray-400 text-xs">{currentHop.ip}</div>
                </div>
                <div className="ml-auto text-xs bg-blue-800 text-blue-300 px-2 py-1 rounded">
                  ホップ {step + 1}/{route.path.length}
                </div>
              </div>
              <div className="text-sm text-gray-300">
                {step === 0 && 'パケットを送信しています。宛先IPアドレスに基づいてデフォルトゲートウェイへ転送。'}
                {step > 0 && step < route.path.length - 1 && `ルーティングテーブルを参照し、次のホップへ転送します。TTL: ${ttl} → ${ttl - 1}`}
                {step === route.path.length - 1 && '🎉 宛先PC-Bに到達しました！パケット転送完了。'}
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">「送信開始」をクリックしてパケットを送信してください</p>
          )}
        </div>

        {/* Routing table */}
        <div className="bg-gray-800 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            ルーティングテーブル
            {currentHop && ROUTING_TABLES[currentHop.id] && (
              <span className="text-blue-400 ml-2">— {currentHop.label}</span>
            )}
          </h2>
          {currentHop && ROUTING_TABLES[currentHop.id] ? (
            <table className="w-full text-xs">
              <thead>
                <tr className="text-gray-500 border-b border-gray-700">
                  <th className="text-left pb-2">宛先ネットワーク</th>
                  <th className="text-left pb-2">ネクストホップ</th>
                  <th className="text-left pb-2">インタフェース</th>
                </tr>
              </thead>
              <tbody>
                {ROUTING_TABLES[currentHop.id].map((row, i) => {
                  const isMatch = row.dest.startsWith('10.4.0') || row.dest === '0.0.0.0/0'
                  return (
                    <tr key={i} className={`border-b border-gray-700 ${isMatch ? 'bg-blue-900/30' : ''}`}>
                      <td className={`py-1.5 font-mono ${isMatch ? 'text-blue-400' : 'text-gray-300'}`}>{row.dest}</td>
                      <td className={`py-1.5 font-mono ${isMatch ? 'text-blue-300' : 'text-gray-400'}`}>{row.nextHop}</td>
                      <td className="py-1.5 text-gray-500">{row.iface}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-sm">ルータノードにパケットが到達するとルーティングテーブルが表示されます</p>
          )}
        </div>
      </div>

      {/* Routing concepts */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: '🔍', title: 'ロンゲストマッチ', desc: 'ルーティングテーブル照合時、最も長い(詳細な)プレフィックスに一致するエントリが選ばれます。/24 は /8 より優先されます。' },
          { icon: '🔄', title: 'ルーティングプロトコル', desc: 'OSPF・BGP等のプロトコルがルータ間で経路情報を動的に交換。ネットワーク構成の変化に自動適応します。' },
          { icon: '⚡', title: 'TTL (Time to Live)', desc: 'パケットが経由できるルータ数の上限。各ルータで1デクリメント。0になると破棄され、送信元にICMP Time Exceededが返ります。' },
        ].map(card => (
          <div key={card.title} className="bg-gray-900 rounded-xl p-4">
            <div className="text-2xl mb-2">{card.icon}</div>
            <div className="text-white text-sm font-semibold mb-1">{card.title}</div>
            <p className="text-gray-400 text-xs leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
