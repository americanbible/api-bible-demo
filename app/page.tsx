import { LinkButton } from "@/components/LinkButton";
import { BookOpenText } from "lucide-react";

/**
 * Home page of the application.
 */
export default async function HomePage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 py-6 sm:py-12">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        API.Bible NextJS Demo
      </h1>
      <p className="text-lg leading-relaxed text-slate-700">
        Welcome to the API.Bible NextJS Demo application! This app was built to
        be a tool you can use to see in real-time how our API functions. The URL
        structure is intended to match that of our API to help you get familiar
        with how Bible data is queried. Along with the accompanying API results,
        each page will include a quick guide to querying the data that is being
        shown. If you want more details about our platform, be sure to check out
        our{" "}
        <a href="https://docs.api.bible" className="text-blue-700 underline">
          documentation
        </a>
        .
      </p>
      <div className="flex flex-wrap gap-3">
        <LinkButton title="Explore the Demo" href="/bibles" variant="primary">
          <BookOpenText size={16} aria-hidden />
        </LinkButton>
      </div>

      <section className="mt-6 flex flex-col gap-3 rounded-2xl bg-slate-900 p-6 leading-relaxed text-slate-300 sm:p-8 [&_b]:text-white">
        <h2 className="text-lg font-semibold text-white">What is API.Bible?</h2>
        <p>
          API.Bible is a tool for developers that{" "}
          <b>provides access to a massive catalog of Bibles</b>, including
          popular translations like NIV, NKJV, NASB, The Message, CST, NLT, The
          Amplified Bible, GNT, and more, <b>through a fully-fledged API.</b>
        </p>
        <p>
          Historically, licensing Bibles has been a difficult and time-consuming
          process that had to be repeated for every translation required.
          API.Bible solves this hurdle for digital Bible use. We have
          collaborated with dozens of IP holders and gathered a massive
          catalogue of open access Bibles to provide you with{" "}
          <b>
            everything you need to get the Bible into your app, all under a
            single license.
          </b>
        </p>
        <p className="text-sm">
          If you are interested in seeing how this application is built, check
          out our public{" "}
          <a
            href="https://github.com/americanbible/api-bible-demo"
            className="text-blue-300 underline hover:text-blue-200"
          >
            GitHub repository
          </a>
          .
        </p>
      </section>
    </div>
  );
}
