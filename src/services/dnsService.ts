import { DnsAnswer, DnsLookupResult, DnsRecordType, HostRuntimeInfo } from '../types/domain';

const DNS_TYPE_NUMBERS: Record<number, string> = {
  1: 'A',
  2: 'NS',
  5: 'CNAME',
  6: 'SOA',
  15: 'MX',
  16: 'TXT',
  28: 'AAAA',
};

const DNS_RCODE_LABELS: Record<number, string> = {
  0: 'NOERROR (Thành công)',
  1: 'FORMERR (Sai định dạng)',
  2: 'SERVFAIL (Lỗi máy chủ DNS)',
  3: 'NXDOMAIN (Tên miền không tồn tại)',
  5: 'REFUSED (Bị từ chối)',
};

export function normalizeDomainInput(raw: string): string {
  let cleaned = raw.trim().toLowerCase();
  if (!cleaned) return '';

  cleaned = cleaned.replace(/^https?:\/\//, '');
  cleaned = cleaned.split('/')[0];
  cleaned = cleaned.split('?')[0];
  cleaned = cleaned.split('#')[0];
  cleaned = cleaned.split(':')[0];
  cleaned = cleaned.replace(/\.+$/, '');

  return cleaned;
}

export function isValidDomainName(domain: string): boolean {
  if (!domain || domain.length > 253) return false;
  if (domain === 'localhost') return true;
  const domainRegex = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  return domainRegex.test(domain);
}

export function readHostRuntimeInfo(): HostRuntimeInfo {
  const loc = window.location;
  const isHttps = loc.protocol === 'https:';
  const isLocalhost =
    loc.hostname === 'localhost' ||
    loc.hostname === '127.0.0.1' ||
    loc.hostname.endsWith('.local');

  const resolvedPort = loc.port || (isHttps ? '443' : '80');

  return {
    hostname: loc.hostname,
    host: loc.host,
    origin: loc.origin,
    href: loc.href,
    protocol: loc.protocol.replace(':', '').toUpperCase(),
    port: resolvedPort,
    pathname: loc.pathname,
    isHttps,
    isLocalhost,
    checkedAt: new Date().toLocaleTimeString('vi-VN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

export async function queryPublicDns(
  rawDomain: string,
  recordType: DnsRecordType
): Promise<DnsLookupResult> {
  const domain = normalizeDomainInput(rawDomain);
  if (!isValidDomainName(domain)) {
    throw new Error('Tên miền không hợp lệ. Ví dụ đúng: example.com hoặc app.tenmien.vn');
  }

  if (domain === 'localhost') {
    throw new Error('Không thể tra cứu DNS công khai cho localhost.');
  }

  const start = performance.now();
  const url = `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(recordType)}`;

  const response = await fetch(url, {
    headers: {
      Accept: 'application/dns-json',
    },
  });

  if (!response.ok) {
    throw new Error(`Máy chủ DNS phản hồi mã lỗi ${response.status}`);
  }

  const payload = await response.json();
  const elapsed = Math.round(performance.now() - start);

  const answers: DnsAnswer[] = Array.isArray(payload.Answer)
    ? payload.Answer.map((item: { name: string; type: number; TTL: number; data: string }) => ({
        name: item.name.replace(/\.$/, ''),
        type: item.type,
        typeLabel: DNS_TYPE_NUMBERS[item.type] || `TYPE${item.type}`,
        TTL: item.TTL,
        data: String(item.data).replace(/^"|"$/g, '').replace(/\.$/, ''),
      }))
    : [];

  return {
    domain,
    recordType,
    status: payload.Status ?? 0,
    statusText: DNS_RCODE_LABELS[payload.Status] || `Mã phản hồi ${payload.Status}`,
    answers,
    queriedAt: new Date().toLocaleTimeString('vi-VN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    responseTimeMs: elapsed,
  };
}
