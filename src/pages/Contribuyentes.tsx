import { useState, useEffect } from 'react'
import { Plus, Search, Filter, User, Briefcase, Mail, Phone, Loader2, Edit2, Trash2, ShieldCheck, ShieldAlert } from 'lucide-react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import type { Contributor, ContributorType, ContributorStatus } from '@/types'
import { cn } from '@/lib/utils'
import ContributorForm from '@/components/ContributorForm'

export default function Contribuyentes() {
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedContributor, setSelectedContributor] = useState<Contributor | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState<ContributorType | 'Todos'>('Todos')
  const [filterStatus, setFilterStatus] = useState<ContributorStatus | 'Todos'>('Todos')

  const fetchContributors = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('contributors')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setContributors(data || [])
    } catch (error) {
      console.error('Error fetching contributors:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchContributors()
  }, [])

  const handleSave = async (data: Partial<Contributor>) => {
    try {
      if (selectedContributor) {
        const { error } = await supabase
          .from('contributors')
          .update(data)
          .eq('id', selectedContributor.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('contributors')
          .insert([data])
        if (error) throw error
      }
      fetchContributors()
    } catch (error) {
      console.error('Error saving contributor:', error)
      throw error
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar este contribuyente? (Se realizará una desactivación lógica)')) return
    try {
      const { error } = await supabase
        .from('contributors')
        .update({ status: 'Inactivo' })
        .eq('id', id)
      if (error) throw error
      fetchContributors()
    } catch (error) {
      console.error('Error deleting contributor:', error)
    }
  }

  const filteredContributors = contributors.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.id_number.includes(searchTerm) || 
                          c.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'Todos' || c.type === filterType
    const matchesStatus = filterStatus === 'Todos' || c.status === filterStatus
    return matchesSearch && matchesType && matchesStatus
  })

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1 text-left">
          <h1 className="text-3xl font-bold tracking-tight">Registro de Contribuyentes</h1>
          <p className="text-muted-foreground">Administra la base de datos de personas y empresas municipales.</p>
        </div>
        <button
          onClick={() => { setSelectedContributor(null); setIsFormOpen(true); }}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-2xl font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-5 h-5" />
          Nuevo Contribuyente
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-effect p-4 rounded-2xl flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input
            type="text"
            placeholder="Buscar por nombre, identificación o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-muted/50 border-none rounded-xl py-3 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/20 transition-all outline-none"
          />
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-muted/50 rounded-xl px-4 py-2 border border-border/50">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-transparent text-sm font-medium border-none outline-none cursor-pointer"
            >
              <option value="Todos">Todos los tipos</option>
              <option value="Natural">Persona Natural</option>
              <option value="Jurídica">Persona Jurídica</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-muted/50 rounded-xl px-4 py-2 border border-border/50">
            <div className={cn("w-2 h-2 rounded-full", filterStatus === 'Activo' ? "bg-emerald-500" : filterStatus === 'Inactivo' ? "bg-rose-500" : "bg-muted-foreground")} />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="bg-transparent text-sm font-medium border-none outline-none cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Activo">Activos</option>
              <option value="Inactivo">Inactivos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contributors Table */}
      <div className="glass-effect rounded-3xl overflow-hidden shadow-xl border border-white/10">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Contribuyente</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">ID / RUC</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Contacto</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">Estado</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-muted-foreground text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Loader2 className="w-10 h-10 text-primary animate-spin" />
                      <p className="text-muted-foreground font-medium">Cargando contribuyentes...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredContributors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <p className="text-muted-foreground text-lg">No se encontraron contribuyentes.</p>
                  </td>
                </tr>
              ) : (
                filteredContributors.map((contributor) => (
                  <motion.tr 
                    layout
                    key={contributor.id} 
                    className="hover:bg-muted/30 transition-colors group text-left"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                          contributor.type === 'Natural' ? "bg-blue-500/10 text-blue-600" : "bg-purple-500/10 text-purple-600"
                        )}>
                          {contributor.type === 'Natural' ? <User className="w-5 h-5" /> : <Briefcase className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-foreground group-hover:text-primary transition-colors">{contributor.name}</p>
                          <p className="text-xs font-medium text-muted-foreground">{contributor.code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-mono text-sm">{contributor.id_number}</td>
                    <td className="px-6 py-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Mail className="w-3 h-3" /> {contributor.email || 'N/A'}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Phone className="w-3 h-3" /> {contributor.phone || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold",
                        contributor.status === 'Activo' 
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" 
                          : "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                      )}>
                        {contributor.status === 'Activo' ? <ShieldCheck className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                        {contributor.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 pr-2">
                        <button 
                          onClick={() => { setSelectedContributor(contributor); setIsFormOpen(true); }}
                          className="p-2 hover:bg-primary/10 hover:text-primary rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(contributor.id)}
                          className="p-2 hover:bg-rose-500/10 hover:text-rose-600 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ContributorForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSave}
        initialData={selectedContributor}
      />
    </div>
  )
}
