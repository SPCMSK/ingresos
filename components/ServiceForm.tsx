'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ServiceOrder } from '@/types';
import {
    User,
    Phone,
    Mail,
    Hash,
    Package,
    FileText,
    DollarSign,
    Calendar,
    Download,
} from 'lucide-react';

// Zod validation schema
const serviceOrderSchema = z.object({
    client: z.object({
        name: z.string().min(3, 'El nombre debe tener al menos 3 caracteres'),
        rut: z.string().min(8, 'RUT/ID inválido'),
        phone: z.string().min(9, 'Teléfono inválido'),
        email: z.string().email('Email inválido'),
    }),
    equipment: z.object({
        brand: z.string().min(2, 'La marca es requerida'),
        model: z.string().min(2, 'El modelo es requerido'),
        serialNumber: z.string().min(3, 'El número de serie es requerido'),
    }),
    diagnosis: z.object({
        description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
    }),
    costs: z.object({
        inspectionFee: z.number().min(0, 'El valor debe ser mayor o igual a 0'),
        estimatedBudget: z.number().min(0, 'El valor debe ser mayor o igual a 0'),
        deposit: z.number().min(0, 'El valor debe ser mayor o igual a 0'),
    }),
    dates: z.object({
        ingressDate: z.string().min(1, 'La fecha de ingreso es requerida'),
        estimatedDeliveryDate: z.string().min(1, 'La fecha de entrega es requerida'),
    }),
});

export type ServiceOrderFormData = z.infer<typeof serviceOrderSchema>;

interface ServiceFormProps {
    onSubmit: (data: ServiceOrderFormData) => void;
}

export const ServiceForm: React.FC<ServiceFormProps> = ({ onSubmit }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ServiceOrderFormData>({
        resolver: zodResolver(serviceOrderSchema),
        defaultValues: {
            client: {
                name: '',
                rut: '',
                phone: '',
                email: '',
            },
            equipment: {
                brand: '',
                model: '',
                serialNumber: '',
            },
            diagnosis: {
                description: '',
            },
            costs: {
                inspectionFee: 0,
                estimatedBudget: 0,
                deposit: 0,
            },
            dates: {
                ingressDate: new Date().toISOString().split('T')[0],
                estimatedDeliveryDate: '',
            },
        },
    });

    const onFormSubmit = (data: ServiceOrderFormData) => {
        onSubmit(data);
    };

    return (
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8">
            {/* Client Information */}
            <div className="card">
                <h2 className="section-title">
                    <User className="w-5 h-5" />
                    Información del Cliente
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="label-text">
                            <User className="w-4 h-4 inline mr-1" />
                            Nombre Completo
                        </label>
                        <input
                            type="text"
                            {...register('client.name')}
                            className="input-field"
                            placeholder="Juan Pérez González"
                        />
                        {errors.client?.name && (
                            <p className="error-text">{errors.client.name.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">
                            <Hash className="w-4 h-4 inline mr-1" />
                            RUT/ID
                        </label>
                        <input
                            type="text"
                            {...register('client.rut')}
                            className="input-field"
                            placeholder="12.345.678-9"
                        />
                        {errors.client?.rut && (
                            <p className="error-text">{errors.client.rut.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">
                            <Phone className="w-4 h-4 inline mr-1" />
                            Teléfono
                        </label>
                        <input
                            type="tel"
                            {...register('client.phone')}
                            className="input-field"
                            placeholder="+56 9 1234 5678"
                        />
                        {errors.client?.phone && (
                            <p className="error-text">{errors.client.phone.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">
                            <Mail className="w-4 h-4 inline mr-1" />
                            Email
                        </label>
                        <input
                            type="email"
                            {...register('client.email')}
                            className="input-field"
                            placeholder="cliente@ejemplo.com"
                        />
                        {errors.client?.email && (
                            <p className="error-text">{errors.client.email.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Equipment Information */}
            <div className="card">
                <h2 className="section-title">
                    <Package className="w-5 h-5" />
                    Información del Equipo
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="label-text">Marca</label>
                        <input
                            type="text"
                            {...register('equipment.brand')}
                            className="input-field"
                            placeholder="Pioneer, Allen & Heath, etc."
                        />
                        {errors.equipment?.brand && (
                            <p className="error-text">{errors.equipment.brand.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">Modelo</label>
                        <input
                            type="text"
                            {...register('equipment.model')}
                            className="input-field"
                            placeholder="CDJ-2000NXS2, DJM-900, etc."
                        />
                        {errors.equipment?.model && (
                            <p className="error-text">{errors.equipment.model.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">Número de Serie</label>
                        <input
                            type="text"
                            {...register('equipment.serialNumber')}
                            className="input-field"
                            placeholder="ABC123456789"
                        />
                        {errors.equipment?.serialNumber && (
                            <p className="error-text">{errors.equipment.serialNumber.message}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Diagnosis */}
            <div className="card">
                <h2 className="section-title">
                    <FileText className="w-5 h-5" />
                    Diagnóstico Inicial
                </h2>
                <div>
                    <label className="label-text">Descripción del Problema</label>
                    <textarea
                        {...register('diagnosis.description')}
                        className="input-field min-h-[120px] resize-y"
                        placeholder="Describa detalladamente el problema reportado por el cliente..."
                    />
                    {errors.diagnosis?.description && (
                        <p className="error-text">{errors.diagnosis.description.message}</p>
                    )}
                </div>
            </div>

            {/* Costs */}
            <div className="card">
                <h2 className="section-title">
                    <DollarSign className="w-5 h-5" />
                    Costos del Servicio
                </h2>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="text-left py-3 px-4 text-foreground font-semibold">
                                    Concepto
                                </th>
                                <th className="text-right py-3 px-4 text-foreground font-semibold">
                                    Monto (CLP)
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b border-border/50">
                                <td className="py-3 px-4 text-muted-foreground">
                                    Valor de Revisión
                                </td>
                                <td className="py-3 px-4">
                                    <input
                                        type="number"
                                        {...register('costs.inspectionFee', { valueAsNumber: true })}
                                        className="input-field text-right"
                                        placeholder="0"
                                        min="0"
                                    />
                                    {errors.costs?.inspectionFee && (
                                        <p className="error-text text-right">
                                            {errors.costs.inspectionFee.message}
                                        </p>
                                    )}
                                </td>
                            </tr>
                            <tr className="border-b border-border/50">
                                <td className="py-3 px-4 text-muted-foreground">
                                    Presupuesto Estimado
                                </td>
                                <td className="py-3 px-4">
                                    <input
                                        type="number"
                                        {...register('costs.estimatedBudget', { valueAsNumber: true })}
                                        className="input-field text-right"
                                        placeholder="0"
                                        min="0"
                                    />
                                    {errors.costs?.estimatedBudget && (
                                        <p className="error-text text-right">
                                            {errors.costs.estimatedBudget.message}
                                        </p>
                                    )}
                                </td>
                            </tr>
                            <tr className="border-b border-border/50">
                                <td className="py-3 px-4 text-muted-foreground">Abono Realizado</td>
                                <td className="py-3 px-4">
                                    <input
                                        type="number"
                                        {...register('costs.deposit', { valueAsNumber: true })}
                                        className="input-field text-right"
                                        placeholder="0"
                                        min="0"
                                    />
                                    {errors.costs?.deposit && (
                                        <p className="error-text text-right">
                                            {errors.costs.deposit.message}
                                        </p>
                                    )}
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dates */}
            <div className="card">
                <h2 className="section-title">
                    <Calendar className="w-5 h-5" />
                    Fechas
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="label-text">Fecha de Ingreso</label>
                        <input
                            type="date"
                            {...register('dates.ingressDate')}
                            className="input-field"
                        />
                        {errors.dates?.ingressDate && (
                            <p className="error-text">{errors.dates.ingressDate.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="label-text">Fecha Estimada de Entrega</label>
                        <input
                            type="date"
                            {...register('dates.estimatedDeliveryDate')}
                            className="input-field"
                        />
                        {errors.dates?.estimatedDeliveryDate && (
                            <p className="error-text">
                                {errors.dates.estimatedDeliveryDate.message}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
                <button
                    type="submit"
                    className="btn-primary flex items-center gap-2 text-lg shadow-lg hover:shadow-xl"
                >
                    <Download className="w-5 h-5" />
                    Generar Orden y Descargar PDF
                </button>
            </div>
        </form>
    );
};
