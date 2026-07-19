
import React from 'react';
import { ConnectionStatus, SensorData } from '../types';
import { Power, PowerOff, Loader2 } from 'lucide-react';

interface Props {
  onDataReceived: (data: SensorData) => void;
  onStatusChange: (status: ConnectionStatus) => void;
  status: ConnectionStatus;
}

const SerialConnector: React.FC<Props> = ({ onDataReceived, onStatusChange, status }) => {
  // Fix: Cannot find name 'SerialPort'. Using any since SerialPort is not in default lib.
  const [port, setPort] = React.useState<any>(null);

  const connect = async () => {
    if (!('serial' in navigator)) {
      alert('Web Serial API not supported in this browser. Try Chrome or Edge.');
      return;
    }

    try {
      onStatusChange(ConnectionStatus.CONNECTING);
      const selectedPort = await (navigator as any).serial.requestPort();
      await selectedPort.open({ baudRate: 115200 });
      setPort(selectedPort);
      onStatusChange(ConnectionStatus.CONNECTED);

      const decoder = new TextDecoderStream();
      const inputDone = (selectedPort as any).readable.pipeTo(decoder.writable);
      const inputStream = decoder.readable;
      const reader = inputStream.getReader();

      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          try {
            const cleanLine = line.trim();
            if (cleanLine.startsWith('{') && cleanLine.endsWith('}')) {
              const data = JSON.parse(cleanLine);
              onDataReceived({
                ...data,
                timestamp: Date.now()
              });
            }
          } catch (e) {
            console.warn("Malformed serial data received:", line);
          }
        }
      }
    } catch (error) {
      console.error(error);
      onStatusChange(ConnectionStatus.ERROR);
      setPort(null);
    }
  };

  const disconnect = async () => {
    if (port) {
      try {
        await port.close();
      } catch (e) {
        console.error("Error closing port", e);
      }
      setPort(null);
      onStatusChange(ConnectionStatus.DISCONNECTED);
    }
  };

  if (status === ConnectionStatus.CONNECTED) {
    return (
      <button 
        onClick={disconnect}
        className="flex items-center space-x-2 bg-rose-500/10 text-rose-400 px-4 py-2 rounded-xl border border-rose-500/20 hover:bg-rose-500/20 transition-all font-semibold"
      >
        <PowerOff className="w-4 h-4" />
        <span>Disconnect</span>
      </button>
    );
  }

  return (
    <button 
      onClick={connect}
      disabled={status === ConnectionStatus.CONNECTING}
      className="flex items-center space-x-2 bg-emerald-500 text-white px-5 py-2.5 rounded-xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 font-bold disabled:opacity-50"
    >
      {status === ConnectionStatus.CONNECTING ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Power className="w-4 h-4" />
      )}
      <span>{status === ConnectionStatus.CONNECTING ? 'Connecting...' : 'Connect ESP32'}</span>
    </button>
  );
};

export default SerialConnector;
