import { useState, useEffect } from 'react'
import { Plus, Search, User, Tag, Calendar, Loader2, Trash2, CheckCircle, AlertCircle, Trash } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import type { Contributor, TaxType } from '@/types'
import { cn } from '@/lib/utils'

interface ObligationWithDetails {
  id: string
  contributor_id: string
  tax_type_id: string
  status: string
  start_date: string
  contributors: { name: string; id_number: string; code: string }
  tax_types: { name: string; periodicity: string; base_rate: number; is_percentage: boolean }
}

export default function Obligaciones() {
  const [obligations, setObligations] = useState<ObligationWithDetails[]>([])
  const [taxTypes, setTaxTypes] = useState<TaxType[]>([])
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  
  // Selection for new obligation
  const [selectedContributor, setSelectedContributor] = useState('')
  const [selectedTax, setSelectedTax] = useState('')
  const [isAssigning, setIsAssigning] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [obsRes, taxRes, contRes] = await Promise.all([
        supabase
          .from('obligations')
          .select(`
            *,
            contributors ( name, id_number, code ),
            tax_types ( name, periodicity, base_rate, is_percentage )
          `)
          .order('created_at', { ascending: false }),
        supabase.from('tax_types').select('*').eq('status', 'Activo'),
        supabase.from('contributors').select('*').eq('status', 'Activo')
      ])

      if (obsRes.error) throw obsRes.error
      setObligations((obsRes.data as any) || [])
      setTaxTypes(taxRes.data || [])
      setContributors(contRes.data || [])
    } catch (error) {
      console.error('Error fetching obligations data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedContributor || !selectedTax) return
    setIsAssigning(true)
    try {
      const { error } = await supabase
        .from('obligations')
        .insert([{
          contributor_id: selectedContributor,
          tax_type_id: selectedTax,
          status: 'Activo'
        }])
      
      if (error) {
        if (error.code === '23505') alert('Este contribuyente ya tiene asignado este impuesto.')
        else throw error
      } else {
        fetchData()
        setSelectedContributor('')
        setSelectedTax('')
      }
    } catch (error) {
      console.error('Error assigning obligation:', error)
    } finally {
      setIsAssigning(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta obligación?')) return
    try {
      const { error } = await supabase.from('obligations').delete().eq('id', id)
      if (error) throw error
      fetchData()
    } catch (error) {
      console.error('Error deleting obligation:', error)
    }
  }

  const filteredObligations = obligations.filter(o => 
    o.contributors.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.contributors.id_number.includes(searchTerm) ||
    o.tax_types.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h1 className="text-3xl font-bold tracking-tight">Asignación de Obligaciones</h1>
          <p className="text-muted-foreground">Vincula contribuyentes con sus respectivos tributos municipales.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Assignment Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-effect p-8 rounded-3xl border border-white/10 shadow-xl">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Nueva Asignación
            </h2>
            <form onSubmit={handleAssign} className="flex flex-col gap-5">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Contribuyente</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    required
                    value={selectedContributor}
                    onChange={(e) => setSelectedContributor(e.target.value)}
                    className="w-full bg-muted/50 border-2 border-transparent focus:border-primary/20 rounded-xl py-3 pl-12 pr-4 text-sm outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Seleccionar...</option>
                    {contributors.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.id_number})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Tipo de Impuesto</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <select
                    required
                    value={selectedTax}
                    onChange={(e) => setSelectedTax(e.target.value)}
                    className="w-full bg-muted/50 border-2 border-transparent focus:border-primary/20 rounded-xl py-3 pl-12 pr-4 text-sm outline-none appearance-none cursor-pointer"
                  >
                    <option value="">Seleccionar...</option>
                    {taxTypes.map(t => (
                      <option key={t.id} value={t.id}>{t.name} - {t.periodicity}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAssigning || loading}
                className="w-full mt-2 py-4 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {isAssigning ? 'Procesando...' : 'Asignar Impuesto'}
              </button>
            </form>
          </div>
        </div>

        {/* List of Obligations */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-effect p-4 rounded-2xl flex items-center gap-4">
            <Search className="w-4 h-4 text-muted-foreground ml-2" />
            <input
              type="text"
              placeholder="Buscar por contribuyente o impuesto..."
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
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Impuesto</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Monto</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-muted-foreground text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto" />
                      </td>
                    </tr>
                  ) : filteredObligations.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground text-sm">
                        No hay obligaciones registradas.
                      </td>
                    </tr>
                  ) : (
                    filteredObligations.map((ob) => (
                      <motion.tr layout key={ob.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-6 py-5">
                          <p className="font-bold text-sm">{ob.contributors.name}</p>
                          <p className="text-[10px] text-muted-foreground">{ob.contributors.id_number}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-semibold text-sm">{ob.tax_types.name}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">{ob.tax_types.periodicity}</p>
                        </td>
                        <td className="px-6 py-5">
                          <p className="font-bold text-primary text-sm">
                            {ob.tax_types.is_percentage ? `${ob.tax_types.base_rate}%` : `$${ob.tax_types.base_rate.toLocaleString()}`}
                          </p>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button 
                            onClick={() => handleDelete(ob.id)}
                            className="p-2 hover:bg-rose-500/10 hover:text-rose-600 rounded-lg transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
