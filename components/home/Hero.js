import Image from "next/image";
import Link from "next/link";
import Reveal from "../Reveal";
import QuoteButton from "../quote/QuoteButton";
import { LOGO } from "@/lib/utils";

export default function Hero({ image, location, logo }) {
  return (
    <section className="relative flex min-h-[92svh] items-center overflow-hidden bg-gradient-to-br from-ink via-charcoal to-oxblood/60">
      {image && <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-45" />}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
      <div className="wrap relative flex flex-col gap-4 py-24 lg:flex-row lg:items-center lg:justify-between">
        <Image src={logo || LOGO} alt="" width={520} height={520} priority sizes="(min-width:1024px) 480px, 224px"
          className="mx-auto h-56 w-56 object-contain drop-shadow-[0_0_45px_rgba(255,42,50,0.35)] lg:order-last lg:mx-0 lg:h-[30rem] lg:w-[30rem]" />
        <Reveal className="max-w-2xl">
          <p className="mb-3 border-l-4 border-racing pl-3 text-sm uppercase tracking-widest text-white/70">{location}</p>
          <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-7xl">Premium Spare Parts. <span className="text-racing">Built for Performance.</span></h1>
          <p className="mt-5 max-w-xl text-lg text-white/70">Explore quality motorcycle and automotive parts and request a quote directly from our team.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className="btn btn-red shadow-glow">Explore Parts</Link>
            <QuoteButton label="Get a Quote" className="btn glass" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
