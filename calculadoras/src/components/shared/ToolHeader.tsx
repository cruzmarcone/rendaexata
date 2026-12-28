import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export type ToolKey = "amortizacao" | "renda-fixa" | "preco-teto";

interface ToolHeaderProps {
  activeTool: ToolKey;
  title: string;
  subtitle: string;
}

const TOOL_LINKS: ReadonlyArray<{
  key: ToolKey;
  label: string;
  shortLabel: string;
  href: string;
}> = [
  {
    key: "amortizacao",
    label: "Amortizar vs. Investir",
    shortLabel: "Amortização",
    href: "/amortizar-ou-investir/",
  },
  {
    key: "renda-fixa",
    label: "Comparador Renda Fixa",
    shortLabel: "Renda Fixa",
    href: "/comparador-renda-fixa/",
  },
  {
    key: "preco-teto",
    label: "Preço Teto & Bola de Neve",
    shortLabel: "Preço Teto",
    href: "/preco-teto-acoes-fiis/",
  },
];

export function ToolHeader({ activeTool, title, subtitle }: ToolHeaderProps) {
  return (
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-emerald-600 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar ao RendaExata</span>
          </a>

          <nav
            aria-label="Calculadoras do Renda Exata"
            className="hidden items-center gap-1 md:flex"
          >
            {TOOL_LINKS.map((tool) => {
              const isActive = tool.key === activeTool;
              return (
                <Link
                  key={tool.key}
                  href={tool.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {tool.label}
                </Link>
              );
            })}
          </nav>

          <a href="/" className="inline-flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0F172A]"
              aria-hidden="true"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M5 8.2h11.2L19 11H5V8.2Z" fill="#10B981" />
                <rect
                  x="5"
                  y="13.2"
                  width="14"
                  height="2.8"
                  rx="1"
                  fill="#059669"
                />
              </svg>
            </span>
            <span className="font-display text-sm font-extrabold tracking-[-0.02em] text-[#0F172A] sm:text-base">
              Renda<span className="text-[#059669]">Exata</span>
            </span>
          </a>
        </div>

        {/* Navegação compacta mobile */}
        <nav
          aria-label="Trocar de calculadora"
          className="mb-4 flex gap-1.5 overflow-x-auto pb-1 md:hidden"
        >
          {TOOL_LINKS.map((tool) => {
            const isActive = tool.key === activeTool;
            return (
              <Link
                key={tool.key}
                href={tool.href}
                aria-current={isActive ? "page" : undefined}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tool.shortLabel}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 pb-1">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] shadow-sm"
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M5 8.2h11.2L19 11H5V8.2Z" fill="#10B981" />
              <rect
                x="5"
                y="13.2"
                width="14"
                height="2.8"
                rx="1"
                fill="#059669"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
