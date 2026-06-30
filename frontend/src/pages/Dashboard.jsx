import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { LogOut, RefreshCw, Megaphone, Users, Server, Activity, ShieldAlert, X, TerminalSquare, Settings2 } from 'lucide-react';
import PlayerModal from '../components/PlayerModal';

export default function Dashboard() {
    const { logout } = useContext(AuthContext);
    const [serverIp, setServerIp] = useState('');
    const [serverPort, setServerPort] = useState('30120');
    const [rconPassword, setRconPassword] = useState('');
    const [connected, setConnected] = useState(false);
    
    const [players, setPlayers] = useState([]);
    const [serverInfo, setServerInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedPlayer, setSelectedPlayer] = useState(null);

    const connectToServer = async (e) => {
        if(e) e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await axios.post('/api/server/connect', { ip: serverIp, port: serverPort });
            setServerInfo(res.data.info);
            setPlayers(res.data.players);
            setConnected(true);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to connect. Ensure IP and Port are correct.');
            setConnected(false);
        } finally {
            setLoading(false);
        }
    };

    const fetchPlayers = async () => {
        setLoading(true);
        try {
            const res = await axios.post('/api/server/players', { ip: serverIp, port: serverPort });
            setPlayers(res.data);
        } catch (err) {
            setError('Lost connection while fetching players.');
        } finally {
            setLoading(false);
        }
    };

    const handleCustomRcon = async () => {
        const command = prompt("Enter RCON command to execute:");
        if (!command) return;
        try {
            const res = await axios.post('/api/server/action', { ip: serverIp, port: serverPort, rconPassword, command });
            alert(`Result:\n${res.data.message}`);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to execute command');
        }
    };

    const handleAnnounce = async () => {
        const message = prompt("Enter announcement message:");
        if (!message) return;
        try {
            await axios.post('/api/server/announce', { ip: serverIp, port: serverPort, rconPassword, message });
            alert('Announcement sent');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to send announcement');
        }
    };

    if (!connected) {
        return (
            <div className="flex items-center justify-center min-h-screen p-4 relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/10 blur-[120px] rounded-full pointer-events-none"></div>
                
                <div className="glass-card w-full max-w-lg p-10 rounded-2xl relative z-10">
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center space-x-3">
                            <Server className="w-8 h-8 text-indigo-400" />
                            <h2 className="text-2xl font-bold">Connect Server</h2>
                        </div>
                        <button onClick={logout} className="text-gray-500 hover:text-white transition">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>

                    {error && (
                        <div className="p-4 mb-6 text-sm text-red-300 bg-red-900/20 border border-red-800/50 rounded-xl flex items-start space-x-3">
                            <ShieldAlert className="w-5 h-5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={connectToServer} className="space-y-6">
                        <div className="flex space-x-4">
                            <div className="flex-1 space-y-1">
                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Server IP Address</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white placeholder-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    placeholder="e.g. 192.168.1.50"
                                    value={serverIp}
                                    onChange={(e) => setServerIp(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="w-28 space-y-1">
                                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Port</label>
                                <input 
                                    type="text" 
                                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    value={serverPort}
                                    onChange={(e) => setServerPort(e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">RCON Password (Optional)</label>
                            <input 
                                type="password" 
                                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white placeholder-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                placeholder="Leave blank if configured in .env"
                                value={rconPassword}
                                onChange={(e) => setRconPassword(e.target.value)}
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-indigo-900/20 transition-all duration-300 disabled:opacity-70 flex justify-center items-center space-x-2"
                        >
                            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <span>Connect Dashboard</span>}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="glass sticky top-0 z-50 border-b border-gray-800/50 px-6 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <div className="bg-indigo-500/20 p-2 rounded-xl border border-indigo-500/30">
                        <Activity className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white leading-tight">
                            {serverInfo?.vars?.sv_projectName || 'FiveM Server'}
                        </h1>
                        <div className="flex items-center space-x-2 mt-0.5">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-xs text-gray-400">{serverIp}:{serverPort}</span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center space-x-4">
                    <button 
                        onClick={() => setConnected(false)}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-700 rounded-lg transition"
                    >
                        Disconnect
                    </button>
                    <button 
                        onClick={logout}
                        className="p-2 text-gray-400 hover:text-white bg-gray-800/50 hover:bg-red-900/50 hover:text-red-400 rounded-lg transition"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Sidebar Stats */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="glass-card p-6 rounded-2xl">
                        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">Online Players</h3>
                        <div className="text-4xl font-bold text-white flex items-baseline space-x-2">
                            <span>{players.length}</span>
                            <span className="text-lg text-gray-500 font-medium">/ {serverInfo?.vars?.sv_maxClients || '32'}</span>
                        </div>
                    </div>
                    
                    <div className="glass-card p-6 rounded-2xl">
                        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <button onClick={handleAnnounce} className="w-full flex items-center justify-between p-3 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-xl transition text-indigo-300 hover:text-indigo-200">
                                <span className="font-medium">Global Announce</span>
                                <Megaphone className="w-4 h-4" />
                            </button>
                            <button onClick={handleCustomRcon} className="w-full flex items-center justify-between p-3 bg-fuchsia-500/10 hover:bg-fuchsia-500/20 border border-fuchsia-500/20 rounded-xl transition text-fuchsia-300 hover:text-fuchsia-200">
                                <span className="font-medium">Custom RCON</span>
                                <TerminalSquare className="w-4 h-4" />
                            </button>
                            <button onClick={fetchPlayers} className="w-full flex items-center justify-between p-3 bg-gray-800/50 hover:bg-gray-700 border border-gray-700/50 rounded-xl transition text-gray-300">
                                <span className="font-medium">Refresh Data</span>
                                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Player Table */}
                <div className="lg:col-span-3">
                    <div className="glass-card rounded-2xl overflow-hidden flex flex-col h-[600px]">
                        <div className="px-6 py-5 border-b border-gray-800/50 flex justify-between items-center bg-gray-900/40">
                            <div className="flex items-center space-x-3">
                                <Users className="w-5 h-5 text-gray-400" />
                                <h3 className="font-semibold text-lg">Active Sessions</h3>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-auto p-4">
                            {players.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                                    <Users className="w-12 h-12 opacity-20" />
                                    <p>No players currently online.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {players.map(player => (
                                        <div key={player.id} className="bg-gray-800/40 hover:bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 transition duration-200 flex flex-col justify-between group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h4 className="font-medium text-white text-lg">{player.name}</h4>
                                                    <p className="text-xs text-gray-500 mt-1">ID: #{player.id} • Ping: {player.ping}ms</p>
                                                </div>
                                                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition duration-200">
                                                    <button onClick={() => setSelectedPlayer(player)} className="p-2 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white rounded-lg transition" title="Manage Player">
                                                        <Settings2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {player.identifiers.slice(0, 2).map((id, idx) => (
                                                    <span key={idx} className="text-[10px] px-2 py-1 bg-gray-900/80 rounded-md text-gray-400 border border-gray-800 truncate max-w-[120px]">
                                                        {id.split(':')[0]}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </main>

            {/* Modals */}
            {selectedPlayer && (
                <PlayerModal 
                    player={selectedPlayer} 
                    onClose={() => setSelectedPlayer(null)} 
                    serverConfig={{ ip: serverIp, port: serverPort, rconPassword }}
                    refreshPlayers={fetchPlayers}
                />
            )}
        </div>
    );
}
