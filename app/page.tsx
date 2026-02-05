'use client';

import React, { useState } from 'react';
import { ServiceForm, ServiceOrderFormData } from '@/components/ServiceForm';
import { ServicePDF } from '@/components/ServicePDF';
import { Dashboard } from '@/components/Dashboard';
import { ServiceOrder } from '@/types';
import { saveOrderToSupabase } from '@/lib/orderUtils';
import { pdf } from '@react-pdf/renderer';
import { FileText, CheckCircle, PlusCircle, LayoutDashboard } from 'lucide-react';

export default function Home() {
    const [activeTab, setActiveTab] = useState<'new' | 'dashboard'>('new');
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleFormSubmit = async (formData: ServiceOrderFormData) => {
        setIsGenerating(true);

        try {
            // 1. Save to Supabase and get assigned ID
            // We pass the partial data, and the utility/DB assigns the orderNumber
            // But saveOrderToSupabase expects ServiceOrder (with orderNumber).
            // We will cast it or let the utility handle the missing orderNumber if we updated types.
            // Actually, saveOrderToSupabase takes ServiceOrder in my implementation.
            // I should update saveOrderToSupabase to accept ServiceOrderFormData + generated ID, 
            // OR I cast it temporarily.
            // Current impl: saveOrderToSupabase takes ServiceOrder. 
            // I will adapt the call to match the expected type by mocking the ID first, 
            // but wait, saveOrderToSupabase overwrites it with getNextOrderNumber anyway.

            const tempOrder: ServiceOrder = {
                orderNumber: 'PENDING',
                ...formData
            };

            const savedOrder = await saveOrderToSupabase(tempOrder);

            // 2. Generate PDF with the REAL order data (including DB ID)
            const blob = await pdf(<ServicePDF serviceOrder={savedOrder} />).toBlob();

            // 3. Download PDF
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Orden_Servicio_${savedOrder.orderNumber}_${savedOrder.client.name.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            // 4. Show success
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 5000);

        } catch (error) {
            console.error('Error processing order:', error);
            alert('Error al guardar la orden o generar el PDF. Por favor verifique su conexión.');
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10 transition-all duration-300">
                <div className="container mx-auto px-4 py-4 md:py-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2.5 rounded-lg shadow-lg shadow-blue-500/20">
                                <FileText className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                    Sistema de Órdenes
                                </h1>
                                <p className="text-slate-400 text-xs md:text-sm font-medium">
                                    Taller Especializado en Audio Profesional
                                </p>
                            </div>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                            <button
                                onClick={() => setActiveTab('new')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === 'new'
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                                    }`}
                            >
                                <PlusCircle className="w-4 h-4" />
                                Nueva Orden
                            </button>
                            <button
                                onClick={() => setActiveTab('dashboard')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${activeTab === 'dashboard'
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                                    }`}
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Success Message */}
            {showSuccess && (
                <div className="fixed top-24 right-4 z-50 animate-in slide-in-from-right duration-300">
                    <div className="bg-green-500/90 backdrop-blur-md text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 border border-green-400/50">
                        <div className="bg-white/20 p-2 rounded-full">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="font-bold text-lg">¡Orden Guardada!</p>
                            <p className="text-green-50 text-sm">
                                PDF descargado y registro almacenado en base de datos.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">

                    {activeTab === 'new' ? (
                        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Info Card */}
                            <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-xl p-6 mb-8 backdrop-blur-sm">
                                <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                                    <PlusCircle className="w-5 h-5 text-blue-400" />
                                    Nueva Orden de Servicio
                                </h2>
                                <p className="text-slate-300 text-sm leading-relaxed">
                                    Complete el formulario para generar una nueva orden. La información se guardará automáticamente en la base de datos y se generará el documento PDF con garantía.
                                </p>
                            </div>

                            {/* Service Form */}
                            <div className="relative">
                                {isGenerating && (
                                    <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm z-20 flex items-center justify-center rounded-xl border border-white/10">
                                        <div className="text-center p-8 bg-slate-900/90 rounded-2xl border border-slate-700 shadow-2xl">
                                            <div className="relative mx-auto mb-4 w-16 h-16">
                                                <div className="absolute inset-0 border-t-2 border-blue-500 rounded-full animate-spin"></div>
                                                <div className="absolute inset-2 border-r-2 border-purple-500 rounded-full animate-spin reverse"></div>
                                            </div>
                                            <p className="text-white text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                                                Procesando...
                                            </p>
                                            <p className="text-slate-400 text-sm mt-2">
                                                Guardando en base de datos y<br />generando documento PDF
                                            </p>
                                        </div>
                                    </div>
                                )}
                                <ServiceForm onSubmit={handleFormSubmit} />
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Dashboard Header */}
                            <div className="bg-gradient-to-r from-blue-500/10 to-teal-500/10 border border-teal-500/20 rounded-xl p-6 mb-8 backdrop-blur-sm">
                                <h2 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                                    <LayoutDashboard className="w-5 h-5 text-teal-400" />
                                    Panel de Gestión de Órdenes
                                </h2>
                                <p className="text-slate-300 text-sm leading-relaxed">
                                    Visualice, filtre y administre el estado de todas las órdenes de servicio en tiempo real.
                                </p>
                            </div>

                            <Dashboard />
                        </div>
                    )}

                    {/* Additional Info Footer */}
                    <div className="mt-12 text-center">
                        <p className="text-slate-500 text-sm">
                            Sistema de gestión de órdenes de servicio v2.2
                        </p>
                        <div className="flex justify-center gap-2 mt-2 text-xs text-slate-600">
                            <span>Next.js</span> • <span>Supabase</span> • <span>Tailwind CSS</span>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
