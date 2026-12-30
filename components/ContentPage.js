import PageHero from "./PageHero";
import RichText from "./RichText";

export default function ContentPage({ title, path, source }) {
  return (
    <>
      <PageHero title={title} crumbs={[[title, path]]} />
      <div className="wrap py-10">
        <div className="max-w-3xl">
          <RichText source={source} />
        </div>
      </div>
    </>
  );
}
