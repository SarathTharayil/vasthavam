import Link from "next/link";
import { logoutAdmin } from "@/app/actions/admin-auth";

const NAV = [
  { href: "/admin/headlines", label: "Headlines", icon: "📰" },
  { href: "/admin/claims", label: "Claims", icon: "✅" },
  { href: "/admin/notes", label: "Notes", icon: "📝" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex bg-[#F9FAFB] overflow-hidden font-manjari">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 bg-white border-r border-[#E4E9F0] shadow-[4px_0_24px_rgba(27,42,74,0.02)] flex flex-col z-10 relative">
        {/* Brand */}
        <div className="px-6 py-6 border-b border-[#E4E9F0]">
          <Link href="/admin/headlines" className="inline-block">
            <span className="font-manjari font-bold text-[22px] tracking-tight text-navy leading-none">
              Vasthavam
            </span>
            <span className="block font-manjari text-[11px] font-bold text-teal mt-1 uppercase tracking-[0.15em]">
              Admin Workspace
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1.5">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-manjari text-[14px] font-semibold text-[#4A5878] hover:bg-[#F3F5F9] hover:text-navy transition-all duration-200 group"
            >
              <span className="text-[16px] opacity-80 group-hover:opacity-100 transition-opacity">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-5 border-t border-[#E4E9F0] space-y-1.5 bg-[#FAFBFC]">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] font-manjari text-[13px] font-semibold text-[#8794AD] hover:text-navy hover:bg-[#F0F2F5] transition-colors"
          >
            <span className="text-[14px]">↗</span> View live site
          </Link>
          <form action={logoutAdmin}>
            <button
              type="submit"
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[8px] font-manjari text-[13px] font-semibold text-[#8794AD] hover:text-[#B82B2B] hover:bg-[#FEF2F2] transition-colors text-left"
            >
              <span className="text-[14px]">⎋</span> Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto relative">{children}</main>
    </div>
  );
}
