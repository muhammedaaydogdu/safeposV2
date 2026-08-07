import React, { useState } from 'react';
import {
  PhoneCall,
  PhoneIncoming,
  CheckCircle,
  Plus,
  ShoppingBag,
  Info,
  Radio,
  Play,
} from 'lucide-react';
import { CallLog, Customer } from '../types';

interface CallsViewProps {
  callLogs: CallLog[];
  onMarkHandled: (id: number) => void;
  onSelectCustomerForOrder: (cust: Customer) => void;
  onSimulateIncomingCall: (phone: string, name: string) => void;
}

export const CallsView: React.FC<CallsViewProps> = ({
  callLogs,
  onMarkHandled,
  onSelectCustomerForOrder,
  onSimulateIncomingCall,
}) => {
  const [testPhone, setTestPhone] = useState('05329998877');
  const [testName, setTestName] = useState('Canlı Test Müşterisi');

  const handleTestCall = (e: React.FormEvent) => {
    e.preventDefault();
    onSimulateIncomingCall(testPhone, testName);
  };

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto bg-slate-950 text-slate-100">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <PhoneCall className="w-6 h-6 text-amber-400" />
            <span>Arama Takip & MacroDroid Santral Entegrasyonu</span>
          </h1>
          <p className="text-xs text-slate-400">
            Arayan numara tanıma (Caller ID) ve canlı arama bildirim paneli.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-1.5 rounded-full text-xs text-emerald-300 font-semibold">
          <Radio className="w-4 h-4 animate-pulse text-emerald-400" />
          <span>Canlı SSE Dinleyici Aktif</span>
        </div>
      </div>

      {/* Quick Test Call Simulator & MacroDroid Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Test Simulator */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3 shadow-lg">
          <h3 className="text-xs font-bold text-white flex items-center space-x-2">
            <Play className="w-4 h-4 text-emerald-400" />
            <span>Arama Simülatörü (Test Et)</span>
          </h3>
          <p className="text-[11px] text-slate-400">
            Aşağıdaki form üzerinden sisteme gelen bir canlı telefon aramasını simüle edebilirsiniz.
          </p>

          <form onSubmit={handleTestCall} className="space-y-2 text-xs">
            <input
              type="text"
              placeholder="Telefon Numarası"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-800"
            />
            <input
              type="text"
              placeholder="Müşteri Ad Soyad"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className="w-full bg-slate-950 text-white p-2 rounded-xl border border-slate-800"
            />
            <button
              type="submit"
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-md transition flex items-center justify-center space-x-1.5"
            >
              <PhoneIncoming className="w-4 h-4" />
              <span>Gelen Arama Tetikle</span>
            </button>
          </form>
        </div>

        {/* MacroDroid Integration Info */}
        <div className="lg:col-span-2 bg-slate-900 p-5 rounded-2xl border border-slate-800 space-y-3 shadow-lg">
          <h3 className="text-xs font-bold text-white flex items-center space-x-2">
            <Info className="w-4 h-4 text-blue-400" />
            <span>MacroDroid / Android Telefon Webhook Kurulumu</span>
          </h3>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Telefonunuza gelen aramaları otomatik olarak SafePos ekranına düşürmek için MacroDroid veya Tasker uygulamasında HTTP POST isteği oluşturun:
          </p>
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-300 space-y-1 overflow-x-auto">
            <p>POST http://[BILGISAYAR_IP]:3000/musteri-kaydet</p>
            <p className="text-slate-400">Content-Type: application/json</p>
            <p className="text-amber-300">{`{"telefon": "[call_number]", "ad_soyad": "[call_name]", "kayit_tipi": "ARAMA"}`}</p>
          </div>
        </div>

      </div>

      {/* Call Logs Table / Cards */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Son Gelen Çağrı Kayıtları ({callLogs.length})</h3>
        </div>

        <div className="divide-y divide-slate-800">
          {callLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              Henüz çağrı kaydı yok.
            </div>
          ) : (
            callLogs.map((log) => (
              <div
                key={log.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                  !log.handled ? 'bg-amber-500/10' : 'hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    !log.handled ? 'bg-amber-500 text-slate-950 font-bold animate-pulse' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <PhoneIncoming className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-white">{log.full_name}</span>
                      <span className="text-xs font-mono font-bold text-amber-400">{log.phone}</span>
                      {!log.handled && (
                        <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-amber-500 text-slate-950 uppercase">
                          Yeni Arama
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(log.created_at).toLocaleString('tr-TR')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      if (!log.handled) onMarkHandled(log.id);
                      onSelectCustomerForOrder(
                        log.customer || {
                          id: Date.now(),
                          phone: log.phone,
                          full_name: log.full_name,
                          address: '',
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString(),
                        }
                      );
                    }}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center space-x-1.5 transition"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Sipariş Al</span>
                  </button>

                  {!log.handled && (
                    <button
                      onClick={() => onMarkHandled(log.id)}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition"
                    >
                      İşlendi İşaretle
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
