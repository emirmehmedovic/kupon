import { apiClient } from './client';
import type { Agent, CreateAgentData } from '../types';

export const getAgents = async (): Promise<{ agents: Agent[] }> => {
  return apiClient.get('/agents');
};

export const createAgent = async (data: CreateAgentData): Promise<{ agent: Agent }> => {
  return apiClient.post('/agents', data);
};

export const getAgentById = async (id: number): Promise<{ agent: Agent; blocks: any[] }> => {
  return apiClient.get(`/agents/${id}`);
};
