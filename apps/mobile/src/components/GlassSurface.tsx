import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

const absoluteFillStyle: ViewStyle = {
  bottom: 0,
  left: 0,
  position: "absolute",
  right: 0,
  top: 0,
};

interface GlassSurfaceProps extends PropsWithChildren {
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export function GlassSurface({
  children,
  contentStyle,
  intensity = 62,
  radius = 24,
  style,
}: GlassSurfaceProps) {
  return (
    <View style={[styles.shell, { borderRadius: radius }, style]}>
      <BlurView
        blurMethod="dimezisBlurViewSdk31Plus"
        intensity={intensity}
        style={StyleSheet.absoluteFill}
        tint="systemUltraThinMaterialDark"
      />
      <LinearGradient
        colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.025)"]}
        end={{ x: 0.86, y: 1 }}
        start={{ x: 0.08, y: 0 }}
        style={absoluteFillStyle}
      />
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: "rgba(7, 18, 38, 0.48)",
    borderColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    overflow: "hidden",
  },
  content: {
    flex: 1,
  },
});
