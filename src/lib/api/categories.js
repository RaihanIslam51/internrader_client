// lib/api/categories.js — industry categories & company/job coverage
import API from '../api';

export const categoriesApi = {
  /** Canonical categories with `stats: { companies, active, jobs }`. */
  async getAll() {
    const { data } = await API.get('/categories');
    return data;
  },
};
