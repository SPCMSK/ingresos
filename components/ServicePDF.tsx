'use client';

import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { ServiceOrder } from '@/types';

// Define styles for the PDF
const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 11,
        fontFamily: 'Helvetica',
        backgroundColor: '#ffffff',
    },
    header: {
        marginBottom: 30,
        borderBottomWidth: 2,
        borderBottomStyle: 'solid',
        borderBottomColor: '#1a1a1a',
        paddingBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 5,
        color: '#1a1a1a',
    },
    subtitle: {
        fontSize: 12,
        color: '#666666',
        marginBottom: 3,
    },
    orderInfo: {
        marginBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    orderNumber: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#1a1a1a',
        borderBottomWidth: 1,
        borderBottomStyle: 'solid',
        borderBottomColor: '#cccccc',
        paddingBottom: 5,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 5,
    },
    label: {
        width: '40%',
        fontWeight: 'bold',
        color: '#333333',
    },
    value: {
        width: '60%',
        color: '#000000',
    },
    table: {
        marginTop: 10,
        marginBottom: 10,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomStyle: 'solid',
        borderBottomColor: '#eeeeee',
        paddingVertical: 8,
    },
    tableHeader: {
        backgroundColor: '#f5f5f5',
        fontWeight: 'bold',
    },
    tableColLabel: {
        width: '50%',
        paddingLeft: 8,
        fontSize: 11,
    },
    tableColValue: {
        width: '50%',
        textAlign: 'right',
        paddingRight: 8,
        fontSize: 11,
    },
    diagnosisBox: {
        backgroundColor: '#f9f9f9',
        padding: 10,
        borderRadius: 4,
        marginTop: 5,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: '#e0e0e0',
    },
    diagnosisText: {
        fontSize: 10,
        lineHeight: 1.5,
        color: '#333333',
    },
    warrantyBox: {
        backgroundColor: '#fff9e6',
        padding: 15,
        borderRadius: 4,
        marginTop: 20,
        borderWidth: 2,
        borderStyle: 'solid',
        borderColor: '#ffd700',
    },
    warrantyTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#b8860b',
        textAlign: 'center',
    },
    warrantyText: {
        fontSize: 9,
        lineHeight: 1.6,
        color: '#333333',
        textAlign: 'justify',
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 40,
        right: 40,
        textAlign: 'center',
        color: '#666666',
        fontSize: 9,
        borderTopWidth: 1,
        borderTopStyle: 'solid',
        borderTopColor: '#cccccc',
        paddingTop: 10,
    },
});

interface ServicePDFProps {
    serviceOrder: ServiceOrder;
}

export const ServicePDF: React.FC<ServicePDFProps> = ({ serviceOrder }) => {
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP',
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-CL', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <Document>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>ORDEN DE SERVICIO TÉCNICO</Text>
                    <Text style={styles.subtitle}>Taller Especializado en Audio Profesional</Text>
                    <Text style={styles.subtitle}>Pioneer CDJs • Mixers • Mesas de Sonido</Text>
                </View>

                {/* Order Info */}
                <View style={styles.orderInfo}>
                    <Text style={styles.orderNumber}>Orden N° {serviceOrder.orderNumber}</Text>
                    <Text style={styles.orderNumber}>
                        Fecha: {formatDate(serviceOrder.dates.ingressDate)}
                    </Text>
                </View>

                {/* Client Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>INFORMACIÓN DEL CLIENTE</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Nombre:</Text>
                        <Text style={styles.value}>{serviceOrder.client.name}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>RUT/ID:</Text>
                        <Text style={styles.value}>{serviceOrder.client.rut}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Teléfono:</Text>
                        <Text style={styles.value}>{serviceOrder.client.phone}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Email:</Text>
                        <Text style={styles.value}>{serviceOrder.client.email}</Text>
                    </View>
                </View>

                {/* Equipment Information */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>INFORMACIÓN DEL EQUIPO</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Marca:</Text>
                        <Text style={styles.value}>{serviceOrder.equipment.brand}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Modelo:</Text>
                        <Text style={styles.value}>{serviceOrder.equipment.model}</Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Número de Serie:</Text>
                        <Text style={styles.value}>{serviceOrder.equipment.serialNumber}</Text>
                    </View>
                </View>

                {/* Diagnosis */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>DIAGNÓSTICO INICIAL</Text>
                    <View style={styles.diagnosisBox}>
                        <Text style={styles.diagnosisText}>
                            {serviceOrder.diagnosis.description}
                        </Text>
                    </View>
                </View>

                {/* Costs */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>COSTOS DEL SERVICIO</Text>
                    <View style={styles.table}>
                        <View style={[styles.tableRow, styles.tableHeader]}>
                            <Text style={styles.tableColLabel}>Concepto</Text>
                            <Text style={styles.tableColValue}>Monto</Text>
                        </View>
                        <View style={styles.tableRow}>
                            <Text style={styles.tableColLabel}>Valor de Revisión</Text>
                            <Text style={styles.tableColValue}>
                                {formatCurrency(serviceOrder.costs.inspectionFee)}
                            </Text>
                        </View>
                        <View style={styles.tableRow}>
                            <Text style={styles.tableColLabel}>Presupuesto Estimado</Text>
                            <Text style={styles.tableColValue}>
                                {formatCurrency(serviceOrder.costs.estimatedBudget)}
                            </Text>
                        </View>
                        <View style={styles.tableRow}>
                            <Text style={styles.tableColLabel}>Abono Realizado</Text>
                            <Text style={styles.tableColValue}>
                                {formatCurrency(serviceOrder.costs.deposit)}
                            </Text>
                        </View>
                        <View style={[styles.tableRow, styles.tableHeader]}>
                            <Text style={styles.tableColLabel}>Saldo Pendiente</Text>
                            <Text style={styles.tableColValue}>
                                {formatCurrency(
                                    serviceOrder.costs.estimatedBudget - serviceOrder.costs.deposit
                                )}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Dates */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>FECHAS</Text>
                    <View style={styles.row}>
                        <Text style={styles.label}>Fecha de Ingreso:</Text>
                        <Text style={styles.value}>
                            {formatDate(serviceOrder.dates.ingressDate)}
                        </Text>
                    </View>
                    <View style={styles.row}>
                        <Text style={styles.label}>Fecha Estimada de Entrega:</Text>
                        <Text style={styles.value}>
                            {formatDate(serviceOrder.dates.estimatedDeliveryDate)}
                        </Text>
                    </View>
                </View>

                {/* Warranty Clause */}
                <View style={styles.warrantyBox}>
                    <Text style={styles.warrantyTitle}>⚠ CLÁUSULA DE GARANTÍA</Text>
                    <Text style={styles.warrantyText}>
                        Este documento certifica una garantía técnica de 2 meses a partir de la
                        fecha de entrega, cubriendo exclusivamente la reparación realizada. La
                        garantía no cubre daños por mal uso, accidentes, exposición a líquidos o
                        modificaciones realizadas por terceros no autorizados. Para hacer válida la
                        garantía, se debe presentar este documento junto con el comprobante de pago.
                    </Text>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text>Taller Audio Pro - Servicio Técnico Especializado</Text>
                    <Text>www.tallerpro.cl | contacto@tallerpro.cl | +56 9 XXXX XXXX</Text>
                </View>
            </Page>
        </Document>
    );
};
