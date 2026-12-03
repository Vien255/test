import { useState } from 'react';
import { DnsLookupPanel } from './components/DnsLookupPanel';
import { DomainChecklistPanel } from './components/DomainChecklistPanel';
import { HostStatusPanel } from './components/HostStatusPanel';
import { readHostRuntimeInfo } from './services/dnsService';
import { HostRuntimeInfo } from './types/domain';

export default function App() {
  const [hostInfo, setHostInfo] = useState<HostRuntimeInfo>(() => readHostRuntimeInfo());
  const [lookupRequest, setLookupRequest] = useState<{ domain: string; nonce: number } | null>(
    null
  );

  const handleRefreshHost = () => {
    setHostInfo(readHostRuntimeInfo());
  };

  const handleInspectDns = (domain: string) => {
    setLookupRequest({ domain, nonce: Date.now() });
    const el = document.getElementById('dns-lookup');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
          >
            DomainCheck
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#overview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tổng quan
            </a>
            <a
              href="#dns-lookup"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Kiểm tra DNS
            </a>
            <a
              href="#domains"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Danh sách test
            </a>
            <a
              href="#guide"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hướng dẫn
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRefreshHost}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Làm mới kiểm tra
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
        <HostStatusPanel
          info={hostInfo}
          onRefresh={handleRefreshHost}
          onInspectDns={handleInspectDns}
        />

        <DnsLookupPanel externalDomainRequest={lookupRequest} />

        <DomainChecklistPanel
          currentHostname={hostInfo.hostname}
          onSelectForLookup={handleInspectDns}
        />

        <section id="guide" className="scroll-mt-24">
          <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-slate-900">
                Các bước nhanh khi gắn tên miền tùy chỉnh
              </h2>
              <p className="text-sm text-slate-600">
                Đối chiếu nhanh khi bạn cấu hình DNS và kiểm tra kết nối tên miền mới.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  01. Trỏ bản ghi DNS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Dùng bản ghi <span className="font-mono text-slate-900">CNAME</span> cho tên miền phụ (như <span className="font-mono text-slate-900">www</span>, <span className="font-mono text-slate-900">app</span>) hoặc bản ghi <span className="font-mono text-slate-900">A</span> cho tên miền gốc.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  02. Xác nhận phân giải DNS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Dùng mục Tra cứu DNS phía trên để kiểm tra bản ghi đã cập nhật đúng địa chỉ đích và hết thời gian chờ TTL hay chưa.
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">
                  03. Mở tên miền & kiểm tra HTTPS
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Truy cập trực tiếp tên miền mới. Nếu phần Tổng quan hiển thị đúng tên miền đó kèm trạng thái HTTPS, quá trình thêm tên miền đã hoàn tất.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>DomainCheck · Công cụ kiểm tra thêm tên miền</span>
          <span className="font-mono">{hostInfo.hostname}</span>
        </div>
      </footer>
    </div>
  );
}
