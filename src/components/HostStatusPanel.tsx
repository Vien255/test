import { Check, Copy, Globe, Lock, RefreshCw, Search, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { HostRuntimeInfo } from '../types/domain';

interface HostStatusPanelProps {
  info: HostRuntimeInfo;
  onRefresh: () => void;
  onInspectDns: (domain: string) => void;
}

export function HostStatusPanel({ info, onRefresh, onInspectDns }: HostStatusPanelProps) {
  const [copiedField, setCopiedField] = useState<'hostname' | 'origin' | null>(null);

  const handleCopy = async (value: string, field: 'hostname' | 'origin') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <section id="overview" className="scroll-mt-24">
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 pb-6 border-b border-slate-200">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700">Trạng thái truy cập hiện tại</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-mono">Cập nhật lúc {info.checkedAt}</span>
              <span aria-hidden="true">·</span>
              {info.isHttps ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  HTTPS đang hoạt động
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  Đang chạy qua HTTP
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 font-mono break-all">
              {info.hostname}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Nếu bạn đang truy cập trang này bằng tên miền tùy chỉnh vừa gắn, tên miền đó đã trỏ thành công về ứng dụng.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy(info.hostname, 'hostname')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedField === 'hostname' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Đã sao chép tên miền</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>Sao chép tên miền</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onInspectDns(info.hostname)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Tra cứu DNS tên miền này</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">Origin đầy đủ</div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-mono text-slate-900 truncate" title={info.origin}>
                {info.origin}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(info.origin, 'origin')}
                aria-label="Sao chép Origin"
                className="p-1 text-slate-400 hover:text-slate-700 rounded focus-visible:outline-2 focus-visible:outline-blue-600 shrink-0 cursor-pointer"
              >
                {copiedField === 'origin' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">Giao thức & Cổng</div>
            <div className="text-sm font-mono tabular-nums text-slate-900">
              {info.protocol} · Port {info.port}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">Đường dẫn (Path)</div>
            <div className="text-sm font-mono text-slate-900 truncate" title={info.pathname}>
              {info.pathname || '/'}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500">Môi trường Host</div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <Globe className="w-4 h-4 text-slate-400" aria-hidden="true" />
                {info.isLocalhost ? 'Local / Nội bộ' : 'Public / Tên miền mạng'}
              </span>
              <button
                type="button"
                onClick={onRefresh}
                aria-label="Làm mới thông tin host"
                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
