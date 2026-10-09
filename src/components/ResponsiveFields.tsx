import { Children, type ReactNode } from "react";
import { View, useWindowDimensions } from "react-native";
export function ResponsiveFields({
  children,
  columns = 2,
  phoneColumns = 1,
}: {
  children: ReactNode;
  columns?: number;
  phoneColumns?: number;
}) {
  const { width, fontScale } = useWindowDimensions();
  const count =
    width >= 1280
      ? columns
      : width >= 640
        ? Math.min(columns, 2)
        : fontScale > 1.2
          ? 1
          : phoneColumns;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
      {Children.toArray(children).map((child, i) => (
        <View
          key={i}
          style={{
            minWidth: 0,
            flexGrow: 1,
            flexBasis: count === 1 ? "100%" : `${Math.floor(100 / count) - 3}%`,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}
