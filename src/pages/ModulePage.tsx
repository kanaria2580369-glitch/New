import { useParams, Navigate } from 'react-router-dom'
import OSIModelDemo from '../components/demos/OSIModelDemo'
import DNSResolutionDemo from '../components/demos/DNSResolutionDemo'
import TCPHandshakeDemo from '../components/demos/TCPHandshakeDemo'
import SubnetCalcDemo from '../components/demos/SubnetCalcDemo'
import HTTPDemo from '../components/demos/HTTPDemo'
import PacketRoutingDemo from '../components/demos/PacketRoutingDemo'

const DEMOS: Record<string, React.ComponentType> = {
  osi: OSIModelDemo,
  dns: DNSResolutionDemo,
  tcp: TCPHandshakeDemo,
  subnet: SubnetCalcDemo,
  http: HTTPDemo,
  routing: PacketRoutingDemo,
}

export default function ModulePage() {
  const { id } = useParams<{ id: string }>()
  if (!id || !DEMOS[id]) return <Navigate to="/" replace />
  const Demo = DEMOS[id]
  return <Demo />
}
