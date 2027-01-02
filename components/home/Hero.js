import Image from "next/image";
import Link from "next/link";
import Reveal from "../Reveal";
import QuoteButton from "../quote/QuoteButton";
import { LOGO } from "@/lib/utils";

// image: the hero photo from Settings. part: used for the photo when no hero image is set.
export default function Hero({ image, location, logo, part }) {
  const photo = image || [...(part?.product_images || [])].sort((a, b) => a.position - b.position)[0]?.url;
  return (
    <section className="overflow-hidden bg-gradient-to-br from-ink via-charcoal to-oxblood/60 pb-10 pt-24">
      <div className="wrap grid items-center gap-8 lg:grid-cols-2">
        <Reveal>
          <Image src={logo || LOGO} alt="" width={112} height={112} priority className="mb-4 h-24 w-24 object-contain" />
          <p className="mb-3 border-l-4 border-racing pl-3 text-sm uppercase tracking-widest text-white/70">{location}</p>
          <h1 className="text-5xl font-extrabold leading-[0.95] sm:text-6xl">Premium Spare Parts. <span className="text-racing">Built for Performance.</span></h1>
          <p className="mt-4 max-w-xl text-lg text-white/70">Explore quality motorcycle and automotive parts and request a quote directly from our team.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/products" className="btn btn-red shadow-glow">Explore Parts</Link>
            <QuoteButton label="Get a Quote" className="btn glass" />
          </div>
        </Reveal>
        {photo && (
          <Link href={image || !part ? "/products" : `/products/${part.slug}`} className="relative block aspect-square w-full overflow-hidden rounded-lg shadow-glow sm:aspect-[4/3]">
            <Image src={photo} alt={part?.name || "Motorcycle parts"} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </Link>
        )}
      </div>
    </section>
  );
}
