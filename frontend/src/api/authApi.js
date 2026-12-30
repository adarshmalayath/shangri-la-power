import axiosClient from './axiosClient';

// auth-service (/api/auth)
export const login = (data) => axiosClient.post('/api/auth/login', data).then((r) => r.data);
export const register = (data) => axiosClient.post('/api/auth/register', data).then((r) => r.data);
export const getMe = () => axiosClient.get('/api/auth/me').then((r) => r.data);

// council-tax-service – looks up the council tax band for a postcode
// Expected response: { postcode: "LE1 7RH", band: "C" }
export const checkCouncilTax = (postcode, address) =>
  axiosClient
    .get('/rest/council_tax_check', { params: { postcode, address } })
    .then((r) => r.data);
