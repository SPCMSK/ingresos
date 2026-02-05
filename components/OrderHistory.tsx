'use client';

import React, { useState, useEffect } from 'react';
import { ServiceOrder } from '@/types';
import { getOrdersByClient } from '@/lib/orderUtils';
import { ServicePDF } from './ServicePDF';
import { pdf } from '@react-pdf/renderer';
import { Search, Download, Calendar, User, Package, Loader2 } from 'lucide-react';

export const OrderHistory = () => {
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await getOrdersByClient(searchTerm);
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
            alert('Error al cargar el historial de órdenes');
        } finally {
            setLoading(false);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrders();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleDownloadPdf = async (order: ServiceOrder) => {
        setGeneratingPdfId(order.orderNumber);
        try {
            const blob = await pdf(<ServicePDF serviceOrder={order} />).toBlob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `Orden_Servicio_${order.orderNumber}_${order.client.name.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Error al descargar el PDF');
        } finally {
            setGeneratingPdfId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Search Bar */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                    type="text"
                    placeholder="Buscar por nombre de cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-lg border border-input bg-secondary/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
            </div>

            {/* Orders List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-8 text-muted-foreground">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                        Cargando historial...
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-border rounded-lg bg-secondary/20">
                        <p className="text-muted-foreground">
                            {searchTerm ? 'No se encontraron órdenes para esta búsqueda' : 'No hay órdenes registradas aún'}
                        </p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <div
                            key={order.orderNumber}
                            className="bg-card border border-border rounded-lg p-5 hover:border-primary/50 transition-colors shadow-sm"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-primary">
                                            {order.orderNumber}
                                        </span>
                                        <span className="bg-secondary px-2 py-0.5 rounded text-xs text-secondary-foreground font-mono">
                                            {order.dates.ingressDate}
                                        </span>
                                    </div>
                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                        <User className="w-4 h-4 text-muted-foreground" />
                                        {order.client.name}
                                    </h3>
                                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                                        <Package className="w-4 h-4" />
                                        {order.equipment.brand} {order.equipment.model}
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => handleDownloadPdf(order)}
                                        disabled={generatingPdfId === order.orderNumber}
                                        className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-md font-medium transition-colors disabled:opacity-50"
                                    >
                                        {generatingPdfId === order.orderNumber ? (
                                            <>
                                                <Loader2 className="w-4 h-4 animate-spin" />
                                                Generando...
                                            </>
                                        ) : (
                                            <>
                                                <Download className="w-4 h-4" />
                                                Descargar PDF
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
