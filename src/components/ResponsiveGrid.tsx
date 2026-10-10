import { Children, useState, type ReactNode } from "react";
import { View, useWindowDimensions } from "react-native";
import { responsiveColumns } from "../lib/dashboard";
export function ResponsiveGrid({
  children,
  minWidth = 260,
  max = 3,
}: {
  children: ReactNode;
  minWidth?: number;
  max?: number;
}) {
  const [width, setWidth] = useState(0),
    { fontScale } = useWindowDimensions();
  const columns = responsiveColumns(width, minWidth, max, fontScale);
  // Flatten conditional children without reserving phantom columns.
  const items = Children.toArray(children);
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, minWidth: 0 }}
    >
      {items.map((child, i) => (
        <View
          key={i}
          style={{
            width: width ? (width - (columns - 1) * 12) / columns : "100%",
            minWidth: 0,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
