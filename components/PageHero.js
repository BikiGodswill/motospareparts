import Breadcrumbs from "./Breadcrumbs";

export default function PageHero({ title, text, crumbs, image }) {
  return (
    <header className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,rgba(193,18,31,.25),transparent_60%)] pb-10 pt-28">
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" />
        </>
      )}
      <div className={image ? "wrap relative pt-32" : "wrap relative"}>
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="title mt-3">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-white/65">{text}</p>}
      </div>
    </header>
  );
}
