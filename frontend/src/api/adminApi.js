import axiosClient from './axiosClient';

// admin-service (/api/admin) – see README for the response shapes these screens expect
const get = (url) => axiosClient.get(url).then((r) => r.data);

export const getStatistics = () => get('/api/admin/statistics');

export const getTariffs = () => get('/api/admin/tariffs');
export const createTariff = (data) => axiosClient.post('/api/admin/tariffs', data).then((r) => r.data);

export const getCustomers = () => get('/api/admin/customers');
export const getCustomer = (id) => get(`/api/admin/customers/${id}`);

export const getAllBills = () => get('/api/admin/bills');
export const getAllMeterReadings = () => get('/api/admin/meter-readings');
export const getAllPayments = () => get('/api/admin/payments');
