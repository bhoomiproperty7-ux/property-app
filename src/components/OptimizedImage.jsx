import Image from "next/image";
import { isNextImageSupported, optimizeImageUrl } from "@/lib/imageUrl";

export default function OptimizedImage({
  src,
  alt = "",
  width,
  height,
  fill = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  quality = 80,
  optimizeWidth = 900,
  priority = false,
  className = "",
  ...rest
}) {
  if (!src) return null;
  const resolvedSrc = optimizeImageUrl(src, { width: optimizeWidth, quality });
  const canOptimize = isNextImageSupported(resolvedSrc);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      {...(fill ? { fill: true } : { width: width || 800, height: height || 600 })}
      sizes={sizes}
      quality={quality}
      priority={priority}
      unoptimized={!canOptimize}
      className={className}
      {...rest}
    />
  );
}
