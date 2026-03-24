import { useState, useEffect } from 'react'
import { FileText, Search, Calendar, DollarSign, Loader2, PlayCircle, CheckCircle2, AlertCircle, Clock } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface ChargeWithDetails {
  id: string
  period: string
  amount: number
  due_date: string
  status: string
  contributors: { name: string; id_number: string }
  tax_types: { name: string }
}

export default function Cargos() {
  const [charges, setCharges] = useState<ChargeWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const fetchCharges = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('charges')
        .select(`
          *,
          contributors ( name, id_number ),
          tax_types:obligations ( tax_types ( name ) )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      // Cleanup the nested join structure for convenience
      const formattedData = (data as any[]).map(c => ({
        ...c,
        tax_types: c.tax_types.tax_types
      }))
      
      setCharges(formattedData)
    } catch (error) {
      console.error('Error fetching charges:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCharges()
  }, [])

  const handleGenerateCharges = async () => {
    const period = new Date().toISOString().slice(0, 7) // "YYYY-MM"
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 15)
    
    setIsGenerating(true)
    try {
      const { error } = await supabase.rpc('generate_periodic_charges', {
        target_period: period,
        target_due_date: dueDate.toISOString().split('T')[0]
      })
      if (error) throw error
      fetchCharges()
      alert('Cargos generados exitosamente para el periodo ' + period)
    } catch (error) {
      console.error('Error generating charges:', error)
      alert('Error al generar cargos. Verifique los logs.')
    } finally {
      setIsGenerating(false)
    }
  }

  const filteredCharges = charges.filter(c => 
    c.contributors.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.contributors.id_number.includes(searchTerm) ||
    c.tax_types.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pagado': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
      case 'Pendiente': return 'bg-amber-500/10 text-amber-600 border-amber-500/20'
      case 'Vencido': return 'bg-rose-500/10 text-rose-600 border-rose-500/20'
      default: return 'bg-muted text-muted-foreground border-border'
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h1 className="text-3xl font-bold tracking-tight">Gestión de Cargos</h1>
          <p className="text-muted-foreground">Control de facturación periódica y deudas de contribuyentes.</p>
        </div>
        <button
          onClick={handleGenerateCharges}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
          Generar Cargos Mes Actual
        </button>
      </div>

      <div className="glass-effect p-4 rounded-2xl flex items-center gap-4 border border-white/10">
        <Search className="w-4 h-4 text-muted-foreground ml-2" />
        <input
          type="text"
          placeholder="Buscar cargo por contribuyente o impuesto..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent border-none outline-none text-sm w-full"
        />
      </div>

      <div className="glass-effect rounded-3xl overflow-hidden shadow-xl border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Contribuyente</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Impuesto / Periodo</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vencimiento</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Monto</th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-2" />
                    Cargando deudas...
                  </td>
                </tr>
              ) : filteredCharges.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground text-sm">
                    No se han generado cargos aún.
                  </td>
                </tr>
              ) : (
                filteredCharges.map((c) => (
                  <motion.tr layout key={c.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-5">
                      <p className="font-bold text-sm">{c.contributors.name}</p>
                      <p className="text-[10px] text-muted-foreground">{c.contributors.id_number}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-semibold text-sm">{c.tax_types.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {c.period}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground" /> {c.due_date}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="font-bold text-lg text-foreground">
                        ${c.amount.toLocaleString()}
                      </p>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold border",
                        getStatusColor(c.status)
                      )}>
                        {c.status}
                      </span>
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
