import { LayoutDashboard, Map as MapIcon, FileText, ShieldAlert, Settings } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const menus = [
        { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
        { id: 'map', icon: MapIcon, label: 'Tactical Map' },
        { id: 'reports', icon: FileText, label: 'Incident Vault' },
    ];

    return (
        <div className="w-20 lg:w-72 bg-slate-950 border-r border-slate-900 flex flex-col p-6 transition-all">
            <div className="mb-12 flex items-center gap-4">
                <div className="bg-primary w-10 h-10 rounded-2xl flex items-center justify-center shadow-glow-blue">
                    <ShieldAlert className="text-white" size={20} />
                </div>
                <div className="hidden lg:block">
                    <span className="font-black text-2xl tracking-tighter text-white">SAFE<span className="text-primary">G</span></span>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Neural Mesh v4.0</p>
                </div>
            </div>
            
            <nav className="flex-1 space-y-3">
                {menus.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${activeTab === item.id 
                            ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm' 
                            : 'text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
                        }`}
                    >
                        <item.icon size={22} className={activeTab === item.id ? "animate-pulse" : ""} />
                        <span className="hidden lg:block font-bold text-sm tracking-tight">{item.label}</span>
                    </button>
                ))}
            </nav>

            <div className="pt-6 border-t border-slate-900">
                <button className="w-full flex items-center gap-4 p-4 text-slate-500 hover:text-slate-300 transition-colors">
                    <Settings size={22} />
                    <span className="hidden lg:block font-bold text-sm tracking-tight">System Config</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;