import { useState, type ReactNode } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { Label } from "./ui";
import { fonts, useTheme } from "../design/theme";
export function Field({
  label,
  hideLabel = false,
  required = false,
  leading,
  helperText,
  ...props
}: TextInputProps & {
  label: string;
  hideLabel?: boolean;
  required?: boolean;
  leading?: ReactNode;
  helperText?: string;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel ? (
        <Label style={{ fontSize: 14, color: colors["text-muted"] }}>
          {label}
          {required ? <Label style={{ color: colors.danger }}> *</Label> : null}
        </Label>
      ) : null}
      <View>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors["text-muted"]}
        {...props}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[
          {
            minHeight: 44,
            borderWidth: 1,
            borderColor: focused ? colors.brand : colors.border,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 10,
            color: colors.text,
            backgroundColor: colors.surface,
            fontFamily: fonts.regular,
            fontSize: 14,
          },
          leading ? { paddingLeft: 36 } : null,
          props.style,
        ]}
      />
      {leading ? <View pointerEvents="none" accessible={false} style={{position:"absolute",left:12,top:0,bottom:0,justifyContent:"center"}}>{leading}</View> : null}
      </View>
      {helperText ? <Label style={{ fontSize: 12, lineHeight: 18, color: colors["text-muted"] }}>{helperText}</Label> : null}
    </View>
  );
}
