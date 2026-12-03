import { ExternalLink, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { isValidDomainName, normalizeDomainInput, queryPublicDns } from '../services/dnsService';
import { DnsRecordType, TestDomainEntry } from '../types/domain';

interface DomainChecklistPanelProps {
  currentHostname: string;
  onSelectForLookup: (domain: string) => void;
}

const STORAGE_KEY = 'domain_check_saved_entries_v1';

export function DomainChecklistPanel({
  currentHostname,
  onSelectForLookup,
}: DomainChecklistPanelProps) {
  const [entries, setEntries] = useState<TestDomainEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [newDomain, setNewDomain] = useState('');
  const [recordType, setRecordType] = useState<DnsRecordType>('CNAME');
  const [expectedTarget, setExpectedTarget] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage write errors
    }
  }, [entries]);

  const handleAddEntry = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeDomainInput(newDomain);

    if (!isValidDomainName(cleaned)) {
      setFormError('Vui lòng nhập tên miền hợp lệ (ví dụ: app.tenmien.vn).');
      return;
    }

    setFormError(null);
    const entry: TestDomainEntry = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`,
      domain: cleaned,
      recordType,
      expectedTarget: expectedTarget.trim(),
      note: note.trim(),
      createdAt: new Date().toLocaleDateString('vi-VN'),
    };

    setEntries((prev) => [entry, ...prev]);
    setNewDomain('');
    setExpectedTarget('');
    setNote('');
  };

  const handleCheckRow = async (entry: TestDomainEntry) => {
    setCheckingId(entry.id);
    try {
      const res = await queryPublicDns(entry.domain, entry.recordType);
      const summary =
        res.answers.length > 0
          ? res.answers.map((a) => a.data).join(', ')
          : `Chưa thấy bản ghi ${entry.recordType}`;

      setEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                lastCheckedStatus: res.answers.length > 0 ? 'found' : 'not_found',
                lastCheckedSummary: summary,
                lastCheckedAt: res.queriedAt,
              }
            : item
        )
      );
    } catch (err) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === entry.id
            ? {
                ...item,
                lastCheckedStatus: 'error',
                lastCheckedSummary:
                  err instanceof Error ? err.message : 'Lỗi tra cứu DNS',
                lastCheckedAt: new Date().toLocaleTimeString('vi-VN', {
                  hour12: false,
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                }),
              }
            : item
        )
      );
    } finally {
      setCheckingId(null);
    }
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredEntries = entries.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.domain.toLowerCase().includes(q) ||
      item.expectedTarget.toLowerCase().includes(q) ||
      item.note.toLowerCase().includes(q)
    );
  });

  return (
    <section id="domains" className="scroll-mt-24">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900">
              Danh sách tên miền đang test
            </h2>
            <p className="text-sm text-slate-600">
              Lưu lại các tên miền bạn đang cấu hình để bấm kiểm tra nhanh DNS và mở thử trong tab mới.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{showAddForm ? 'Ẩn biểu mẫu' : 'Thêm tên miền test'}</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddEntry}
            className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2 space-y-1">
                <label htmlFor="new-test-domain" className="block text-xs font-medium text-slate-700">
                  Tên miền thử nghiệm
                </label>
                <input
                  id="new-test-domain"
                  type="text"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  placeholder="vd: test.tenmiencuaban.com"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="new-record-type" className="block text-xs font-medium text-slate-700">
                  Loại bản ghi
                </label>
                <select
                  id="new-record-type"
                  value={recordType}
                  onChange={(e) => setRecordType(e.target.value as DnsRecordType)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="CNAME">CNAME</option>
                  <option value="A">A</option>
                  <option value="AAAA">AAAA</option>
                  <option value="TXT">TXT</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="new-expected-target" className="block text-xs font-medium text-slate-700">
                  Giá trị đích kỳ vọng (tuỳ chọn)
                </label>
                <input
                  id="new-expected-target"
                  type="text"
                  value={expectedTarget}
                  onChange={(e) => setExpectedTarget(e.target.value)}
                  placeholder={currentHostname}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú ngắn (ví dụ: trỏ qua Cloudflare)"
                className="flex-1 px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Lưu tên miền</span>
              </button>
            </div>

            {formError && (
              <p className="text-xs text-red-700 font-medium">{formError}</p>
            )}
          </form>
        )}

        {entries.length > 0 && (
          <div className="flex items-center justify-between gap-4">
            <div className="relative w-full max-w-xs">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Lọc tên miền..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <span className="text-xs text-slate-500 tabular-nums shrink-0">
              {filteredEntries.length} / {entries.length} tên miền
            </span>
          </div>
        )}

        {entries.length === 0 ? (
          <div className="p-8 text-center border border-dashed border-slate-300 rounded-lg space-y-3">
            <p className="text-sm font-medium text-slate-800">
              Chưa có tên miền nào được lưu trong danh sách test.
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Thêm tên miền bạn muốn kiểm tra ở biểu mẫu phía trên để theo dõi trạng thái DNS và mở kiểm tra nhanh bất kỳ lúc nào.
            </p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-6 text-center border border-slate-200 rounded-lg text-sm text-slate-600">
            Không có tên miền nào khớp với từ khóa "{searchQuery}".
          </div>
        ) : (
          <div className="border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                  <th className="py-2.5 px-4">Tên miền</th>
                  <th className="py-2.5 px-4">Loại</th>
                  <th className="py-2.5 px-4">Kết quả kiểm tra gần nhất</th>
                  <th className="py-2.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredEntries.map((entry) => {
                  const isChecking = checkingId === entry.id;
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="font-mono font-medium text-slate-900">
                          {entry.domain}
                        </div>
                        {(entry.expectedTarget || entry.note) && (
                          <div className="text-xs text-slate-500 mt-0.5">
                            {entry.expectedTarget && (
                              <span className="font-mono">Đích: {entry.expectedTarget}</span>
                            )}
                            {entry.expectedTarget && entry.note && ' · '}
                            {entry.note && <span>{entry.note}</span>}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">
                        {entry.recordType}
                      </td>

                      <td className="py-3 px-4">
                        {entry.lastCheckedStatus ? (
                          <div className="space-y-0.5">
                            <div
                              className={`text-xs font-medium ${
                                entry.lastCheckedStatus === 'found'
                                  ? 'text-emerald-700'
                                  : entry.lastCheckedStatus === 'not_found'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                              }`}
                            >
                              {entry.lastCheckedStatus === 'found'
                                ? 'Đã phân giải'
                                : entry.lastCheckedStatus === 'not_found'
                                ? 'Chưa có bản ghi'
                                : 'Lỗi kiểm tra'}
                              {entry.lastCheckedAt && (
                                <span className="text-slate-400 font-mono font-normal ml-2 tabular-nums">
                                  {entry.lastCheckedAt}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-mono text-slate-700 break-all">
                              {entry.lastCheckedSummary}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Chưa kiểm tra</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleCheckRow(entry)}
                            disabled={isChecking}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`}
                              aria-hidden="true"
                            />
                            <span>Kiểm tra</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectForLookup(entry.domain)}
                            className="px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                          >
                            Chi tiết
                          </button>

                          <a
                            href={`https://${entry.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Mở https://${entry.domain} trong tab mới`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleRemoveEntry(entry.id)}
                            aria-label={`Xóa ${entry.domain}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
