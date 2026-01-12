/**
 * 按鈕元件庫
 * 提供多種按鈕樣式與變體
 */

import { Pressable, Text, View, ViewStyle, TextStyle } from "react-native";
import { cn } from "@/lib/utils";
import { useColors } from "@/hooks/use-colors";
import { MaterialIcons } from "@expo/vector-icons";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "accent" | "add";
export type ButtonSize = "small" | "medium" | "large" | "xlarge";

interface ButtonProps {
  onPress: () => void;
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: keyof typeof MaterialIcons.glyphMap;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  style?: ViewStyle;
  textClassName?: string;
  isAccent?: boolean;
}

/**
 * 主要按鈕元件
 * 用於主要操作（新增、保存、匯出等）
 */
export function Button({
  onPress,
  label,
  variant = "primary",
  size = "medium",
  icon,
  disabled = false,
  fullWidth = false,
  className,
  style,
  textClassName,
  isAccent = false,
}: ButtonProps) {
  const colors = useColors();

  const variantStyles = {
    primary: "bg-primary",
    secondary: "bg-surface border-2 border-foreground",
    danger: "bg-error",
    ghost: "bg-transparent border-2 border-foreground",
    accent: "bg-primary shadow-lg",
    add: "bg-white border-2 border-error shadow-lg",
  };

  const sizeStyles = {
    small: "px-3 py-2",
    medium: "px-4 py-3",
    large: "px-6 py-4",
    xlarge: "px-8 py-5",
  };

  const textSizeStyles = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
    xlarge: "text-xl",
  };

  const textColorStyles = {
    primary: "text-white font-bold",
    secondary: "text-foreground font-bold",
    danger: "text-white font-bold",
    ghost: "text-foreground font-bold",
    accent: "text-white font-bold",
    add: "text-error font-bold",
  };

  const accentTextSizeStyles = {
    small: "text-base",
    medium: "text-lg",
    large: "text-xl",
    xlarge: "text-2xl",
  };

  const iconColorMap = {
    primary: colors.background,
    secondary: colors.foreground,
    danger: colors.background,
    ghost: colors.foreground,
    accent: colors.background,
    add: colors.error,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          transform: [{ scale: disabled || !pressed ? 1 : 0.97 }],
        },
        style,
      ]}
      className={cn(
        "rounded-lg items-center justify-center flex-row gap-2",
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && "w-full",
        disabled && "opacity-40",
        className
      )}
    >
      {icon && (
        <MaterialIcons
          name={icon as any}
          size={size === "small" ? 16 : size === "medium" ? 18 : size === "large" ? 22 : 26}
          color={iconColorMap[variant]}
        />
      )}
      <Text
        className={cn(
          "font-bold",
          isAccent ? accentTextSizeStyles[size] : textSizeStyles[size],
          textColorStyles[variant],
          textClassName
        )}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * 圖示按鈕元件
 * 用於簡潔的操作按鈕（編輯、刪除等）
 */
interface IconButtonProps {
  onPress: () => void;
  icon: keyof typeof MaterialIcons.glyphMap;
  variant?: "primary" | "danger" | "secondary";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  label?: string;
}

export function IconButton({
  onPress,
  icon,
  variant = "primary",
  size = "medium",
  disabled = false,
  label,
}: IconButtonProps) {
  const colors = useColors();

  const variantColorMap = {
    primary: colors.primary,
    danger: colors.error,
    secondary: colors.foreground,
  };

  const sizeMap = {
    small: 20,
    medium: 24,
    large: 28,
  };

  const paddingMap = {
    small: "p-2",
    medium: "p-3",
    large: "p-4",
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
      ]}
      className={cn("rounded-lg items-center justify-center", paddingMap[size])}
    >
      <MaterialIcons
        name={icon as any}
        size={sizeMap[size]}
        color={disabled ? colors.border : variantColorMap[variant]}
      />
      {label && (
        <Text className="text-xs text-foreground mt-1 text-center">{label}</Text>
      )}
    </Pressable>
  );
}

/**
 * 按鈕組合元件
 * 用於多個按鈕的佈局（如表單的確認/取消）
 */
interface ButtonGroupProps {
  buttons: Array<{
    label: string;
    onPress: () => void;
    variant?: ButtonVariant;
    icon?: keyof typeof MaterialIcons.glyphMap;
  }>;
  layout?: "horizontal" | "vertical";
  fullWidth?: boolean;
}

export function ButtonGroup({
  buttons,
  layout = "horizontal",
  fullWidth = false,
}: ButtonGroupProps) {
  return (
    <View
      className={cn(
        "gap-3",
        layout === "horizontal" ? "flex-row" : "flex-col"
      )}
    >
      {buttons.map((button, index) => (
        <Button
          key={index}
          label={button.label}
          onPress={button.onPress}
          variant={button.variant || "primary"}
          icon={button.icon}
          fullWidth={fullWidth || layout === "vertical"}
        />
      ))}
    </View>
  );
}

/**
 * 浮動操作按鈕 (FAB)
 * 用於主要操作的快速存取
 */
interface FABProps {
  onPress: () => void;
  icon: keyof typeof MaterialIcons.glyphMap;
  label?: string;
}

export function FloatingActionButton({ onPress, icon, label }: FABProps) {
  const colors = useColors();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
      className="absolute bottom-6 right-6 bg-primary rounded-full p-4 shadow-lg"
    >
      <MaterialIcons name={icon as any} size={28} color="#ffffff" />
      {label && (
        <Text className="text-white text-xs mt-1 text-center font-semibold">
          {label}
        </Text>
      )}
    </Pressable>
  );
}
