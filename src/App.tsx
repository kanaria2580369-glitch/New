import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import OSIModelDemo from './components/demos/OSIModelDemo'
import DNSResolutionDemo from './components/demos/DNSResolutionDemo'
import TCPHandshakeDemo from './components/demos/TCPHandshakeDemo'
import SubnetCalcDemo from './components/demos/SubnetCalcDemo'
import HTTPDemo from './components/demos/HTTPDemo'
import PacketRoutingDemo from './components/demos/PacketRoutingDemo'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/osi" element={<OSIModelDemo />} />
            <Route path="/dns" element={<DNSResolutionDemo />} />
            <Route path="/tcp" element={<TCPHandshakeDemo />} />
            <Route path="/subnet" element={<SubnetCalcDemo />} />
            <Route path="/http" element={<HTTPDemo />} />
            <Route path="/routing" element={<PacketRoutingDemo />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
