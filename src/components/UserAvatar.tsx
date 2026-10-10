import { useState } from "react";
import { Image, View } from "react-native";
import { fonts, useTheme } from "../design/theme";
import type { UserProfile } from "../types/auth.types";
import { Label } from "./ui";

export function UserAvatar({
  user,
  size,
  square = false,
}: {
  user: Pick<UserProfile, "first_name" | "last_name" | "avatar_url">;
  size: number;
  square?: boolean;
}) {
  const { colors } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const uri = user.avatar_url;
  const initials =
    `${user.first_name.trim()[0] ?? ""}${user.last_name.trim()[0] ?? ""}`.toUpperCase();
  return (
    <View
      style={{
        width: size + 4,
        height: size + 4,
        borderRadius: square ? 12 : (size + 4) / 2,
        borderWidth: square ? 0 : 2,
        borderColor: colors.border,
        backgroundColor: colors["brand-subtle"],
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {uri && uri !== failedUrl ? (
        <Image
          key={uri}
          accessible={false}
          source={{ uri }}
          onError={() => setFailedUrl(uri)}
          style={{
            width: size,
            height: size,
            borderRadius: square ? 12 : size / 2,
          }}
          resizeMode="cover"
        />
      ) : (
        <Label
          accessible={false}
          style={{
            fontFamily: fonts.bold,
            fontSize: 12,
            lineHeight: 18,
            color: colors.brand,
          }}
        >
          {initials}
        </Label>
      )}
    </View>
  );
}
