import Breadcrumbs from "./Breadcrumbs";

export default function PageHero({ title, text, crumbs }) {
  return (
    <header className="border-b border-white/10 bg-[radial-gradient(ellipse_at_top_right,rgba(193,18,31,.25),transparent_60%)] pb-10 pt-28">
      <div className="wrap">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <h1 className="title mt-3">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-white/65">{text}</p>}
      </div>
    </header>
  );
}
