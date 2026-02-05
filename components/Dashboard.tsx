'use client';

import React, { useState, useEffect } from 'react';
import { ServiceOrder, OrderStatus } from '@/types';
import { getOrdersByClient, updateOrderStatus } from '@/lib/orderUtils';
import { ServicePDF } from './ServicePDF';
import { pdf } from '@react-pdf/renderer';
import {
    Search, Download, Calendar, User, Package, Loader2,
    Filter, CheckCircle, Clock, Wrench, Truck
} from 'lucide-react';

export const Dashboard = () => {
    const [orders, setOrders] = useState<ServiceOrder[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [generatingPdfId, setGeneratingPdfId] = useState<string | null>(null);

    // Filters
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [dateStart, setDateStart] = useState('');
    const [dateEnd, setDateEnd] = useState('');

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await getOrdersByClient(searchTerm, {
                status: statusFilter,
                startDate: dateStart,
                endDate: dateEnd
            });
            setOrders(data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchOrders();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm, statusFilter, dateStart, dateEnd]);

    const handleStatusChange = async (orderNumber: string, newStatus: string) => {
        try {
            await updateOrderStatus(orderNumber, newStatus);
            // Refresh local state optimistically
            setOrders(prev => prev.map(order =>
                order.orderNumber === orderNumber
                    ? { ...order, status: newStatus as OrderStatus }
                    : order
            ));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Error al actualizar el estado');
        }
    };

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

    const getStatusBadge = (status?: string) => {
        switch (status) {
            case 'pending':
                return <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit"><Clock className="w-3 h-3" /> En Espera</span>;
            case 'in_progress':
                return <span className="bg-blue-500/20 text-blue-400 border border-blue-500/50 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit"><Wrench className="w-3 h-3" /> En Reparación</span>;
            case 'repaired':
                return <span className="bg-green-500/20 text-green-400 border border-green-500/50 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" /> Reparado</span>;
            case 'delivered':
                return <span className="bg-purple-500/20 text-purple-400 border border-purple-500/50 px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1 w-fit"><Truck className="w-3 h-3" /> Entregado</span>;
            default:
                return <span className="bg-slate-500/20 text-slate-400 border border-slate-500/50 px-2 py-1 rounded-full text-xs font-semibold w-fit">Desconocido</span>;
        }
    };

    return (
        <div className="space-y-6">
            {/* Filters Bar */}
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 space-y-4 md:space-y-0 md:flex md:items-center md:gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Buscar por cliente, orden o modelo..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Todos los Estados</option>
                        <option value="pending">En Espera</option>
                        <option value="in_progress">En Reparación</option>
                        <option value="repaired">Reparado</option>
                        <option value="delivered">Entregado</option>
                    </select>

                    <input
                        type="date"
                        value={dateStart}
                        onChange={(e) => setDateStart(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                        type="date"
                        value={dateEnd}
                        onChange={(e) => setDateEnd(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>

            {/* Metrics Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase">Pendientes</p>
                    <p className="text-2xl font-bold text-yellow-400 mt-1">
                        {orders.filter(o => o.status === 'pending' || !o.status).length}
                    </p>
                </div>
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase">En Reparación</p>
                    <p className="text-2xl font-bold text-blue-400 mt-1">
                        {orders.filter(o => o.status === 'in_progress').length}
                    </p>
                </div>
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase">Reparados</p>
                    <p className="text-2xl font-bold text-green-400 mt-1">
                        {orders.filter(o => o.status === 'repaired').length}
                    </p>
                </div>
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <p className="text-slate-400 text-xs font-medium uppercase">Entregados</p>
                    <p className="text-2xl font-bold text-purple-400 mt-1">
                        {orders.filter(o => o.status === 'delivered').length}
                    </p>
                </div>
            </div>

            {/* Orders Table/Grid */}
            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-500 mb-2" />
                        <p className="text-slate-400">Cargando órdenes...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-700 rounded-xl bg-slate-800/20">
                        <p className="text-slate-400">No se encontraron órdenes con estos filtros</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {orders.map((order) => (
                            <div
                                key={order.orderNumber}
                                className="bg-slate-800/40 border border-slate-700 rounded-xl p-5 hover:border-slate-500/50 transition-all shadow-sm group"
                            >
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                    {/* Info Column */}
                                    <div className="space-y-2 flex-1">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="font-mono font-bold text-blue-400 text-lg">
                                                {order.orderNumber}
                                            </span>
                                            {getStatusBadge(order.status)}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <h3 className="text-white font-medium flex items-center gap-2">
                                                    <User className="w-4 h-4 text-slate-400" />
                                                    {order.client.name}
                                                </h3>
                                                <p className="text-sm text-slate-400 ml-6">{order.client.phone}</p>
                                            </div>
                                            <div>
                                                <p className="text-slate-300 text-sm flex items-center gap-2">
                                                    <Package className="w-4 h-4 text-slate-400" />
                                                    {order.equipment.brand} {order.equipment.model}
                                                </p>
                                                <p className="text-sm text-slate-500 ml-6">S/N: {order.equipment.serialNumber}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                Ingreso: {order.dates.ingressDate}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions Column */}
                                    <div className="flex flex-col items-end gap-3 min-w-[160px]">
                                        <select
                                            value={order.status || 'pending'}
                                            onChange={(e) => handleStatusChange(order.orderNumber, e.target.value)}
                                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer hover:bg-slate-800"
                                        >
                                            <option value="pending">En Espera</option>
                                            <option value="in_progress">En Reparación</option>
                                            <option value="repaired">Reparado</option>
                                            <option value="delivered">Entregado</option>
                                        </select>

                                        <button
                                            onClick={() => handleDownloadPdf(order)}
                                            disabled={generatingPdfId === order.orderNumber}
                                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-xs font-medium transition-colors disabled:opacity-50"
                                        >
                                            {generatingPdfId === order.orderNumber ? (
                                                <>
                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                    Generando...
                                                </>
                                            ) : (
                                                <>
                                                    <Download className="w-3 h-3" />
                                                    PDF
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
