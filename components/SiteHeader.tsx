import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

const links = [
  { title: "Docs", href: "https://docs.api.bible" },
  {
    title: "Source code",
    href: "https://github.com/americanbible/api-bible-demo",
  },
];

const apiBibleLink = { title: "Visit API.Bible", href: "https://api.bible" };

/**
 * Header shown on every page: the API.Bible logo and links to the docs, this app's
 * source and API.Bible itself. On small screens the links fold into a menu.
 */
export const SiteHeader = () => {
  return (
    <header className="relative border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-[1360px] items-center gap-3 px-4 py-2.5 sm:px-8">
        <Link href="/" prefetch={false} className="flex items-center gap-2.5">
          <Image
            src="/assets/api-logo.svg"
            alt="API.Bible"
            width={126}
            height={27}
            priority
          />
          <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
            Demo
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 text-sm md:flex">
          {links.map(({ title, href }) => (
            <a
              key={href}
              href={href}
              className="rounded-lg px-3 py-2.5 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            >
              {title}
            </a>
          ))}
          <a
            href={apiBibleLink.href}
            className="ml-2 rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white hover:bg-blue-800"
          >
            {apiBibleLink.title}
          </a>
        </nav>

        {/* A native disclosure keeps the small-screen menu working without client JavaScript */}
        <details className="ml-auto md:hidden">
          <summary
            aria-label="Menu"
            className="flex size-11 cursor-pointer list-none items-center justify-center rounded-lg text-slate-900 hover:bg-slate-100 [&::-webkit-details-marker]:hidden"
          >
            <Menu size={22} aria-hidden />
          </summary>
          <nav className="absolute inset-x-0 top-full z-20 flex flex-col gap-1 border-b border-slate-200 bg-white p-4 text-sm shadow-sm">
            {[...links, apiBibleLink].map(({ title, href }) => (
              <a
                key={href}
                href={href}
                className="rounded-lg px-3 py-3 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                {title}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
};
