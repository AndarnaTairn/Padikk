interface JourneyHeaderProps {
  title: string;
  subtitle: string;
}

export default function JourneyHeader({
  title,
  subtitle,
}: JourneyHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-2 text-left">
      <div className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-primary">
        Adventure Map
      </div>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-text-primary">
          {title}
        </h1>
        <p className="max-w-[34ch] text-sm leading-relaxed text-text-secondary">
          {subtitle}
        </p>
      </div>
    </div>
  );
}
