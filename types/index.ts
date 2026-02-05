export interface ClientInfo {
    name: string;
    rut: string;
    phone: string;
    email: string;
}

export interface EquipmentInfo {
    brand: string;
    model: string;
    serialNumber: string;
}

export interface DiagnosisInfo {
    description: string;
}

export interface CostInfo {
    inspectionFee: number;
    estimatedBudget: number;
    deposit: number;
}

export interface DateInfo {
    ingressDate: string;
    estimatedDeliveryDate: string;
}

export type OrderStatus = 'pending' | 'in_progress' | 'repaired' | 'delivered';

export interface ServiceOrder {
    orderNumber: string;
    status?: OrderStatus;
    client: ClientInfo;
    equipment: EquipmentInfo;
    diagnosis: DiagnosisInfo;
    costs: CostInfo;
    dates: DateInfo;
}
