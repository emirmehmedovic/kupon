import { apiClient } from './client';
import type { Slip, UpdateSlipData } from '../types';

export const getSlips = async (params?: {
  serial_number?: number;
  block_id?: number;
  page?: number;
  pageSize?: number;
}): Promise<{ slips: Slip[] }> => {
  const queryParams = new URLSearchParams();
  if (params?.serial_number) queryParams.append('serial_number', params.serial_number.toString());
  if (params?.block_id) queryParams.append('block_id', params.block_id.toString());
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());

  const query = queryParams.toString();
  return apiClient.get(`/slips${query ? `?${query}` : ''}`);
};

export const updateSlip = async (id: number, data: UpdateSlipData): Promise<{ slip: Slip }> => {
  return apiClient.patch(`/slips/${id}`, data);
};
