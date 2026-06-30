import React, { useState } from 'react';
import axios from 'axios';
import { X, ShieldAlert, PackagePlus, Briefcase, DollarSign, Activity } from 'lucide-react';

export default function PlayerModal({ player, onClose, serverConfig, refreshPlayers }) {
    const { ip, port, rconPassword } = serverConfig;
    const [loading, setLoading] = useState(false);
    const [framework, setFramework] = useState('qbcore');

    const executeAction = async (command, successMessage) => {
        setLoading(true);
        try {
            await axios.post('/api/server/action', { ip, port, rconPassword, command });
            alert(successMessage);
            refreshPlayers();
            onClose();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to execute command');
        } finally {
            setLoading(false);
        }
    };

    const handleGiveItem = () => {
        const item = prompt("Enter item name:");
        if (!item) return;
        const amount = prompt("Enter amount:", "1") || "1";
        
        const cmd = framework === 'qbcore' ? `giveitem ${player.id} ${item} ${amount}` : `giveitem ${player.id} ${item} ${amount}`; // Usually same for ESX
        executeAction(cmd, `Gave ${amount}x ${item} to ${player.name}`);
    };

    const handleSetJob = () => {
        const job = prompt("Enter job name:");
        if (!job) return;
        const grade = prompt("Enter job grade:", "0") || "0";
        
        const cmd = `setjob ${player.id} ${job} ${grade}`;
        executeAction(cmd, `Set job for ${player.name} to ${job} (${grade})`);
    };

    const handleSetMoney = () => {
        const type = prompt("Enter account type (cash, bank, crypto):", "cash");
        if (!type) return;
        const amount = prompt("Enter amount:");
        if (!amount) return;
        
        const cmd = framework === 'qbcore' ? `setmoney ${player.id} ${type} ${amount}` : `setaccountmoney ${player.id} ${type} ${amount}`;
        executeAction(cmd, `Set ${type} balance for ${player.name} to ${amount}`);
    };

    const handleRevive = () => {
        executeAction(`revive ${player.id}`, `${player.name} revived`);
    };

    const handleBan = () => {
        const time = prompt("Enter ban duration (e.g. 1h, 1d, permanent):", "permanent");
        if (!time) return;
        const reason = prompt("Enter ban reason:");
        if (!reason) return;
        
        // Very basic ban format. Custom anti-cheats might need different formats.
        executeAction(`ban ${player.id} ${time} ${reason}`, `${player.name} banned`);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up">
            <div className="glass-card w-full max-w-2xl rounded-2xl overflow-hidden relative shadow-2xl shadow-indigo-900/20 border border-gray-700/50">
                <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-700 rounded-lg transition z-10">
                    <X className="w-5 h-5" />
                </button>

                <div className="p-8 border-b border-gray-800/50 bg-gray-900/40">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white">{player.name}</h2>
                            <p className="text-gray-400 mt-1">Player ID: #{player.id} • Ping: {player.ping}ms</p>
                        </div>
                        <div className="bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">
                            <select 
                                className="bg-transparent text-indigo-300 text-sm font-medium outline-none cursor-pointer"
                                value={framework}
                                onChange={(e) => setFramework(e.target.value)}
                            >
                                <option value="qbcore" className="bg-gray-900 text-white">QBCore Framework</option>
                                <option value="esx" className="bg-gray-900 text-white">ESX Framework</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Item & Economy Controls */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-2">Item & Economy Control</h3>
                        
                        <button onClick={handleGiveItem} disabled={loading} className="w-full flex items-center space-x-3 p-3 bg-gray-800/50 hover:bg-indigo-500/20 border border-gray-700/50 hover:border-indigo-500/30 rounded-xl transition text-gray-200 hover:text-indigo-300 group">
                            <div className="p-2 bg-gray-900 rounded-lg group-hover:bg-indigo-500/20 transition"><PackagePlus className="w-4 h-4" /></div>
                            <span className="font-medium">Give Item</span>
                        </button>
                        
                        <button onClick={handleSetJob} disabled={loading} className="w-full flex items-center space-x-3 p-3 bg-gray-800/50 hover:bg-emerald-500/20 border border-gray-700/50 hover:border-emerald-500/30 rounded-xl transition text-gray-200 hover:text-emerald-300 group">
                            <div className="p-2 bg-gray-900 rounded-lg group-hover:bg-emerald-500/20 transition"><Briefcase className="w-4 h-4" /></div>
                            <span className="font-medium">Set Job / Gang</span>
                        </button>
                        
                        <button onClick={handleSetMoney} disabled={loading} className="w-full flex items-center space-x-3 p-3 bg-gray-800/50 hover:bg-amber-500/20 border border-gray-700/50 hover:border-amber-500/30 rounded-xl transition text-gray-200 hover:text-amber-300 group">
                            <div className="p-2 bg-gray-900 rounded-lg group-hover:bg-amber-500/20 transition"><DollarSign className="w-4 h-4" /></div>
                            <span className="font-medium">Set Money / Bank</span>
                        </button>
                    </div>

                    {/* Admin Actions */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-2">Admin Actions</h3>
                        
                        <button onClick={handleRevive} disabled={loading} className="w-full flex items-center space-x-3 p-3 bg-gray-800/50 hover:bg-blue-500/20 border border-gray-700/50 hover:border-blue-500/30 rounded-xl transition text-gray-200 hover:text-blue-300 group">
                            <div className="p-2 bg-gray-900 rounded-lg group-hover:bg-blue-500/20 transition"><Activity className="w-4 h-4" /></div>
                            <span className="font-medium">Revive Player</span>
                        </button>

                        <button onClick={handleBan} disabled={loading} className="w-full flex items-center space-x-3 p-3 bg-red-900/10 hover:bg-red-500/20 border border-red-900/30 hover:border-red-500/30 rounded-xl transition text-red-400 group">
                            <div className="p-2 bg-gray-900 rounded-lg group-hover:bg-red-500/20 transition"><ShieldAlert className="w-4 h-4" /></div>
                            <span className="font-medium">Ban Player</span>
                        </button>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-800/50 bg-gray-900/60">
                    <div className="flex flex-wrap gap-2">
                        <span className="text-xs text-gray-500 font-medium uppercase mb-1 w-full">Identifiers:</span>
                        {player.identifiers.map((id, idx) => (
                            <span key={idx} className="text-xs px-2.5 py-1 bg-gray-800 rounded-md text-gray-400 border border-gray-700">
                                {id}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
