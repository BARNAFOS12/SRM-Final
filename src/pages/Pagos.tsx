import { useState, useEffect } from 'react'
import { Search, User, CreditCard, DollarSign, Loader2, CheckCircle2, Receipt, AlertCircle, Trash2, Printer, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import type { Contributor } from '@/types'
import { cn } from '@/lib/utils'

interface Charge {
  id: string
  period: string
  amount: number
  status: string
  tax_types: { name: string }
}

export default function Pagos() {
  const [contributors, setContributors] = useState<Contributor[]>([])
  const [selectedContributor, setSelectedContributor] = useState<Contributor | null>(null)
  const [pendingCharges, setPendingCharges] = useState<Charge[]>([])
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Tarjeta' | 'Transferencia'>('Efectivo')
  const [selectedChargeId, setSelectedChargeId] = useState<string | null>(null)
  
  // Successful payment state
  const [lastPayment, setLastPayment] = useState<any>(null)

  useEffect(() => {
    fetchContributors()
  }, [])

  const fetchContributors = async () => {
    const { data } = await supabase.from('contributors').select('*').eq('status', 'Activo').order('name')
    if (data) setContributors(data)
  }

  const fetchPendingCharges = async (contributorId: string) => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('charges')
        .select(`
          *,
          tax_types:obligations ( tax_types ( name ) )
        `)
        .eq('contributor_id', contributorId)
        .eq('status', 'Pendiente')
      
      if (error) throw error
      
      const formatted = (data as any[]).map(c => ({
        ...c,
        tax_types: c.tax_types.tax_types
      }))
      setPendingCharges(formatted)
    } catch (error) {
      console.error('Error fetching charges:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectContributor = (id: string) => {
    const cont = contributors.find(c => c.id === id) || null
    setSelectedContributor(cont)
    if (cont) fetchPendingCharges(cont.id)
    else setPendingCharges([])
    setSelectedChargeId(null)
  }

  const handleProcessPayment = async () => {
    if (!selectedContributor || !selectedChargeId) return
    const charge = pendingCharges.find(c => c.id === selectedChargeId)
    if (!charge) return

    setProcessing(true)
    try {
      // 1. Create Payment record
      const { data: payment, error: pError } = await supabase
        .from('payments')
        .insert([{
          contributor_id: selectedContributor.id,
          amount: charge.amount,
          payment_method: paymentMethod,
          notes: `Pago de ${charge.tax_types.name} - Periodo ${charge.period}`
        }])
        .select()
        .single()

      if (pError) throw pError

      // 2. Link to charge and update charge status
      const { error: piError } = await supabase
        .from('payment_items')
        .insert([{
          payment_id: payment.id,
          charge_id: charge.id,
          amount_paid: charge.amount
        }])

      if (piError) throw piError

      const { error: cError } = await supabase
        .from('charges')
        .update({ status: 'Pagado' })
        .eq('id', charge.id)

      if (cError) throw cError

      setLastPayment({ ...payment, chargeName: charge.tax_types.name, contributorName: selectedContributor.name })
      fetchPendingCharges(selectedContributor.id)
      setSelectedChargeId(null)
    } catch (error) {
      console.error('Error processing payment:', error)
      alert('Error al registrar el pago.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-1 text-left">
        <h1 className="text-3xl font-bold tracking-tight">Caja / Recaudación</h1>
        <p className="text-muted-foreground">Registra pagos de impuestos y genera comprobantes oficiales.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Step 1: Contributor Selection */}
        <div className="space-y-6">
          <div className="glass-effect p-8 rounded-3xl border border-white/10 shadow-xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> 1. Identificación del Contribuyente
            </h2>
            <div className="space-y-4">
              <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Buscar Contribuyente</label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <select
                  value={selectedContributor?.id || ''}
                  onChange={(e) => handleSelectContributor(e.target.value)}
                  className="w-full bg-muted/50 border-2 border-transparent focus:border-primary/20 rounded-xl py-3 pl-12 pr-4 text-sm outline-none appearance-none cursor-pointer"
                >
                  <option value="">Seleccionar contribuyente...</option>
                  {contributors.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.id_number})</option>
                  ))}
                </select>
              </div>

              {selectedContributor && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-primary/5 rounded-2xl border border-primary/10"
                >
                  <p className="text-sm font-bold">{selectedContributor.name}</p>
                  <div className="flex justify-between mt-1">
                    <p className="text-xs text-muted-foreground">Código: {selectedContributor.code}</p>
                    <p className="text-xs font-bold text-primary">{selectedContributor.type}</p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Pending Charges List */}
          <div className="glass-effect p-8 rounded-3xl border border-white/10 shadow-xl min-h-[400px]">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Receipt className="w-5 h-5 text-primary" /> 2. Cargos Pendientes
            </h2>
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-sm text-muted-foreground">Consultando deudas...</p>
              </div>
            ) : !selectedContributor ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-muted-foreground">
                <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
                <p>Selecciona un contribuyente para ver sus cargos.</p>
              </div>
            ) : pendingCharges.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-emerald-600">
                <CheckCircle2 className="w-12 h-12 mb-4 opacity-40" />
                <p className="font-bold">¡Sin deudas pendientes!</p>
                <p className="text-xs opacity-80">El contribuyente está al día.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingCharges.map((charge) => (
                  <button
                    key={charge.id}
                    onClick={() => setSelectedChargeId(charge.id)}
                    className={cn(
                      "w-full p-4 rounded-2xl border-2 transition-all text-left flex justify-between items-center group",
                      selectedChargeId === charge.id
                        ? "border-primary bg-primary/5 shadow-md scale-[1.02]"
                        : "border-border hover:border-border-hover bg-muted/20"
                    )}
                  >
                    <div>
                      <p className="font-bold text-sm group-hover:text-primary transition-colors">{charge.tax_types.name}</p>
                      <p className="text-xs text-muted-foreground">Periodo: {charge.period}</p>
                    </div>
                    <p className="font-bold text-lg">${charge.amount.toLocaleString()}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Payment Process */}
        <div className="space-y-6">
          <div className="glass-effect p-8 rounded-3xl border border-white/10 shadow-xl overflow-hidden relative h-full flex flex-col">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full -mr-16 -mt-16" />
            <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-600" /> 3. Registro de Pago
            </h2>

            <div className="flex-1 flex flex-col gap-8">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase text-muted-foreground ml-1">Método de Pago</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Efectivo', 'Tarjeta', 'Transferencia'] as const).map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={cn(
                        "py-3 px-2 rounded-xl border-2 font-bold text-xs transition-all",
                        paymentMethod === method
                          ? "border-emerald-500 bg-emerald-500/5 text-emerald-600"
                          : "border-border hover:border-muted-foreground/20"
                      )}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-zinc-900 rounded-3xl text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <CreditCard className="w-16 h-16" />
                </div>
                <p className="text-xs font-medium opacity-60 uppercase tracking-widest">Total a Pagar</p>
                <h3 className="text-5xl font-black mt-2">
                  ${selectedChargeId ? pendingCharges.find(c => c.id === selectedChargeId)?.amount.toLocaleString() : '0'}
                </h3>
              </div>

              <button
                disabled={!selectedChargeId || processing}
                onClick={handleProcessPayment}
                className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-emerald-200 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:hover:scale-100"
              >
                {processing ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 animate-spin" />
                    PROCESANDO...
                  </div>
                ) : 'PAGAR AHORA'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal / Receipt */}
      <AnimatePresence>
        {lastPayment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/90 backdrop-blur-xl">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="w-full max-w-md bg-white text-zinc-900 rounded-[2rem] shadow-2xl p-0 overflow-hidden"
            >
              <div className="bg-emerald-600 text-white p-8 text-center relative">
                <button 
                  onClick={() => setLastPayment(null)}
                  className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-white/50">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-black">¡PAGO EXITOSO!</h2>
                <p className="opacity-80">Transacción registrada correctamente.</p>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-100 pb-4">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Referencia</p>
                  <p className="font-mono text-xs font-bold">{lastPayment.id.slice(0, 8).toUpperCase()}</p>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">Contribuyente</p>
                    <p className="font-bold text-zinc-800">{lastPayment.contributorName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase">Concepto</p>
                    <p className="font-bold text-zinc-800">{lastPayment.chargeName}</p>
                  </div>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase">Método</p>
                      <p className="font-bold text-zinc-800">{lastPayment.payment_method}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase">Total</p>
                      <p className="text-2xl font-black text-emerald-600">${lastPayment.amount.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-8 flex gap-3">
                  <button 
                    onClick={() => window.print()}
                    className="flex-1 py-4 flex items-center justify-center gap-2 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-colors"
                  >
                    <Printer className="w-4 h-4" /> Imprimir
                  </button>
                  <button 
                    onClick={() => setLastPayment(null)}
                    className="flex-1 py-4 bg-zinc-100 text-zinc-800 rounded-2xl font-bold hover:bg-zinc-200 transition-colors"
                  >
                    Nueva Transacción
                  </button>
                </div>
              </div>
              <div className="p-4 bg-zinc-50 text-[8px] text-center text-zinc-400 uppercase tracking-[0.2em] font-bold">
                SRM Municipal - Sistema de Gestión de Rentas
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
