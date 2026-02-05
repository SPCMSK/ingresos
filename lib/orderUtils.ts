import { supabase } from './supabase';
import { ServiceOrder } from '@/types';

// Convert database record to ServiceOrder type
export const mapDbRecordToServiceOrder = (record: any): ServiceOrder => {
    return {
        orderNumber: record.order_number,
        status: record.status || 'pending',
        client: {
            name: record.client_name,
            rut: record.client_rut,
            phone: record.client_phone,
            email: record.client_email,
        },
        equipment: {
            brand: record.equipment_brand,
            model: record.equipment_model,
            serialNumber: record.equipment_serial_number,
        },
        diagnosis: {
            description: record.diagnosis_description,
        },
        costs: {
            inspectionFee: record.cost_inspection_fee,
            estimatedBudget: record.cost_estimated_budget,
            deposit: record.cost_deposit,
        },
        dates: {
            ingressDate: record.date_ingress,
            estimatedDeliveryDate: record.date_estimated_delivery,
        },
    };
};

export const getNextOrderNumber = async (): Promise<string> => {
    const { data, error } = await supabase.rpc('get_next_order_number');

    if (error) {
        console.error('Error getting next order number:', error);
        return `OS-${Date.now().toString().slice(-8)}`;
    }

    return data || `OS-${Date.now().toString().slice(-8)}`;
};

export const saveOrderToSupabase = async (order: ServiceOrder) => {
    const officialOrderNumber = await getNextOrderNumber();

    const orderToSave = {
        order_number: officialOrderNumber,
        status: 'pending',
        client_name: order.client.name,
        client_rut: order.client.rut,
        client_phone: order.client.phone,
        client_email: order.client.email,
        equipment_brand: order.equipment.brand,
        equipment_model: order.equipment.model,
        equipment_serial_number: order.equipment.serialNumber,
        diagnosis_description: order.diagnosis.description,
        cost_inspection_fee: order.costs.inspectionFee,
        cost_estimated_budget: order.costs.estimatedBudget,
        cost_deposit: order.costs.deposit,
        date_ingress: order.dates.ingressDate,
        date_estimated_delivery: order.dates.estimatedDeliveryDate,
    };

    const { data, error } = await supabase
        .from('service_orders')
        .insert([orderToSave])
        .select()
        .single();

    if (error) {
        throw error;
    }

    return mapDbRecordToServiceOrder(data);
};

export const updateOrderStatus = async (orderNumber: string, newStatus: string) => {
    const { error } = await supabase
        .from('service_orders')
        .update({ status: newStatus })
        .eq('order_number', orderNumber);

    if (error) {
        throw error;
    }
};

interface FilterOptions {
    status?: string;
    startDate?: string;
    endDate?: string;
}

export const getOrdersByClient = async (searchTerm: string = '', filters: FilterOptions = {}) => {
    let query = supabase
        .from('service_orders')
        .select('*')
        .order('created_at', { ascending: false });

    if (searchTerm) {
        query = query.or(`client_name.ilike.%${searchTerm}%,order_number.ilike.%${searchTerm}%,equipment_model.ilike.%${searchTerm}%`);
    }

    if (filters.status && filters.status !== 'all') {
        query = query.eq('status', filters.status);
    }

    if (filters.startDate) {
        query = query.gte('date_ingress', filters.startDate);
    }

    if (filters.endDate) {
        query = query.lte('date_ingress', filters.endDate);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data.map(mapDbRecordToServiceOrder);
};
