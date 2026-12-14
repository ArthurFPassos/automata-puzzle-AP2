interface Props {
  count: number;
  max?: number;
  size?: string;
}

export function Stars({ count, max = 3, size = 'text-xl' }: Props) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${count} de ${max} estrelas`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          aria-hidden
          className={`${size} transition-all duration-300 ${i < count ? 'opacity-100' : 'opacity-20'}`}
        >
          ⭐
        </span>
      ))}
    </div>
  );
}
