import { SvgXml } from "react-native-svg";
import { cardBrandAsset } from "../lib/cardBrands";
/** Decorative: the adjacent label supplies the brand and last four digits. */
export function CardBrandIcon({ brand }: { brand?: string | null }) {
  return <SvgXml xml={cardBrandAsset(brand)} width={36} height={24} accessible={false} pointerEvents="none" style={{ flexShrink: 0, borderRadius: 4, overflow: "hidden" }} />;
}
