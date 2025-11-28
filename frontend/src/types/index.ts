export interface Agent {
  id: number;
  name: string;
  email?: string;
  created_at: string;
  block_count?: number;
}

export interface Block {
  id: number;
  agent_id: number;
  serial_start: number;
  serial_end: number;
  assigned_at: string;
  notes?: string;
  agent_name?: string;
  agent_email?: string;
  total_slips?: number;
  checked_slips_count?: number;
}

export interface Slip {
  id: number;
  block_id: number;
  serial_number: number;
  has_yellow: boolean;
  has_white: boolean;
  has_pink: boolean;
  reservation_code?: string;
  reservation_code_matches: boolean;
  amount?: number | null;
  amount_matches: boolean;
  checked_at?: string;
  written_off?: boolean;
  written_off_reason?: string;
  transaction_date?: string;
}

export interface InternetCodeRange {
  id: number;
  start_code: number;
  end_code: number;
  created_at: string;
  total_codes?: number;
  used_codes_count?: number;
}

export interface InternetCode {
  id: number;
  range_id: number;
  code: number;
  used: boolean;
  used_at?: string;
}

export interface CreateAgentData {
  name: string;
  email?: string;
}

export interface CreateBlockData {
  agent_id: number;
  serial_start: number;
  serial_end: number;
  notes?: string;
}

export interface UpdateSlipData {
  has_yellow?: boolean;
  has_white?: boolean;
  has_pink?: boolean;
  reservation_code?: string;
  reservation_code_matches?: boolean;
  amount?: number | null;
  amount_matches?: boolean;
  written_off?: boolean;
  written_off_reason?: string;
  transaction_date?: string;
}

export interface CreateInternetCodeRangeData {
  start_code: number;
  end_code: number;
}
