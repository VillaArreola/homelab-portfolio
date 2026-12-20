"use client";

import { useRef, useState } from "react";
import { BookOpen, ChevronDown, Flag, Github, Globe, Linkedin, Mail, Scale, SquareDashedBottomCode } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sites = [
  { label: "CTF", href: "https://ctf.villaarreola.com", Icon: Flag, color: "text-purple-400" },
  { label: "Cheat Sheets", href: "https://cheats.villaarreola.com", Icon: SquareDashedBottomCode, color: "text-blue-400" },
  { label: "Knowledge Base", href: "https://kb.villaarreola.com", Icon: BookOpen, color: "text-amber-400" },
  { label: "villaarreola.com", href: "https://www.villaarreola.com", Icon: Globe, color: "text-emerald-400" },
];

const contacts = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/villaarreola", Icon: Linkedin },
  { label: "GitHub", href: "https://github.com/villaarreola", Icon: Github },
  { label: "Email", href: "mailto:contact@villaarreola.com", Icon: Mail },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  return (
    <header className="relative z-40 flex min-h-15 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-950 px-3 sm:px-5">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-slate-900 focus:p-3">Skip to content</a>
      <Link href="/" aria-current={path === "/" ? "page" : undefined} aria-label="Villa Lab home" className="flex min-h-11 items-center gap-2 text-base font-semibold tracking-tight text-slate-100 sm:gap-3">
        <Image src="/android-chrome-192x192.png" unoptimized width={36} height={36} alt="" />
        <span>Villa <span className="text-blue-300">Lab</span></span>
      </Link>
      <noscript>
        <style>{"#site-links { display:flex } [aria-controls=site-links] { display:none } @media (width < 80rem) { #site-links { position:static } header { flex-wrap:wrap; max-height:35dvh; overflow:auto } }"}</style>
      </noscript>
      <nav
        aria-label="VillaArreola sites and links"
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={event => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            trigger.current?.focus();
          }
        }}
      >
        <button
          ref={trigger}
          aria-expanded={open}
          aria-controls="site-links"
          onClick={() => setOpen(!open)}
          className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-slate-200 hover:bg-slate-800 xl:hidden"
        >
          Sites <ChevronDown aria-hidden size={16} className={open ? "rotate-180" : ""} />
        </button>
        <div id="site-links" onClick={() => setOpen(false)}
          className={`${open ? "flex" : "hidden"} absolute inset-x-2 top-full max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto rounded-b-xl border border-slate-700 bg-slate-950 p-2 text-sm font-medium text-[var(--va-muted)] shadow-xl sm:left-auto sm:min-w-72 xl:static xl:flex xl:max-h-none xl:flex-row xl:items-center xl:gap-1 xl:overflow-visible xl:border-0 xl:p-0 xl:shadow-none [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-2 [&_a]:rounded-lg [&_a]:px-3 [&_a:hover]:bg-[var(--va-surface)] [&_a:hover]:text-cyan-300 [&_a:focus-visible]:text-cyan-300`}
        >
          {sites.map(({ label, href, Icon, color }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">
              <Icon size={18} className={color} aria-hidden /> {label}
            </a>
          ))}
          <div className="mt-1 flex flex-wrap border-t border-slate-800 pt-1 xl:mt-0 xl:ml-2 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-2">
            {contacts.map(({ label, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" title={label} aria-label={label}>
                <Icon size={18} aria-hidden />
              </a>
            ))}
            <Link href="/terms" aria-label="Terms of Service" title="Terms of Service" aria-current={path === "/terms" ? "page" : undefined}>
              <Scale size={18} aria-hidden /> <span className="xl:hidden">Terms</span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
