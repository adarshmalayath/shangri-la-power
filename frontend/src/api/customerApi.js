import axiosClient from './axiosClient';

// customer-service (/api/customer) – the gateway adds X-User-Id from the JWT
const get = (url) => axiosClient.get(url).then((r) => r.data);
const post = (url, body) => axiosClient.post(url, body).then((r) => r.data);

export const getMeterReadings = () => get('/api/customer/meter-readings');
export const submitMeterReading = (data) => post('/api/customer/meter-readings', data);

export const getBills = () => get('/api/customer/bills');
// Returns a bill, or { message: "No unpaid bills" } when everything is paid
export const getLatestUnpaidBill = () =>
  get('/api/customer/bills/latest-unpaid').then((d) => (d && d.id ? d : null));
export const payBill = (billId) => post(`/api/customer/bills/${billId}/pay`);

export const redeemVoucher = (voucherCode) => post('/api/customer/vouchers/redeem', { voucherCode });
export const getPayments = () => get('/api/customer/payments');

export const getCurrentTariff = () => get('/api/customer/tariff/current');
