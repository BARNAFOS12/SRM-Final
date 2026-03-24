import { useState, useEffect } from 'react'
import { 
  Users, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Search,
  Plus,
  BarChart3,
  DollarSign,
  AlertCircle,
  Loader2
} from 'lucide-react'
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalContributors: 0,
    totalRevenue: 0,
    pendingDebt: 0,
    activeTaxes: 0
  })
  const [chartData, setChartData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [contRes, payRes, charRes, taxRes] = await Promise.all([
        supabase.from('contributors').select('*', { count: 'exact', head: true }).eq('status', 'Activo'),
        supabase.from('payments').select('amount, payment_date'),
        supabase.from('charges').select('amount').eq('status', 'Pendiente'),
        supabase.from('tax_types').select('*', { count: 'exact', head: true }).eq('status', 'Activo')
      ])

      const totalRevenue = (payRes.data || []).reduce((sum, p) => sum + p.amount, 0)
      const pendingDebt = (charRes.data || []).reduce((sum, c) => sum + c.amount, 0)

      setStats({
        totalContributors: contRes.count || 0,
        totalRevenue,
        pendingDebt,
        activeTaxes: taxRes.count || 0
      })

      // Prepare chart data (group by month)
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
      const grouped = (payRes.data || []).reduce((acc: any, p) => {
        const month = new Date(p.payment_date).getMonth()
        acc[month] = (acc[month] || 0) + p.amount
        return acc
      }, {})

      const formattedChart = months.map((m, i) => ({
        name: m,
        value: grouped[i] || 0
      }))

      setChartData(formattedChart)
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground font-medium">Sincronizando datos en tiempo real...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h1 className="text-4xl font-black tracking-tight text-zinc-900 dark:text-white">Resumen Municipal</h1>
          <p className="text-muted-foreground mt-1 text-lg">Visualiza el estado financiero de tus rentas en tiempo real.</p>
        </div>
        <div className="flex bg-muted rounded-2xl p-1 shadow-inner border border-white/10">
          <button className="px-6 py-2 bg-white dark:bg-zinc-800 rounded-xl shadow-sm text-sm font-bold transition-all">Hoy</button>
          <button className="px-6 py-2 text-muted-foreground text-sm font-bold hover:text-foreground transition-all">Este Mes</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Users} 
          label="Contribuyentes" 
          value={stats.totalContributors.toString()} 
          change="+12%" 
          positive={true} 
          color="indigo" 
        />
        <StatCard 
          icon={TrendingUp} 
          label="Recaudado Total" 
          value={`$${stats.totalRevenue.toLocaleString()}`} 
          change="+8.4%" 
          positive={true} 
          color="emerald" 
        />
        <StatCard 
          icon={AlertCircle} 
          label="Deuda Pendiente" 
          value={`$${stats.pendingDebt.toLocaleString()}`} 
          change="+2.1%" 
          positive={false} 
          color="rose" 
        />
        <StatCard 
          icon={BarChart3} 
          label="Impuestos Activos" 
          value={stats.activeTaxes.toString()} 
          change="Sostenido" 
          positive={true} 
          color="amber" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-effect p-8 rounded-[2.5rem] border border-white/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5"><TrendingUp className="w-40 h-40" /></div>
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h3 className="text-xl font-black flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-emerald-500" /> Tendencia de Recaudación
            </h3>
            <div className="text-xs font-bold text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-white/10">
              Datos 2024
            </div>
          </div>
          <div className="h-[350px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.5} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }}
                  tickFormatter={(val) => `$${(val / 1000)}k`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    borderRadius: '1.5rem', 
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    backdropFilter: 'blur(10px)',
                    fontWeight: 'bold',
                    fontSize: '12px'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-effect p-8 rounded-[2.5rem] border border-white/20 shadow-2xl space-y-8 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xl font-black">Acciones Rápidas</h3>
            <div className="grid grid-cols-1 gap-3">
              <QuickAction icon={Plus} label="Nuevo Contribuyente" color="indigo" />
              <QuickAction icon={Search} label="Consultar Deuda" color="zinc" />
              <QuickAction icon={DollarSign} label="Registrar Pago" color="emerald" />
            </div>
          </div>
          
          <div className="bg-indigo-600 rounded-[2rem] p-8 text-white relative overflow-hidden group shadow-xl shadow-indigo-200 cursor-pointer">
             <div className="absolute top-0 right-0 p-4 opacity-20 transform group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">
               <ArrowUpRight className="w-20 h-20" />
             </div>
             <p className="text-indigo-100 font-bold uppercase tracking-widest text-[10px]">Optimiza tu gestión</p>
             <h4 className="text-2xl font-black mt-2 leading-tight">Configura Alertas de Vencimiento</h4>
             <button className="mt-6 px-6 py-3 bg-white text-indigo-600 rounded-xl font-black text-sm group-hover:bg-emerald-50 transition-colors">Empezar Ahora</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, change, positive, color }: any) {
  const colors: any = {
    indigo: "from-indigo-500/20 to-indigo-600/5 text-indigo-600 border-indigo-500/20",
    emerald: "from-emerald-500/20 to-emerald-600/5 text-emerald-600 border-emerald-500/20",
    rose: "from-rose-500/20 to-rose-600/5 text-rose-600 border-rose-500/20",
    amber: "from-amber-500/20 to-amber-600/5 text-amber-600 border-amber-500/20",
    zinc: "from-zinc-500/20 to-zinc-600/5 text-zinc-600 border-zinc-500/20",
  }

  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -5 }}
      className={cn(
        "bg-gradient-to-br p-6 rounded-[2rem] border-2 shadow-sm transition-all relative overflow-hidden group",
        colors[color]
      )}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm dark:bg-zinc-900 group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5" />
        </div>
        <div className={cn(
          "flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full",
          positive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
        )}>
          {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <div>
        <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400 group-hover:text-foreground transition-colors">{label}</p>
        <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white mt-1">{value}</h2>
      </div>
    </motion.div>
  )
}

function QuickAction({ icon: Icon, label, color }: any) {
  const colors: any = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-600 hover:text-white",
    zinc: "bg-zinc-50 text-zinc-600 border-zinc-100 hover:bg-zinc-900 hover:text-white",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-600 hover:text-white",
  }

  return (
    <button className={cn(
      "w-full flex items-center gap-4 p-4 rounded-2xl border-2 font-black text-sm transition-all active:scale-95 group shadow-sm",
      colors[color]
    )}>
      <div className="p-2 rounded-xl bg-white group-hover:bg-white/10 shadow-sm transition-colors">
        <Icon className="w-4 h-4" />
      </div>
      {label}
    </button>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ')
}
