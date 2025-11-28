import { apiClient } from './client';
import type { Block, CreateBlockData, Slip } from '../types';

export const getBlocks = async (params?: {
  agent_id?: number;
  page?: number;
  pageSize?: number;
}): Promise<{ blocks: Block[] }> => {
  const queryParams = new URLSearchParams();
  if (params?.agent_id) queryParams.append('agent_id', params.agent_id.toString());
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());

  const query = queryParams.toString();
  return apiClient.get(`/blocks${query ? `?${query}` : ''}`);
};

export const createBlock = async (data: CreateBlockData): Promise<{ block: Block }> => {
  return apiClient.post('/blocks', data);
};

export const getBlockById = async (id: number): Promise<{ block: Block; slips: Slip[] }> => {
  return apiClient.get(`/blocks/${id}`);
};

export const deleteBlock = async (id: number): Promise<{ message: string }> => {
  return apiClient.delete(`/blocks/${id}`);
};
