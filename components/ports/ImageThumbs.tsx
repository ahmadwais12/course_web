type ImageThumbsProps = {
  images: ReadonlyArray<string | null | undefined>;
  alt?: string;
  size?: number;
};

/** Small rounded thumbnails for table image columns. Dedupes repeated URLs. */
export default function ImageThumbs({ images, alt = '', size = 40 }: ImageThumbsProps) {
  const unique = [...new Set(images.filter((src): src is string => Boolean(src)))];

  if (!unique.length) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <div className="flex items-center gap-2">
      {unique.map((src) => (
        <a
          key={src}
          href={src}
          target="_blank"
          rel="noreferrer"
          className="shrink-0"
          title={alt ? `${alt} image` : 'Open image'}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            width={size}
            height={size}
            className="rounded-lg border border-border bg-muted object-cover"
            style={{ width: size, height: size }}
          />
        </a>
      ))}
    </div>
  );
}
