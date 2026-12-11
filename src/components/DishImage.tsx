import { steakImage } from "../assets/steakImage";

const localDishes = new Set([
  "/images/bruschetta.webp",
  "/images/ensalada-quinua.webp",
  "/images/pasta-pesto.webp",
  "/images/pina-coco.webp",
  "/images/tiramisu.webp",
]);

const cardSizes = "(max-width: 500px) calc(100vw - 34px), (max-width: 670px) calc(50vw - 28px), (max-width: 920px) calc(50vw - 44px), (max-width: 1264px) calc((100vw - 110px) / 3), 385px";

export default function DishImage({ src, alt, thumbnail = false }: { src: string; alt: string; thumbnail?: boolean }) {
  const steak = src === steakImage.src;
  const local = localDishes.has(src);
  const base = src.slice(0, src.lastIndexOf("."));

  if (thumbnail) {
    return <img src={steak || local ? `${base}-104.webp` : src} alt={alt} width="52" height="52" loading="lazy" decoding="async" />;
  }

  const srcSet = steak ? steakImage.srcSet : local
    ? `${base}-320.webp 320w, ${base}-480.webp 480w, ${base}-768.webp 768w, ${src} 1000w`
    : undefined;

  return (
    <img src={src} srcSet={srcSet} sizes={srcSet ? cardSizes : undefined} alt={alt} loading="lazy" decoding="async"
      width={steak ? steakImage.width : local ? 1000 : 600} height={steak ? steakImage.height : local ? 1000 : 420} />
  );
}
