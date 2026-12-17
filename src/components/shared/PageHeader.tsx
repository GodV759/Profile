import Reveal from "./Reveal";

/** The title block every page opens with: its one <h1> and a subtitle. */
export default function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <Reveal as="header" className="flex flex-col gap-2">
      <h1 className="text-custom-40-bold text-t-primary">{title}</h1>
      <p className="text-custom-sm-regular text-t-secondary tracking-wide">
        {subtitle}
      </p>
    </Reveal>
  );
}
