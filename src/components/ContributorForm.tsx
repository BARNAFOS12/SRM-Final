import { useState, useEffect } from 'react'
import { X, User, Briefcase, Mail, Phone, MapPin, Hash, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import type { Contributor, ContributorType } from '@/types'

interface ContributorFormProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<Contributor>) => Promise<void>
  initialData?: Contributor | null
}

export default function ContributorForm({ isOpen, onClose, onSave, initialData }: ContributorFormProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Partial<Contributor>>({
    type: 'Natural',
    status: 'Activo',
    name: '',
    id_number: '',
    email: '',
    phone: '',
    address: '',
    code: ''
  })

  useEffect(() => {
    if (initialData) {
      setFormData(initialData)
    } else {
      setFormData({
        type: 'Natural',
        status: 'Activo',
        name: '',
        id_number: '',
        email: '',
        phone: '',
        address: '',
        code: `CONT-${Math.floor(Math.random() * 10000)}` // Temporal auto-code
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
      console.error('Error saving contributor:', error)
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
                  {initialData ? 'Editar Contribuyente' : 'Nuevo Contribuyente'}
                </h2>
                <p className="text-white/80 text-sm">Completa la información fiscal del contribuyente.</p>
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
                {/* Type Selection */}
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Tipo de Contribuyente</label>
                  <div className="flex gap-4">
                    {(['Natural', 'Jurídica'] as ContributorType[]).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setFormData({ ...formData, type })}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all",
                          formData.type === type 
                            ? "border-primary bg-primary/5 text-primary shadow-sm" 
                            : "border-border hover:border-primary/30"
                        )}
                      >
                        {type === 'Natural' ? <User className="w-4 h-4" /> : <Briefcase className="w-4 h-4" />}
                        <span className="font-medium">{type}</span>
                        {formData.type === type && <Check className="w-4 h-4 ml-1" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Nombre Completo / Razón Social</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="Ej. Juan Pérez o Empresa S.A."
                    />
                  </div>
                </div>

                {/* ID Number */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Identificación (Cédula/RUC/NIT)</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      required
                      value={formData.id_number}
                      onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="123456789-0"
                    />
                  </div>
                </div>

                {/* Code */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Código Interno</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="CONT-0001"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Correo Electrónico</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="correo@ejemplo.com"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold ml-1">Teléfono</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none"
                      placeholder="+123 456 789"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-semibold ml-1">Dirección Fiscal</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
                    <textarea
                      required
                      rows={3}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-muted/30 border-2 border-transparent focus:border-primary/30 focus:bg-white rounded-xl py-3 pl-12 pr-4 transition-all outline-none resize-none"
                      placeholder="Dirección completa..."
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
