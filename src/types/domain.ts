export type DnsRecordType = 'A' | 'CNAME' | 'AAAA' | 'TXT' | 'NS';

export interface DnsAnswer {
  name: string;
  type: number;
  typeLabel: string;
  TTL: number;
  data: string;
}

export interface DnsLookupResult {
  domain: string;
  recordType: DnsRecordType;
  status: number;
  statusText: string;
  answers: DnsAnswer[];
  queriedAt: string;
  responseTimeMs: number;
}

export interface HostRuntimeInfo {
  hostname: string;
  host: string;
  origin: string;
  href: string;
  protocol: string;
  port: string;
  pathname: string;
  isHttps: boolean;
  isLocalhost: boolean;
  checkedAt: string;
}

export interface TestDomainEntry {
  id: string;
  domain: string;
  recordType: DnsRecordType;
  expectedTarget: string;
  note: string;
  lastCheckedStatus?: 'found' | 'not_found' | 'error';
  lastCheckedSummary?: string;
  lastCheckedAt?: string;
  createdAt: string;
}
