import { useState, useEffect } from 'react'
import { X, Tag, Hash, DollarSign, Calendar, Info, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { TaxType } from '@/types'

interface TaxFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<TaxType>) => Promise<void>
  initialData?: TaxType | null
}

export default function TaxForm({ isOpen, onClose, onSave, initialData }: TaxFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Partial<TaxType>>({
    name: '',
    code: '',
    category: 'Comercial',
    periodicity: 'Mensual',
    base_rate: 0,
    is_percentage: false,
    status: 'Activo'
  })

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    } else {
      setFormData({
        name: '',
        code: `TAX-${Math.floor(Math.random() * 1000)}`,
        category: 'Comercial',
        periodicity: 'Mensual',
        base_rate: 0,
        is_percentage: false,
        status: 'Activo'
      })
    }
  }, [initialData, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave(formData)
      onClose()
    } catch (error) {
      console.error('Error saving tax type:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl glass-effect rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8 border-b border-border flex items-center justify-between premium-gradient">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {initialData ? 'Editar Impuesto' : 'Nuevo Tipo de Impuesto'}
                </h2>
                <p className="text-white/80 text-sm">Define las reglas y tarifas del tributo municipal.</p>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Category Selection */}
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Categoría de Impuesto</label>
                  <div className="flex flex-wrap gap-3">
                    {['Inmueble', 'Vehículo', 'Comercial', 'Servicio', 'Otro'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({ ...formData, category: cat as any })}
                        className={cn(
                          "px-4 py-2 rounded-xl border-2 transition-all text-sm font-medium flex items-center gap-2",
                          formData.category === cat 
                            ? "border-primary bg-primary/5 text-primary shadow-sm" 
                            : "border-border hover:border-primary/20"
                        )}
                      >
                        {formData.category === cat && <Check className="w-4 h-4" />}
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Code */}
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Nombre del Impuesto</label>
                  <div className="relative">
                    <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="Ej. Impuesto Predial"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Código Identificador</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                    />
                  </div>
                </div>

                {/* Periodicity */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Periodicidad</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <select
                      value={formData.periodicity}
                      onChange={(e) => setFormData({ ...formData, periodicity: e.target.value as any })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="Mensual">Mensual</option>
                      <option value="Trimestral">Trimestral</option>
                      <option value="Semestral">Semestral</option>
                      <option value="Anual">Anual</option>
                    </select>
                  </div>
                </div>

                {/* Rates */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Tasa Base</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.base_rate}
                      onChange={(e) => setFormData({ ...formData, base_rate: parseFloat(e.target.value) })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Tipo de Tasa</label>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, is_percentage: false })}
                      className={cn(
                        "flex-1 py-3 rounded-xl border-2 transition-all font-medium",
                        !formData.is_percentage 
                          ? "border-primary bg-primary/5 text-primary" 
                          : "border-border hover:border-primary/20"
                      )}
                    >
                      Fija ($)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, is_percentage: true })}
                      className={cn(
                        "flex-1 py-3 rounded-xl border-2 transition-all font-medium",
                        formData.is_percentage 
                          ? "border-primary bg-primary/5 text-primary" 
                          : "border-border hover:border-primary/20"
                      )}
                    >
                      Porcentual (%)
                    </button>
                  </div>
                </div>

                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Descripción (Opcional)</label>
                  <div className="relative">
                    <Info className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
                    <textarea 
                      rows={2}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none resize-none"
                      placeholder="Detalles adicionales del impuesto..."
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-border flex justify-end gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl hover:bg-muted font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/30 hover:scale-105 transition-all disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : initialData ? 'Actualizar' : 'Registrar'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
