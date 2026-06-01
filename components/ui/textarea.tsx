import { Text, TextInput, View, type TextInputProps } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Brand } from "@/constants/theme";
import { cn } from "@/lib/utils/cn";

type TextareaProps = TextInputProps & {
  error?: string;
  containerClassName?: string;
};

const TEXTAREA_ACCENT_CLASS = "accent-primary";

export function Textarea({
  error,
  className,
  containerClassName,
  editable,
  onFocus,
  onBlur,
  cursorColor: cursorColorProp,
  selectionColor: selectionColorProp,
  selectionHandleColor: selectionHandleColorProp,
  cursorColorClassName,
  selectionColorClassName,
  ...props
}: TextareaProps) {
  const isEditable = editable !== false;

  const borderProgress = useSharedValue(0);

  const animatedBorderStyle = useAnimatedStyle(() => ({
    borderColor:
      borderProgress.value > 0.5 ? "#0f766e" : error ? "#d9385e" : "#dbe5dc",
  }));

  return (
    <View className={containerClassName}>
      <Animated.View
        style={animatedBorderStyle}
        className="overflow-hidden rounded-xl border"
      >
        <TextInput
          {...props}
          multiline
          textAlignVertical="top"
          className={cn(
            "min-h-[100px] bg-surface px-4 py-3.5 font-sans text-base leading-6 text-foreground caret-primary",
            !isEditable && "bg-surface-muted text-muted",
            className,
          )}
          placeholderTextColor="#8b9894"
          cursorColorClassName={cursorColorClassName ?? TEXTAREA_ACCENT_CLASS}
          selectionColorClassName={
            selectionColorClassName ?? TEXTAREA_ACCENT_CLASS
          }
          cursorColor={cursorColorProp ?? Brand.primary}
          selectionColor={selectionColorProp ?? Brand.primary}
          selectionHandleColor={selectionHandleColorProp ?? Brand.primary}
          editable={editable}
          onFocus={(event) => {
            borderProgress.value = withTiming(1, { duration: 200 });
            onFocus?.(event);
          }}
          onBlur={(event) => {
            borderProgress.value = withTiming(0, { duration: 200 });
            onBlur?.(event);
          }}
        />
      </Animated.View>
      {error ? (
        <Text className="mt-1.5 font-sans text-sm text-danger">{error}</Text>
      ) : null}
    </View>
  );
}
