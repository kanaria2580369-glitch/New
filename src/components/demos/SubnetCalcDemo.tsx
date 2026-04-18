import { useState, useMemo } from 'react'

function ipToInt(ip: string): number {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return -1
  return (parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]
}

function intToIp(n: number): string {
  return [
    (n >>> 24) & 0xff,
    (n >>> 16) & 0xff,
    (n >>> 8) & 0xff,
    n & 0xff,
  ].join('.')
}

function getMask(prefix: number): number {
  return prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0
}

function ipToBits(ip: string): string {
  return ip.split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('')
}

export default function SubnetCalcDemo() {
  const [ipInput, setIpInput] = useState('192.168.1.100')
  const [prefix, setPrefix] = useState(24)

  const result = useMemo(() => {
    const ipInt = ipToInt(ipInput)
    if (ipInt === -1) return null
    const mask = getMask(prefix)
    const network = (ipInt & mask) >>> 0
    const broadcast = (network | (~mask >>> 0)) >>> 0
    const hostCount = prefix >= 31 ? (prefix === 31 ? 2 : 1) : Math.pow(2, 32 - prefix) - 2
    const firstHost = prefix >= 31 ? intToIp(network) : intToIp(network + 1)
    const lastHost = prefix >= 31 ? intToIp(broadcast) : intToIp(broadcast - 1)
    return {
      networkAddr: intToIp(network),
      broadcastAddr: intToIp(broadcast),
      subnetMask: intToIp(mask),
      hostCount: Math.max(0, hostCount),
      firstHost,
      lastHost,
      ipBits: ipToBits(ipInput),
      maskBits: prefix.toString(2).padStart(32, '0').replace(/0/g, '0').replace(/.{8}/g, '$& ').trim(),
    }
  }, [ipInput, prefix])

  const bits = result ? result.ipBits : '0'.repeat(32)
  const octets = [bits.slice(0, 8), bits.slice(8, 16), bits.slice(16, 24), bits.slice(24, 32)]

  const getIpClass = (ip: string) => {
    const first = parseInt(ip.split('.')[0])
    if (first < 128) return 'クラスA (1–126)'
    if (first < 192) return 'クラスB (128–191)'
    if (first < 224) return 'クラスC (192–223)'
    if (first < 240) return 'クラスD (マルチキャスト)'
    return 'クラスE (予約済み)'
  }

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">📐 IPアドレス / サブネット計算</h1>
      <p className="text-gray-400 mb-8">IPアドレスとプレフィックス長を入力すると、ビットレベルで詳細を表示します。</p>

      {/* Inputs */}
      <div className="bg-gray-900 rounded-xl p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs text-gray-400 mb-1">IPアドレス</label>
            <input
              type="text"
              value={ipInput}
              onChange={e => setIpInput(e.target.value)}
              className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-2 font-mono focus:outline-none focus:border-blue-500"
              placeholder="192.168.1.100"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-gray-400 text-xl font-bold">/</span>
            <div>
              <label className="block text-xs text-gray-400 mb-1">プレフィックス長: /{prefix}</label>
              <input
                type="range"
                min={0}
                max={32}
                value={prefix}
                onChange={e => setPrefix(Number(e.target.value))}
                className="w-40 accent-blue-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {['/8', '/16', '/24', '/25', '/30'].map(p => (
              <button
                key={p}
                onClick={() => setPrefix(Number(p.slice(1)))}
                className={`px-3 py-2 rounded-lg text-xs font-mono font-medium transition-colors ${
                  prefix === Number(p.slice(1)) ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result ? (
        <>
          {/* Bit Visualizer */}
          <div className="bg-gray-900 rounded-xl p-6 mb-6">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">ビット表現</h2>
            <div className="flex gap-4 items-center mb-3 flex-wrap">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-sm bg-blue-500"></div>
                <span className="text-gray-300">ネットワーク部 (/{prefix}ビット)</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-sm bg-orange-500"></div>
                <span className="text-gray-300">ホスト部 ({32 - prefix}ビット)</span>
              </div>
            </div>

            <div className="flex gap-4 flex-wrap">
              {octets.map((octet, oi) => (
                <div key={oi} className="flex flex-col items-center">
                  <div className="text-xs text-gray-500 mb-1">第{oi + 1}オクテット</div>
                  <div className="flex gap-0.5">
                    {octet.split('').map((bit, bi) => {
                      const globalIdx = oi * 8 + bi
                      const isNetwork = globalIdx < prefix
                      return (
                        <div
                          key={bi}
                          className={`w-7 h-7 flex items-center justify-center text-xs font-mono font-bold rounded ${
                            isNetwork ? 'bg-blue-600 text-white' : 'bg-orange-600 text-white'
                          }`}
                        >
                          {bit}
                        </div>
                      )
                    })}
                  </div>
                  <div className="text-xs text-gray-400 mt-1 font-mono">
                    {ipInput.split('.')[oi]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-900 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">計算結果</h2>
              <div className="space-y-3">
                {[
                  { label: 'ネットワークアドレス', value: result.networkAddr, color: 'text-blue-400' },
                  { label: 'ブロードキャストアドレス', value: result.broadcastAddr, color: 'text-orange-400' },
                  { label: 'サブネットマスク', value: result.subnetMask, color: 'text-purple-400' },
                  { label: 'CIDR表記', value: `${result.networkAddr}/${prefix}`, color: 'text-teal-400' },
                  { label: '利用可能ホスト数', value: result.hostCount.toLocaleString() + ' 台', color: 'text-green-400' },
                  { label: '最初のホスト', value: result.firstHost, color: 'text-gray-300' },
                  { label: '最後のホスト', value: result.lastHost, color: 'text-gray-300' },
                  { label: 'IPクラス', value: getIpClass(ipInput), color: 'text-yellow-400' },
                ].map(row => (
                  <div key={row.label} className="flex justify-between items-center py-2 border-b border-gray-800">
                    <span className="text-gray-400 text-sm">{row.label}</span>
                    <span className={`font-mono text-sm font-medium ${row.color}`}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-5">
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">サブネット早見表</h2>
              <div className="overflow-auto max-h-64">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-gray-500 border-b border-gray-700">
                      <th className="text-left pb-2">CIDR</th>
                      <th className="text-left pb-2">マスク</th>
                      <th className="text-right pb-2">ホスト数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[8, 16, 24, 25, 26, 27, 28, 29, 30].map(p => (
                      <tr
                        key={p}
                        className={`border-b border-gray-800 cursor-pointer hover:bg-gray-800 transition-colors ${p === prefix ? 'bg-blue-900/40' : ''}`}
                        onClick={() => setPrefix(p)}
                      >
                        <td className={`py-1.5 font-mono ${p === prefix ? 'text-blue-400' : 'text-gray-300'}`}>/{p}</td>
                        <td className="py-1.5 font-mono text-gray-400">{intToIp(getMask(p))}</td>
                        <td className="py-1.5 font-mono text-gray-300 text-right">{Math.max(0, Math.pow(2, 32 - p) - 2).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Special IP ranges */}
          <div className="bg-gray-900 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">特殊なIPアドレス範囲</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { range: '10.0.0.0/8', label: 'プライベートA', desc: '大規模組織向け。約1600万ホスト。' },
                { range: '172.16.0.0/12', label: 'プライベートB', desc: '中規模組織向け。約100万ホスト。' },
                { range: '192.168.0.0/16', label: 'プライベートC', desc: '家庭・小規模向け。65534ホスト。' },
                { range: '127.0.0.0/8', label: 'ループバック', desc: '自分自身を指す。テストに使用。' },
                { range: '169.254.0.0/16', label: 'リンクローカル', desc: 'APIPA。DHCPなし時に自動割当。' },
                { range: '224.0.0.0/4', label: 'マルチキャスト', desc: 'グループ通信に使用。' },
              ].map(r => (
                <div key={r.range} className="bg-gray-800 rounded-lg p-3">
                  <div className="font-mono text-xs text-blue-400 mb-1">{r.range}</div>
                  <div className="text-white text-xs font-semibold">{r.label}</div>
                  <div className="text-gray-400 text-xs mt-0.5">{r.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-gray-900 rounded-xl p-8 text-center text-gray-500">
          有効なIPアドレスを入力してください
        </div>
      )}
    </div>
  )
}
