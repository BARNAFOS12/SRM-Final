import { useState, useEffect } from 'react'
import { Search, Download, Filter, Calendar, DollarSign, Loader2, User, Tag, Printer, FileSpreadsheet } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface PaymentReport {
  id: string
  amount: number
  payment_method: string
  payment_date: string
  contributors: { name: string; id_number: string }
  notes: string
}

export default function Reportes() {
  const [payments, setPayments] = useState<PaymentReport[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMethod, setFilterMethod] = useState('Todos')

  const fetchPayments = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          contributors ( name, id_number )
        `)
        .order('payment_date', { ascending: false })

      if (error) throw error
      setPayments(data as any || [])
    } catch (error) {
      console.error('Error fetching reports:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments()
  }, [])

  const filteredPayments = payments.filter(p => {
    const matchesSearch = p.contributors.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.contributors.id_number.includes(searchTerm)
    const matchesMethod = filterMethod === 'Todos' || p.payment_method === filterMethod
    return matchesSearch && matchesMethod
  })

  const totalCollected = filteredPayments.reduce((sum, p) => sum + p.amount, 0)

  const handleExport = () => {
    // Basic CSV Export logic
    const headers = ['ID', 'Contribuyente', 'Monto', 'Método', 'Fecha', 'Notas']
    const csvContent = [
      headers.join(','),
      ...filteredPayments.map(p => [
        p.id.slice(0, 8),
        `"${p.contributors.name}"`,
        p.amount,
        p.payment_method,
        new Date(p.payment_date).toLocaleDateString(),
        `"${p.notes || ''}"`
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `reporte_recaudacion_${new Date().toISOString().slice(0, 10)}.csv`)
    link.click()
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h1 className="text-3xl font-bold tracking-tight">Reportes de Recaudación</h1>
          <p className="text-muted-foreground">Historial detallado de transacciones y auditoría financiera.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-6 py-3 bg-muted hover:bg-muted/80 rounded-2xl font-bold transition-all text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" /> Exportar CSV
          </button>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all text-sm"
          >
            <Printer className="w-4 h-4" /> Imprimir
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-effect p-6 rounded-3xl border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5"><DollarSign className="w-16 h-16" /></div>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Recaudado (Filtro)</p>
          <h3 className="text-3xl font-black mt-2 text-emerald-600">${totalCollected.toLocaleString()}</h3>
        </div>
        <div className="glass-effect p-6 rounded-3xl border border-white/10">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Transacciones</p>
          <h3 className="text-3xl font-black mt-2">{filteredPayments.length}</h3>
        </div>
        <div className="glass-effect p-6 rounded-3xl border border-white/10">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Promedio Pago</p>
          <h3 className="text-3xl font-black mt-2 text-indigo-600">
            ${filteredPayments.length > 0 ? (totalCollected / filteredPayments.length).toLocaleString(undefined, { maximumFractionDigits: 0 }) : '0'}
          </h3>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="glass-effect p-4 rounded-2xl flex items-center gap-4 flex-1 border border-white/10">
          <Search className="w-4 h-4 text-muted-foreground ml-2" />
          <input
            type="text"
            placeholder="Buscar por contribuyente o ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent border-none outline-none text-sm w-full"
          />
        </div>
        <div className="glass-effect p-2 rounded-2xl flex items-center gap-2 border border-white/10">
          <Filter className="w-4 h-4 text-muted-foreground ml-3" />
          <div className="flex gap-1">
            {['Todos', 'Efectivo', 'Tarjeta', 'Transferencia'].map((m) => (
              <button
                key={m}
                onClick={() => setFilterMethod(m)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all",
                  filterMethod === m ? "bg-primary text-white" : "hover:bg-muted"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-effect rounded-3xl overflow-hidden shadow-xl border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">ID Recibo</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Contribuyente</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Fecha</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Método</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">No hay registros que coincidan con los filtros.</td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <motion.tr layout key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-5 font-mono text-[10px] text-muted-foreground">#{p.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-6 py-5">
                      <p className="font-bold text-sm">{p.contributors.name}</p>
                      <p className="text-[10px] text-muted-foreground">{p.contributors.id_number}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm flex items-center gap-1"><Calendar className="w-3 h-3 text-muted-foreground" /> {new Date(p.payment_date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 bg-muted rounded-full text-[10px] font-bold uppercase">{p.payment_method}</span>
                    </td>
                    <td className="px-6 py-5 text-right font-black text-emerald-600 text-lg">
                      ${p.amount.toLocaleString()}
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
