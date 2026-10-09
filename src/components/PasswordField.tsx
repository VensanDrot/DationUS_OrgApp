import { useState, type ComponentProps } from "react";
import { View, Pressable } from "react-native";
import { Eye, EyeOff, CheckCircle2 } from "lucide-react-native";
import { Field } from "./Field";
import { Muted } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
export function PasswordField({
  rules = false,
  ...props
}: ComponentProps<typeof Field> & { rules?: boolean }) {
  const [visible, setVisible] = useState(false),
    { colors } = useTheme(),
    t = useT();
  const Icon = visible ? EyeOff : Eye;
  return (
    <View style={{ gap: 8 }}>
      <View>
        <Field
          {...props}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          style={[{ paddingRight: 48 }, props.style]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(visible ? "Hide password" : "Show password")}
          onPress={() => setVisible(!visible)}
          style={{
            position: "absolute",
            right: 2,
            bottom: 0,
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon size={18} color={colors["text-muted"]} />
        </Pressable>
      </View>
      {rules && props.value
        ? [
            ["At least 8 characters", props.value.length >= 8],
            ["One uppercase letter", /[A-Z]/.test(props.value)],
            ["One number", /\d/.test(props.value)],
          ].map(([label, ok]) => (
            <View
              key={String(label)}
              style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
            >
              <CheckCircle2
                size={12}
                color={ok ? colors.success : colors["text-subtle"]}
              />
              <Muted
                style={{
                  fontSize: 12,
                  color: ok ? colors.success : colors["text-subtle"],
                }}
              >
                {t(String(label))}
              </Muted>
            </View>
          ))
        : null}
    </View>
  );
}
