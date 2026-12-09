// lib/api/jobs.js — scraped jobs & internships
import API from '../api';

const fail = (err, fallback) => {
  throw new Error(err.response?.data?.message || fallback);
};

export const jobsApi = {
  async getPublic({ page = 1, limit = 12, search = '', jobType = '', workMode = '', days = '' } = {}) {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (jobType) params.set('jobType', jobType);
    if (workMode) params.set('workMode', workMode);
    if (days) params.set('days', days);
    const { data } = await API.get(`/jobs/public?${params}`);
    return data;
  },

  async getPublicById(id) {
    const { data } = await API.get(`/jobs/public/${id}`);
    return data;
  },

  async getAll({ page = 1, limit = 20, search = '', status = '', jobType = '', workMode = '', companyId = '', category = '', sort = '' } = {}) {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    if (status) params.set('status', status);
    if (jobType) params.set('jobType', jobType);
    if (workMode) params.set('workMode', workMode);
    if (companyId) params.set('companyId', companyId);
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    const { data } = await API.get(`/jobs?${params}`);
    return data;
  },

  async getById(id) {
    const { data } = await API.get(`/jobs/${id}`);
    return data;
  },

  async getStats() {
    const { data } = await API.get('/jobs/stats');
    return data;
  },

  async update(id, payload) {
    try {
      const { data } = await API.put(`/jobs/${id}`, payload);
      return data;
    } catch (err) {
      fail(err, 'Failed to update job');
    }
  },

  async deleteById(id) {
    try {
      const { data } = await API.delete(`/jobs/${id}`);
      return data;
    } catch (err) {
      fail(err, 'Failed to delete job');
    }
  },

  async deleteMany({ ids = [], all = false, filters = {} } = {}) {
    try {
      const { data } = await API.post('/jobs/bulk-delete', { ids, all, filters });
      return data;
    } catch (err) {
      fail(err, 'Failed to delete jobs');
    }
  },

  async updateMany({ ids = [], all = false, filters = {}, status } = {}) {
    try {
      const { data } = await API.post('/jobs/bulk-status', { ids, all, filters, status });
      return data;
    } catch (err) {
      fail(err, 'Failed to update jobs');
    }
  },
};
