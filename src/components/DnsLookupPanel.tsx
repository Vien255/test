import { AlertCircle, CheckCircle2, Loader2, Search } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { queryPublicDns } from '../services/dnsService';
import { DnsLookupResult, DnsRecordType } from '../types/domain';

interface DnsLookupPanelProps {
  externalDomainRequest: { domain: string; nonce: number } | null;
}

const RECORD_TYPES: DnsRecordType[] = ['A', 'CNAME', 'AAAA', 'TXT', 'NS'];

export function DnsLookupPanel({ externalDomainRequest }: DnsLookupPanelProps) {
  const [domainInput, setDomainInput] = useState<string>(() => {
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1' ? '' : host;
  });
  const [recordType, setRecordType] = useState<DnsRecordType>('A');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DnsLookupResult | null>(null);

  const runLookup = async (targetDomain: string, targetType: DnsRecordType) => {
    setLoading(true);
    setError(null);

    try {
      const data = await queryPublicDns(targetDomain, targetType);
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Không thể tra cứu DNS lúc này.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalDomainRequest?.domain) {
      setDomainInput(externalDomainRequest.domain);
      void runLookup(externalDomainRequest.domain, recordType);
    }
  }, [externalDomainRequest]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runLookup(domainInput, recordType);
  };

  const handleSelectRecordType = (type: DnsRecordType) => {
    setRecordType(type);
    if (domainInput.trim()) {
      void runLookup(domainInput, type);
    }
  };

  return (
    <section id="dns-lookup" className="scroll-mt-24">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900">
              Tra cứu bản ghi DNS trực tiếp
            </h2>
            <p className="text-sm text-slate-600">
              Kiểm tra xem tên miền mới thêm đã nhận bản ghi A, CNAME hoặc TXT trên hệ thống DNS công khai hay chưa.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
            {RECORD_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleSelectRecordType(type)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  recordType === type
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="dns-domain-input" className="sr-only">
              Nhập tên miền cần kiểm tra
            </label>
            <input
              id="dns-domain-input"
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Ví dụ: app.tenmiencuaban.com hoặc example.com"
              className="w-full px-4 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !domainInput.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Đang tra cứu</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Tra cứu DNS</span>
              </>
            )}
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading && !result && (
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <div className="h-10 bg-slate-50 border-b border-slate-200 px-4 flex items-center">
              <div className="h-3 w-48 bg-slate-200 rounded" />
            </div>
            <div className="divide-y divide-slate-200">
              <div className="h-11 px-4 flex items-center justify-between">
                <div className="h-3 w-36 bg-slate-200 rounded" />
                <div className="h-3 w-24 bg-slate-200 rounded" />
              </div>
              <div className="h-11 px-4 flex items-center justify-between">
                <div className="h-3 w-44 bg-slate-200 rounded" />
                <div className="h-3 w-28 bg-slate-200 rounded" />
              </div>
            </div>
          </div>
        )}

        {!loading && result && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-2">
                {result.answers.length > 0 ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Tìm thấy {result.answers.length} bản ghi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                    <AlertCircle className="w-4 h-4" aria-hidden="true" />
                    Chưa có bản ghi {result.recordType}
                  </span>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono">{result.statusText}</span>
              </div>

              <div className="font-mono tabular-nums text-slate-500">
                {result.responseTimeMs} ms · {result.queriedAt}
              </div>
            </div>

            {result.answers.length > 0 ? (
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                      <th className="py-2.5 px-4">Tên miền</th>
                      <th className="py-2.5 px-4">Loại</th>
                      <th className="py-2.5 px-4 text-right">TTL (giây)</th>
                      <th className="py-2.5 px-4">Giá trị trỏ tới</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {result.answers.map((ans, index) => (
                      <tr key={`${ans.name}-${ans.data}-${index}`} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono text-slate-900 whitespace-nowrap">
                          {ans.name}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                          {ans.typeLabel}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 text-right whitespace-nowrap">
                          {ans.TTL}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-900 break-all">
                          {ans.data}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center border border-slate-200 rounded-lg bg-slate-50">
                <p className="text-sm text-slate-700 font-medium">
                  Chưa ghi nhận bản ghi {result.recordType} cho {result.domain}.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Hãy kiểm tra lại cấu hình DNS tại nhà cung cấp tên miền hoặc thử đổi sang loại bản ghi CNAME / A.
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && !result && !error && (
          <div className="p-6 text-center border border-dashed border-slate-300 rounded-lg">
            <p className="text-sm text-slate-600">
              Nhập tên miền bạn vừa thêm ở ô phía trên rồi bấm <span className="font-medium text-slate-900">Tra cứu DNS</span> để xem kết quả phân giải thực tế.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
