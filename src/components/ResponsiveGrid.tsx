import { Children, useState, type ReactNode } from "react";
import { View, useWindowDimensions } from "react-native";
import { responsiveColumns } from "../lib/dashboard";
export function ResponsiveGrid({
  children,
  minWidth = 260,
  max = 3,
  dividers,
  fullWidthLast = false,
}: {
  children: ReactNode;
  minWidth?: number;
  max?: number;
  dividers?: string;
  fullWidthLast?: boolean;
}) {
  const [width, setWidth] = useState(0),
    { fontScale } = useWindowDimensions();
  const columns = responsiveColumns(width, minWidth, max, fontScale);
  // Flatten conditional children without reserving phantom columns.
  const items = Children.toArray(children);
  const gap = dividers ? 0 : 12;
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", flexWrap: "wrap", gap, minWidth: 0 }}
    >
      {items.map((child, i) => (
        <View
          key={i}
          style={{
            width: fullWidthLast && i === items.length - 1 ? "100%" : width ? (width - (columns - 1) * gap) / columns : "100%",
            ...(dividers ? {
              borderColor: dividers,
              borderTopWidth: i >= columns ? 1 : 0,
              borderLeftWidth: i % columns !== 0 && !(fullWidthLast && i === items.length - 1) ? 1 : 0,
            } : {}),
            minWidth: 0,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
