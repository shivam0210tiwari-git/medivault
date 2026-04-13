import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Activity, ShieldCheck, HeartPulse, CreditCard, Bell, Users, Search, ChevronRight } from 'lucide-react';

interface Alert {
  cardNumber: string;
  bpm: number;
  impactG: number;
  timestamp: string;
}

interface PatientRecord {
  id: string;
  date: string;
  type: string;
  doctor: string;
  hospital: string;
  description: string;
}

function App() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'patients'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Attempting to connect to the backend server (even if not running locally yet)
    const socket: Socket = io('http://localhost:3000', { reconnectionAttempts: 3 });

    socket.on('connect', () => console.log('Connected to socket!'));
    
    socket.on('emergency:incoming', (data: Alert) => {
      setAlerts((prev) => [data, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const clearAlerts = () => setAlerts([]);

  // Mock patient data for the dashboard
  const mockRecords: PatientRecord[] = [
    { id: '1', date: '2026-03-12', type: 'Diagnosis', doctor: 'Dr. Emily Chen', hospital: 'General Hospital', description: 'Mild Hypertension diagnosed.' },
    { id: '2', date: '2026-01-05', type: 'Lab Report', doctor: 'Dr. S. Patel', hospital: 'City Labs', description: 'Complete Blood Count (CBC) - Normal' }
  ];

  return (
    <div className="flex h-screen w-full bg-slate-900 text-slate-100 font-sans selection:bg-blue-500/30">
      
      {/* Sidebar Navigation */}
      <aside className="w-72 bg-slate-950 border-r border-slate-800 flex flex-col relative z-20">
        <div className="p-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <ShieldCheck className="text-white h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400 tracking-tight">
            MediVault
          </h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'overview' ? 'bg-blue-600/10 text-blue-400 font-semibold border border-blue-500/20 shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>
            <Activity size={20} />
            Emergency Hub
            {alerts.length > 0 && (
              <span className="ml-auto bg-red-500/20 text-red-400 text-xs py-1 px-2.5 rounded-full font-bold animate-pulse">
                {alerts.length}
              </span>
            )}
          </button>
          
          <button 
            onClick={() => setActiveTab('patients')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === 'patients' ? 'bg-blue-600/10 text-blue-400 font-semibold border border-blue-500/20 shadow-inner' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>
            <Users size={20} />
            Patient Records
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-all">
            <CreditCard size={20} />
            Wallet & Billing
          </button>
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
              <span className="font-bold text-sm text-slate-300">GH</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">General Hospital</p>
              <p className="text-xs text-green-400 flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                Connected
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-blend-overlay">
        
        {/* Subtle Background Glow */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-indigo-600/10 blur-[100px] rounded-full pointer-events-none"></div>

        {/* Topbar */}
        <header className="h-20 border-b border-slate-800/60 bg-slate-900/50 backdrop-blur-xl flex items-center justify-between px-8 z-10">
          <h2 className="text-xl font-medium text-slate-200 capitalize">
            {activeTab === 'overview' ? 'Live Emergency Console' : 'Patient Management'}
          </h2>
          <div className="flex items-center gap-6">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4" />
              <input 
                type="text" 
                placeholder="Search patient ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800/50 border border-slate-700 text-sm rounded-full pl-10 pr-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all placeholder:text-slate-500 text-slate-200"
              />
            </div>
            <button className="relative p-2 rounded-full hover:bg-slate-800 transition-colors">
              <Bell className="text-slate-400 h-5 w-5" />
              {alerts.length > 0 && <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>}
            </button>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 overflow-y-auto p-8 z-10 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
          
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-6">
                 <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-6 rounded-2xl">
                    <p className="text-slate-400 text-sm font-medium mb-1">Active Alerts</p>
                    <div className="flex items-end justify-between">
                      <h3 className="text-4xl font-bold text-white">{alerts.length}</h3>
                      {alerts.length > 0 ? (
                        <span className="text-red-400 flex items-center text-sm font-semibold">
                          <Activity className="h-4 w-4 mr-1 animate-pulse" /> Critical
                        </span>
                      ) : (
                        <span className="text-green-400 flex items-center text-sm font-semibold">All Clear</span>
                      )}
                    </div>
                 </div>
                 <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-6 rounded-2xl">
                    <p className="text-slate-400 text-sm font-medium mb-1">Patients Connected</p>
                    <div className="flex items-end justify-between">
                      <h3 className="text-4xl font-bold text-white">1,248</h3>
                      <span className="text-blue-400 text-sm font-semibold">+12 today</span>
                    </div>
                 </div>
                 <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-sm p-6 rounded-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 pointer-events-none group-hover:scale-105 transition-transform duration-700"></div>
                    <p className="text-slate-400 text-sm font-medium mb-1">System Status</p>
                    <div className="flex items-center gap-3 mt-1">
                      <div className="h-3 w-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]"></div>
                      <h3 className="text-xl font-semibold text-white tracking-wide">Operational</h3>
                    </div>
                 </div>
              </div>

              {/* Alert Feed */}
              <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl">
                <div className="px-6 py-5 border-b border-slate-700/50 flex items-center justify-between bg-slate-800/30">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <HeartPulse className="text-red-500" />
                    Live Incident Feed
                  </h3>
                  {alerts.length > 0 && (
                    <button onClick={clearAlerts} className="text-xs font-semibold text-slate-400 hover:text-slate-200 uppercase tracking-wider transition-colors bg-slate-700/50 px-3 py-1.5 rounded-lg">
                      Clear Resolved
                    </button>
                  )}
                </div>
                
                <div className="p-6">
                  {alerts.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="h-16 w-16 rounded-full bg-slate-800/80 mx-auto flex items-center justify-center mb-4 border border-slate-700">
                        <ShieldCheck className="h-8 w-8 text-green-500 opacity-80" />
                      </div>
                      <p className="text-slate-300 font-medium">No Active Emergencies.</p>
                      <p className="text-slate-500 text-sm mt-1">Waiting for hardware telemetry signals...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {alerts.map((alert, idx) => (
                        <div key={idx} className="group relative bg-slate-950/50 border border-red-500/30 rounded-xl p-5 hover:border-red-500/60 transition-colors shadow-lg overflow-hidden">
                          {/* Alert background glow */}
                          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 blur-[40px] pointer-events-none group-hover:bg-red-500/20 transition-all"></div>
                          
                          <div className="flex items-start justify-between relative z-10">
                            <div>
                              <div className="flex items-center gap-3 mb-2">
                                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest shadow-[0_0_10px_rgba(239,68,68,0.4)]">Critical Impact</span>
                                <span className="text-slate-400 text-xs font-mono">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                              </div>
                              <p className="text-xl font-bold font-mono text-slate-100 tracking-tight">{alert.cardNumber}</p>
                              
                              <div className="flex gap-6 mt-4">
                                <div className="bg-slate-900 rounded-lg px-3 py-2 border border-slate-800">
                                  <p className="text-xs text-slate-400 mb-1">Heart Rate</p>
                                  <p className="text-lg font-bold text-red-400 font-mono tracking-tight">{alert.bpm} <span className="text-xs text-red-500/70">BPM</span></p>
                                </div>
                                <div className="bg-slate-900 rounded-lg px-3 py-2 border border-slate-800">
                                  <p className="text-xs text-slate-400 mb-1">G-Force</p>
                                  <p className="text-lg font-bold text-yellow-400 font-mono tracking-tight">{alert.impactG} <span className="text-xs text-yellow-500/70">G</span></p>
                                </div>
                                <div className="bg-slate-900 rounded-lg px-3 py-2 border border-slate-800 flex items-center justify-center">
                                  <button className="text-blue-400 text-sm font-semibold hover:text-blue-300 flex items-center">
                                    View Patient Data <ChevronRight className="h-4 w-4 ml-1" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            <button className="bg-red-600 hover:bg-red-500 text-white font-medium px-6 py-2.5 rounded-lg shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)] transition-all flex items-center gap-2 text-sm">
                              Dispatch Ambulance
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'patients' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               {/* Search Result / Patient View */}
               <div className="bg-slate-800/40 border border-slate-700/50 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl">
                  <div className="p-6 border-b border-slate-700/50 flex justify-between items-start">
                    <div className="flex gap-6 items-center">
                      <div className="w-20 h-20 bg-slate-700 rounded-full border-[3px] border-slate-600 flex items-center justify-center relative shadow-inner overflow-hidden">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=1e293b" alt="Avatar" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold mb-1 text-white">John Doe</h2>
                        <div className="flex items-center gap-3 text-slate-400 font-mono text-sm">
                          <span className="bg-slate-900 px-2 py-1 rounded border border-slate-700 text-blue-400">ID: MV-2026-00458312</span>
                          <span>DOB: 1985-04-12</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                       <span className="bg-red-500/10 text-red-400 border border-red-500/20 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                         Blood: O-
                       </span>
                       <span className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                         Alergy: Penicillin
                       </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-slate-200">Medical History</h3>
                      <button className="bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm shadow-lg shadow-blue-600/20">
                        + Add Record
                      </button>
                    </div>

                    <div className="overflow-hidden border border-slate-700/50 rounded-xl">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                          <tr>
                            <th className="px-6 py-4 font-medium border-b border-slate-700/50">Date</th>
                            <th className="px-6 py-4 font-medium border-b border-slate-700/50">Type</th>
                            <th className="px-6 py-4 font-medium border-b border-slate-700/50">Provider</th>
                            <th className="px-6 py-4 font-medium border-b border-slate-700/50 border-r border-slate-700/50 hidden md:table-cell">Notes</th>
                            <th className="px-6 py-4 font-medium border-b border-slate-700/50">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80 bg-slate-900/40 text-slate-300">
                          {mockRecords.map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-800/50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">{rec.date}</td>
                              <td className="px-6 py-4">
                                <span className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded border border-blue-500/20 text-xs font-semibold">
                                  {rec.type}
                                </span>
                              </td>
                              <td className="px-6 py-4">{rec.doctor} <br/><span className="text-xs text-slate-500">{rec.hospital}</span></td>
                              <td className="px-6 py-4 text-slate-400 hidden md:table-cell">{rec.description}</td>
                              <td className="px-6 py-4">
                                <button className="text-blue-400 hover:text-white font-medium text-sm transition-colors">View PDF</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
               </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default App;
