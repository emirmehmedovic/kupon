import { apiClient } from './client';
import type { InternetCodeRange, InternetCode, CreateInternetCodeRangeData } from '../types';

export const getInternetCodeRanges = async (): Promise<{ ranges: InternetCodeRange[] }> => {
  return apiClient.get('/internet-code-ranges/ranges');
};

export const createInternetCodeRange = async (
  data: CreateInternetCodeRangeData
): Promise<{ range: InternetCodeRange }> => {
  return apiClient.post('/internet-code-ranges/ranges', data);
};

export const getInternetCodes = async (params?: {
  range_id?: number;
  used?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{ codes: InternetCode[] }> => {
  const queryParams = new URLSearchParams();
  if (params?.range_id) queryParams.append('range_id', params.range_id.toString());
  if (params?.used !== undefined) queryParams.append('used', params.used.toString());
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());

  const query = queryParams.toString();
  return apiClient.get(`/internet-code-ranges/codes${query ? `?${query}` : ''}`);
};

export const markInternetCodeAsUsed = async (id: number): Promise<{ code: InternetCode }> => {
  return apiClient.patch(`/internet-code-ranges/codes/${id}/use`, {});
};
