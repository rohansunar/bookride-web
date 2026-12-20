import Image from "next/image";

/**
 * Vehicle photo. The backend sends a complete image URL (with its default
 * image applied), so this component only renders it. The container must have
 * a size (fill layout).
 */
export default function VehicleImage({
  src,
  alt,
  sizes = "(min-width: 640px) 384px, 100vw",
  className = "",
}: {
  src?: string | null;
  alt: string;
  sizes?: string;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden bg-field ${className}`}>
      {src && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          className="object-cover"
        />
      )}
    </div>
  );
}
