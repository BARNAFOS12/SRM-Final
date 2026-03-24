import { useState, useEffect } from 'react'
import { Plus, Search, Tag, Calendar, DollarSign, Percent, Loader2, Edit2, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import type { TaxType } from '@/types'
import { cn } from '@/lib/utils'
import TaxForm from '@/components/TaxForm'

export default function Impuestos() {
  const [taxes, setTaxes] = useState<TaxType[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedTax, setSelectedTax] = useState<TaxType | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchTaxes = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('tax_types')
        .select('*')
        .order('name', { ascending: true })

      if (error) throw error
      setTaxes(data || [])
    } catch (error) {
      console.error('Error fetching taxes:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTaxes()
  }, [])

  const handleSave = async (data: Partial<TaxType>) => {
    try {
      if (selectedTax) {
        const { error } = await supabase
          .from('tax_types')
          .update(data)
          .eq('id', selectedTax.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('tax_types')
          .insert([data])
        if (error) throw error
      }
      fetchTaxes()
    } catch (error) {
      console.error('Error saving tax type:', error)
      throw error
    }
  }

  const filteredTaxes = taxes.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.code.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h1 className="text-3xl font-bold tracking-tight">Catálogo de Impuestos</h1>
          <p className="text-muted-foreground">Configura los tipos de tributos, tasas y periodicidades.</p>
        </div>
        <button
          onClick={() => { setSelectedTax(null); setIsFormOpen(true); }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
          Nuevo Impuesto
        </button>
      </div>

      {/* Search Bar */}
      <div className="glass-effect p-4 rounded-2xl">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Buscar por nombre o código de impuesto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/50 border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
          />
        </div>
      </div>

      {/* Taxes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-20 flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-muted-foreground">Cargando catálogo...</p>
          </div>
        ) : filteredTaxes.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <p className="text-muted-foreground text-lg">No se encontraron impuestos en el catálogo.</p>
          </div>
        ) : (
          filteredTaxes.map((tax) => (
            <motion.div
              layout
              key={tax.id}
              className="glass-effect p-6 rounded-3xl border border-white/10 hover:border-primary/30 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button 
                   onClick={() => { setSelectedTax(tax); setIsFormOpen(true); }}
                   className="p-2 bg-white/10 hover:bg-primary/20 rounded-lg text-foreground hover:text-primary transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{tax.name}</h3>
                    <p className="text-xs font-medium text-muted-foreground">{tax.code}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Periodicidad
                    </p>
                    <p className="font-semibold text-sm">{tax.periodicity}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                      {tax.is_percentage ? <Percent className="w-3 h-3" /> : <DollarSign className="w-3 h-3" />} Tarifa Base
                    </p>
                    <p className="font-bold text-primary text-lg">
                      {tax.is_percentage ? `${tax.base_rate}%` : `$${tax.base_rate.toLocaleString()}`}
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between border-t border-border/50">
                  <span className="text-xs px-3 py-1 bg-muted rounded-full font-medium text-muted-foreground transition-colors group-hover:bg-primary/5 group-hover:text-primary">
                    {tax.category}
                  </span>
                  <span className={cn(
                    "w-2 h-2 rounded-full",
                    tax.status === 'Activo' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-muted-foreground"
                  )} />
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      <TaxForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSave}
        initialData={selectedTax}
      />
    </div>
  )
}
