import React from "react";
import Link from "next/link";
import { CookiePrefsButton } from "./CookiePrefsButton";

interface ToolFooterProps {
  note: string;
}

export function ToolFooter({ note }: ToolFooterProps) {
  return (
    <footer className="mt-10 space-y-3 border-t border-slate-200/80 pt-6 text-center text-xs leading-relaxed text-slate-500">
      <p>
        {note}{" "}
        <a
          href="#como-calculamos"
          className="font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900"
        >
          Veja a metodologia completa
        </a>
        .
      </p>
      <p>
        <strong className="font-semibold text-slate-700">Aviso Legal:</strong>{" "}
        As ferramentas e simulações deste site têm caráter estritamente
        educativo e informativo, não constituindo recomendação de investimento
        ou consultoria financeira.
      </p>

      <nav aria-label="Outras calculadoras" className="pt-2">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-emerald-700">
          <li>
            <Link
              href="/amortizar-ou-investir/"
              className="transition-colors hover:text-emerald-800 hover:underline"
            >
              Amortizar vs. Investir
            </Link>
          </li>
          <li>
            <Link
              href="/comparador-renda-fixa/"
              className="transition-colors hover:text-emerald-800 hover:underline"
            >
              Comparador de Renda Fixa
            </Link>
          </li>
          <li>
            <Link
              href="/preco-teto-acoes-fiis/"
              className="transition-colors hover:text-emerald-800 hover:underline"
            >
              Preço Teto e Bola de Neve
            </Link>
          </li>
        </ul>
      </nav>

      <nav aria-label="Links institucionais" className="pt-1">
        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
          <li>
            <a href="/" className="transition-colors hover:text-slate-900">
              Início
            </a>
          </li>
          <li>
            <a
              href="/sobre/"
              className="transition-colors hover:text-slate-900"
            >
              Sobre
            </a>
          </li>
          <li>
            <a
              href="/privacidade/"
              className="transition-colors hover:text-slate-900"
            >
              Política de Privacidade
            </a>
          </li>
          <li>
            <a
              href="/termos/"
              className="transition-colors hover:text-slate-900"
            >
              Termos de Uso
            </a>
          </li>
          <li>
            <a
              href="/contato/"
              className="transition-colors hover:text-slate-900"
            >
              Contato
            </a>
          </li>
          <li>
            <CookiePrefsButton />
          </li>
        </ul>
      </nav>
    </footer>
  );
}
