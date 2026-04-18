import { Link, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
  { path: '/osi', label: 'OSIモデル', icon: '🔗' },
  { path: '/dns', label: 'DNS解決', icon: '🌐' },
  { path: '/tcp', label: 'TCPハンドシェイク', icon: '🤝' },
  { path: '/subnet', label: 'IPサブネット', icon: '📐' },
  { path: '/http', label: 'HTTP', icon: '📡' },
  { path: '/routing', label: 'パケット転送', icon: '🗺️' },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="bg-gray-900 border-b border-gray-800">
      <div className="container mx-auto px-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          <Link to="/" className="text-blue-400 font-bold text-lg py-3 pr-6 whitespace-nowrap shrink-0">
            🌐 ネットワーク学習
          </Link>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-1.5 px-3 py-3 text-sm whitespace-nowrap border-b-2 transition-colors ${
                location.pathname === item.path
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
