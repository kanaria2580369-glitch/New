import { useState } from 'react'

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

interface Scenario {
  id: string
  label: string
  method: Method
  path: string
  headers: Record<string, string>
  body?: string
  response: {
    status: number
    statusText: string
    headers: Record<string, string>
    body: string
  }
  desc: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'get',
    label: '通常のGET',
    method: 'GET',
    path: '/api/users/123',
    headers: { 'Host': 'api.example.com', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
    response: {
      status: 200, statusText: 'OK',
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=3600', 'X-Request-Id': 'abc-123' },
      body: '{\n  "id": 123,\n  "name": "田中 太郎",\n  "email": "taro@example.com",\n  "createdAt": "2024-01-15T09:30:00Z"\n}',
    },
    desc: 'GETリクエストはリソースの取得に使用。ボディはなく、URLとヘッダーのみでリクエストを構成します。べき等性があり、何度呼んでも同じ結果が返ります。',
  },
  {
    id: 'post',
    label: 'POSTリクエスト',
    method: 'POST',
    path: '/api/users',
    headers: { 'Host': 'api.example.com', 'Content-Type': 'application/json', 'Authorization': 'Bearer eyJhbGc...' },
    body: '{\n  "name": "山田 花子",\n  "email": "hanako@example.com"\n}',
    response: {
      status: 201, statusText: 'Created',
      headers: { 'Content-Type': 'application/json', 'Location': '/api/users/456' },
      body: '{\n  "id": 456,\n  "name": "山田 花子",\n  "email": "hanako@example.com",\n  "createdAt": "2024-01-20T14:00:00Z"\n}',
    },
    desc: 'POSTは新しいリソースの作成に使用。ボディにJSONデータを含めて送信。成功時は201 Createdと作成されたリソースのURLが返ります。',
  },
  {
    id: 'notfound',
    label: '404エラー',
    method: 'GET',
    path: '/api/users/999',
    headers: { 'Host': 'api.example.com', 'Accept': 'application/json' },
    response: {
      status: 404, statusText: 'Not Found',
      headers: { 'Content-Type': 'application/json' },
      body: '{\n  "error": "Not Found",\n  "message": "ユーザーID 999 は存在しません",\n  "statusCode": 404\n}',
    },
    desc: '404 Not Foundはリクエストされたリソースが存在しない場合に返ります。クライアント側のエラー(4xxステータス)です。URLが間違っているか、リソースが削除された可能性があります。',
  },
  {
    id: 'redirect',
    label: 'リダイレクト(301)',
    method: 'GET',
    path: '/old-page',
    headers: { 'Host': 'www.example.com', 'Accept': 'text/html' },
    response: {
      status: 301, statusText: 'Moved Permanently',
      headers: { 'Location': 'https://www.example.com/new-page', 'Cache-Control': 'max-age=86400' },
      body: '<!DOCTYPE html>\n<html>\n  <body>\n    <h1>Moved Permanently</h1>\n    <a href="/new-page">新しいURL</a>\n  </body>\n</html>',
    },
    desc: '301 Moved Permanentlyはリソースが恒久的に移動した場合に使用。ブラウザはLocationヘッダーの新URLに自動的にリダイレクトします。SEO的にも旧URLの評価が新URLに引き継がれます。',
  },
  {
    id: 'auth',
    label: '認証エラー(401)',
    method: 'GET',
    path: '/api/admin/settings',
    headers: { 'Host': 'api.example.com', 'Accept': 'application/json' },
    response: {
      status: 401, statusText: 'Unauthorized',
      headers: { 'Content-Type': 'application/json', 'WWW-Authenticate': 'Bearer realm="api"' },
      body: '{\n  "error": "Unauthorized",\n  "message": "有効な認証トークンが必要です",\n  "statusCode": 401\n}',
    },
    desc: '401 Unauthorizedは認証が必要なエンドポイントに認証なしでアクセスした場合に返ります。WWW-Authenticateヘッダーで認証方式を通知。403 Forbiddenとの違いは「認証がない」vs「認証済みだが権限がない」です。',
  },
]

const METHOD_COLORS: Record<Method, string> = {
  GET: 'bg-green-600',
  POST: 'bg-blue-600',
  PUT: 'bg-orange-600',
  DELETE: 'bg-red-600',
  PATCH: 'bg-yellow-600',
}

const STATUS_COLORS: Record<number, string> = {
  200: 'bg-green-600',
  201: 'bg-green-700',
  204: 'bg-green-800',
  301: 'bg-yellow-600',
  302: 'bg-yellow-700',
  400: 'bg-orange-600',
  401: 'bg-orange-700',
  403: 'bg-orange-800',
  404: 'bg-red-600',
  500: 'bg-red-700',
}

const HEADER_EXPLANATIONS: Record<string, string> = {
  'Host': 'リクエスト先のサーバのホスト名。HTTP/1.1では必須ヘッダー。',
  'Content-Type': 'リクエスト/レスポンスボディのデータ形式を指定。',
  'Authorization': '認証情報を含む。Bearer TokenやBasic認証など。',
  'Accept': 'クライアントが受け入れ可能なレスポンス形式を指定。',
  'User-Agent': 'リクエストを送ったクライアント(ブラウザ等)の情報。',
  'Cache-Control': 'キャッシュの動作を制御するディレクティブ。',
  'Location': 'リダイレクト先やリソースの新しいURLを示す。',
  'WWW-Authenticate': '認証が必要な場合に使用する認証スキームを通知。',
  'X-Request-Id': 'リクエストを一意に識別するためのカスタムヘッダー。',
}

export default function HTTPDemo() {
  const [activeScenario, setActiveScenario] = useState<Scenario>(SCENARIOS[0])
  const [sending, setSending] = useState(false)
  const [showResponse, setShowResponse] = useState(false)
  const [hoveredHeader, setHoveredHeader] = useState<string | null>(null)

  const send = () => {
    setSending(true)
    setShowResponse(false)
    setTimeout(() => {
      setSending(false)
      setShowResponse(true)
    }, 1000)
  }

  const selectScenario = (s: Scenario) => {
    setActiveScenario(s)
    setShowResponse(false)
    setSending(false)
  }

  const statusColor = STATUS_COLORS[activeScenario.response.status] ?? 'bg-gray-600'
  const statusGroup = Math.floor(activeScenario.response.status / 100)

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-2">📡 HTTP リクエスト / レスポンス</h1>
      <p className="text-gray-400 mb-8">HTTPリクエストの構造とレスポンスの読み方を実践的に学びましょう。</p>

      {/* Scenario tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {SCENARIOS.map(s => (
          <button
            key={s.id}
            onClick={() => selectScenario(s)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeScenario.id === s.id ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${METHOD_COLORS[s.method]}`}>
              {s.method}
            </span>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Request */}
        <div className="bg-gray-900 rounded-xl overflow-hidden">
          <div className="bg-gray-800 px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-300">リクエスト</span>
            <button
              onClick={send}
              disabled={sending}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                sending ? 'bg-gray-600 text-gray-400 cursor-wait' : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {sending ? '⏳ 送信中...' : '📤 送信'}
            </button>
          </div>
          <div className="p-4 font-mono text-sm">
            {/* Request line */}
            <div className="flex gap-2 items-center mb-3">
              <span className={`text-xs font-bold px-2 py-1 rounded text-white ${METHOD_COLORS[activeScenario.method]}`}>
                {activeScenario.method}
              </span>
              <span className="text-blue-300">{activeScenario.path}</span>
              <span className="text-gray-500">HTTP/1.1</span>
            </div>

            {/* Headers */}
            <div className="space-y-1 mb-3">
              {Object.entries(activeScenario.headers).map(([k, v]) => (
                <div
                  key={k}
                  className="flex gap-2 relative group cursor-help"
                  onMouseEnter={() => setHoveredHeader(k)}
                  onMouseLeave={() => setHoveredHeader(null)}
                >
                  <span className="text-purple-400 shrink-0">{k}:</span>
                  <span className="text-gray-300 truncate">{v}</span>
                  {hoveredHeader === k && HEADER_EXPLANATIONS[k] && (
                    <div className="absolute top-full left-0 z-10 bg-gray-700 border border-gray-600 rounded-lg p-3 text-xs text-gray-200 max-w-xs shadow-xl mt-1">
                      <div className="font-semibold text-white mb-1">{k}</div>
                      {HEADER_EXPLANATIONS[k]}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Body */}
            {activeScenario.body && (
              <div className="border-t border-gray-700 pt-3">
                <div className="text-xs text-gray-500 mb-2">ボディ:</div>
                <pre className="text-green-300 text-xs leading-relaxed whitespace-pre-wrap">
                  {activeScenario.body}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Response */}
        <div className="bg-gray-900 rounded-xl overflow-hidden">
          <div className="bg-gray-800 px-4 py-3">
            <span className="text-sm font-semibold text-gray-300">レスポンス</span>
          </div>
          {sending && (
            <div className="p-8 text-center">
              <div className="text-3xl animate-spin mb-3">⏳</div>
              <p className="text-gray-400 text-sm">サーバが処理中...</p>
            </div>
          )}
          {showResponse && !sending && (
            <div className="p-4 font-mono text-sm">
              {/* Status line */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-gray-500">HTTP/1.1</span>
                <span className={`text-xs font-bold px-2 py-1 rounded text-white ${statusColor}`}>
                  {activeScenario.response.status}
                </span>
                <span className={`font-semibold ${statusGroup === 2 ? 'text-green-400' : statusGroup === 3 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {activeScenario.response.statusText}
                </span>
              </div>

              {/* Response headers */}
              <div className="space-y-1 mb-3">
                {Object.entries(activeScenario.response.headers).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex gap-2 cursor-help group"
                    onMouseEnter={() => setHoveredHeader(`resp_${k}`)}
                    onMouseLeave={() => setHoveredHeader(null)}
                  >
                    <span className="text-purple-400 shrink-0">{k}:</span>
                    <span className="text-gray-300 break-all text-xs">{v}</span>
                  </div>
                ))}
              </div>

              {/* Response body */}
              <div className="border-t border-gray-700 pt-3">
                <div className="text-xs text-gray-500 mb-2">ボディ:</div>
                <pre className="text-green-300 text-xs leading-relaxed whitespace-pre-wrap">
                  {activeScenario.response.body}
                </pre>
              </div>
            </div>
          )}
          {!showResponse && !sending && (
            <div className="p-8 text-center text-gray-600 text-sm">
              「送信」ボタンを押してレスポンスを確認
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="mt-6 bg-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-bold px-2 py-1 rounded text-white ${METHOD_COLORS[activeScenario.method]}`}>
            {activeScenario.method}
          </span>
          <span className="text-gray-300 font-medium">{activeScenario.label}</span>
        </div>
        <p className="text-gray-400 text-sm leading-relaxed">{activeScenario.desc}</p>
      </div>

      {/* HTTP Status codes reference */}
      <div className="mt-6 bg-gray-900 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">HTTPステータスコード早見表</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { range: '1xx', label: '情報', color: 'bg-blue-900', ex: '100 Continue' },
            { range: '2xx', label: '成功', color: 'bg-green-900', ex: '200 OK, 201 Created' },
            { range: '3xx', label: 'リダイレクト', color: 'bg-yellow-900', ex: '301 Moved, 302 Found' },
            { range: '4xx', label: 'クライアントエラー', color: 'bg-orange-900', ex: '400 Bad Request, 404 Not Found' },
            { range: '5xx', label: 'サーバエラー', color: 'bg-red-900', ex: '500 Internal Server Error' },
          ].map(g => (
            <div key={g.range} className={`${g.color} rounded-lg p-3`}>
              <div className="text-white font-bold text-lg">{g.range}</div>
              <div className="text-gray-300 text-xs font-medium">{g.label}</div>
              <div className="text-gray-500 text-xs mt-1">{g.ex}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
