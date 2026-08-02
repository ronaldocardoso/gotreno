import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState, type ComponentProps } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { HealthCheckState } from "../src/api/health";
import { getHealthStatus } from "../src/api/health";
import { GlassSurface } from "../src/components/GlassSurface";
import { colors } from "../src/theme/colors";
import homeHero from "../assets/images/home-hero-milan.png";

const initialState: HealthCheckState = { kind: "loading" };
type IconName = ComponentProps<typeof Ionicons>["name"];
const gradientOverlayStyle: ViewStyle = {
  bottom: 0,
  left: 0,
  position: "absolute",
  right: 0,
  top: 0,
};

const quickRoutes = [
  { station: "Milano Centrale", detail: "Dalla posizione", icon: "navigate" },
  { station: "Roma Termini", detail: "Preferita", icon: "heart" },
  { station: "Firenze SMN", detail: "Preferita", icon: "heart" },
  { station: "Napoli Centrale", detail: "Preferita", icon: "heart" },
] as const satisfies readonly {
  station: string;
  detail: string;
  icon: IconName;
}[];

const bottomItems = [
  { label: "Home", icon: "home" },
  { label: "Viaggi", icon: "train-outline" },
  { label: "Stazioni", icon: "location-outline" },
  { label: "Preferiti", icon: "heart-outline" },
  { label: "Profilo", icon: "person-outline" },
] as const satisfies readonly { label: string; icon: IconName }[];

export default function HomeScreen() {
  const [health, setHealth] = useState<HealthCheckState>(initialState);
  const [origin, setOrigin] = useState("Milano Centrale");
  const [destination, setDestination] = useState("Roma Termini");

  useEffect(() => {
    let active = true;

    void getHealthStatus().then((nextState) => {
      if (active) setHealth(nextState);
    });

    return () => {
      active = false;
    };
  }, []);

  function swapStations() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOrigin(destination);
    setDestination(origin);
  }

  function showUpcomingFlow(message: string) {
    void Haptics.selectionAsync();
    Alert.alert("Prossimamente", message);
  }

  function selectQuickRoute(station: string) {
    void Haptics.selectionAsync();
    setDestination(station);
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <Image
            resizeMode="cover"
            source={homeHero}
            style={styles.heroImage}
          />
          <LinearGradient
            colors={[
              "rgba(5,13,26,0.00)",
              "rgba(5,13,26,0.04)",
              colors.background,
            ]}
            locations={[0, 0.78, 1]}
            style={gradientOverlayStyle}
          />
          <LinearGradient
            colors={["rgba(5,13,26,0.20)", "rgba(5,13,26,0.00)"]}
            end={{ x: 0.86, y: 0.5 }}
            start={{ x: 0, y: 0.5 }}
            style={gradientOverlayStyle}
          />

          <SafeAreaView edges={["top"]} style={styles.heroSafeArea}>
            <View style={styles.header}>
              <View style={styles.brand}>
                <LinearGradient
                  colors={[colors.accent, colors.accentEnd]}
                  end={{ x: 1, y: 1 }}
                  start={{ x: 0, y: 0 }}
                  style={styles.brandMark}
                >
                  <Ionicons color={colors.textPrimary} name="train" size={21} />
                </LinearGradient>
                <Text style={styles.brandName}>GoTreno</Text>
              </View>

              <Pressable
                accessibilityLabel="Apri notifiche"
                onPress={() =>
                  showUpcomingFlow(
                    "Le notifiche arriveranno nella prossima fase del beta.",
                  )
                }
                style={styles.notificationButton}
              >
                <Ionicons
                  color={colors.textPrimary}
                  name="notifications-outline"
                  size={22}
                />
                <View
                  style={[
                    styles.onlineDot,
                    health.kind !== "online" && styles.pendingDot,
                  ]}
                />
              </Pressable>
            </View>

            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>VIAGGIA SEMPLICE</Text>
              <Text style={styles.greeting}>Ciao, Ronaldo! 👋</Text>
              <Text style={styles.subtitle}>Dove vuoi andare oggi?</Text>
            </View>

            <GlassSurface
              contentStyle={styles.searchPanelContent}
              intensity={76}
              radius={27}
              style={styles.searchPanel}
            >
              <LinearGradient
                colors={[colors.accent, colors.accentEnd]}
                end={{ x: 1, y: 0 }}
                start={{ x: 0, y: 0 }}
                style={styles.panelAccent}
              />
              <View style={styles.stationGroup}>
                <StationField
                  icon="radio-button-on"
                  label="Da"
                  onPress={() =>
                    showUpcomingFlow(
                      "La ricerca delle stazioni sarà il prossimo flusso.",
                    )
                  }
                  value={origin}
                />
                <View style={styles.stationDivider} />
                <StationField
                  icon="location"
                  label="A"
                  onPress={() =>
                    showUpcomingFlow(
                      "La ricerca delle stazioni sarà il prossimo flusso.",
                    )
                  }
                  value={destination}
                />

                <Pressable
                  accessibilityLabel="Inverti origine e destinazione"
                  onPress={swapStations}
                  style={({ pressed }) => [
                    styles.swapButton,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Ionicons
                    color={colors.accent}
                    name="swap-vertical"
                    size={25}
                  />
                </Pressable>
              </View>

              <View style={styles.tripOptions}>
                <Pressable
                  onPress={() =>
                    showUpcomingFlow(
                      "Il selettore di data e ora sarà collegato qui.",
                    )
                  }
                  style={({ pressed }) => [
                    styles.optionCard,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Ionicons
                    color={colors.coral}
                    name="calendar-outline"
                    size={22}
                  />
                  <View style={styles.optionCopy}>
                    <Text style={styles.optionValue}>28 Lug · 15:00</Text>
                    <Text style={styles.optionLabel}>Andata</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() =>
                    showUpcomingFlow(
                      "Il selettore passeggeri sarà collegato qui.",
                    )
                  }
                  style={({ pressed }) => [
                    styles.optionCard,
                    pressed && styles.buttonPressed,
                  ]}
                >
                  <Ionicons
                    color={colors.textPrimary}
                    name="people-outline"
                    size={23}
                  />
                  <View style={styles.optionCopy}>
                    <Text style={styles.optionValue}>1 Passeggero</Text>
                    <Text style={styles.optionLabel}>Nessuna carta</Text>
                  </View>
                  <Ionicons
                    color={colors.textSecondary}
                    name="chevron-down"
                    size={17}
                  />
                </Pressable>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  showUpcomingFlow(
                    "Collegheremo questa azione alla ricerca di itinerari.",
                  )
                }
                style={({ pressed }) => [
                  styles.searchButton,
                  pressed && styles.buttonPressed,
                ]}
              >
                <LinearGradient
                  colors={[colors.accent, colors.accentEnd]}
                  end={{ x: 1, y: 0 }}
                  start={{ x: 0, y: 0 }}
                  style={styles.searchButtonGradient}
                >
                  <Ionicons
                    color={colors.textPrimary}
                    name="search"
                    size={22}
                  />
                  <Text style={styles.searchButtonText}>Cerca treni</Text>
                </LinearGradient>
              </Pressable>
            </GlassSurface>
          </SafeAreaView>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Viaggi veloci</Text>
            <Pressable
              onPress={() =>
                showUpcomingFlow("Qui troverai tutte le stazioni preferite.")
              }
            >
              <Text style={styles.sectionLink}>Vedi tutti</Text>
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.quickRoutes}
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {quickRoutes.map((route) => (
              <Pressable
                key={route.station}
                onPress={() => selectQuickRoute(route.station)}
                style={({ pressed }) => [
                  styles.quickCardPressable,
                  pressed && styles.buttonPressed,
                ]}
              >
                <GlassSurface
                  contentStyle={styles.quickCardContent}
                  intensity={42}
                  radius={19}
                  style={styles.quickCard}
                >
                  <View style={styles.quickArrow}>
                    <Ionicons
                      color={colors.textPrimary}
                      name="arrow-forward"
                      size={13}
                    />
                  </View>
                  <Text numberOfLines={2} style={styles.quickStation}>
                    {route.station}
                  </Text>
                  <View style={styles.quickDetailRow}>
                    <Ionicons
                      color={
                        route.icon === "heart"
                          ? colors.coral
                          : colors.textSecondary
                      }
                      name={route.icon}
                      size={14}
                    />
                    <Text style={styles.quickDetail}>{route.detail}</Text>
                  </View>
                </GlassSurface>
              </Pressable>
            ))}
          </ScrollView>

          <GlassSurface
            contentStyle={styles.alertCardContent}
            intensity={48}
            radius={21}
            style={styles.alertCard}
          >
            <View style={styles.alertIcon}>
              <Ionicons
                color={colors.textPrimary}
                name="notifications"
                size={21}
              />
            </View>
            <View style={styles.alertCopy}>
              <Text style={styles.alertTitle}>Non perderti nulla!</Text>
              <Text style={styles.alertText}>
                Ricevi avvisi in tempo reale su ritardi, cancellazioni e cambi
                binario.
              </Text>
            </View>
            <Pressable
              onPress={() =>
                showUpcomingFlow(
                  "Le notifiche saranno abilitate nella seconda fase del beta.",
                )
              }
              style={styles.outlineButton}
            >
              <Text style={styles.outlineButtonText}>Attiva</Text>
            </Pressable>
          </GlassSurface>

          <View style={styles.serviceCard}>
            <View
              style={[
                styles.serviceDot,
                health.kind === "online" && styles.serviceDotOnline,
              ]}
            />
            <Text style={styles.serviceText}>{statusDetail(health)}</Text>
          </View>
        </View>
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

interface StationFieldProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  value: string;
}

function StationField({ icon, label, onPress, value }: StationFieldProps) {
  return (
    <Pressable onPress={onPress} style={styles.stationField}>
      <View style={styles.stationIcon}>
        <Ionicons color={colors.accent} name={icon} size={18} />
      </View>
      <View style={styles.stationCopy}>
        <Text style={styles.stationLabel}>{label}</Text>
        <Text numberOfLines={1} style={styles.stationValue}>
          {value}
        </Text>
      </View>
    </Pressable>
  );
}

function BottomNavigation() {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.bottomSafeArea}>
      <GlassSurface
        contentStyle={styles.bottomNavigationContent}
        intensity={82}
        radius={27}
        style={styles.bottomNavigation}
      >
        {bottomItems.map((item, index) => {
          const active = index === 0;

          return (
            <Pressable
              key={item.label}
              onPress={() => void Haptics.selectionAsync()}
              style={styles.bottomItem}
            >
              {active ? (
                <LinearGradient
                  colors={[colors.accent, colors.accentEnd]}
                  end={{ x: 1, y: 1 }}
                  start={{ x: 0, y: 0 }}
                  style={styles.bottomIconActive}
                >
                  <Ionicons
                    color={colors.textPrimary}
                    name={item.icon}
                    size={20}
                  />
                </LinearGradient>
              ) : (
                <View style={styles.bottomIcon}>
                  <Ionicons
                    color={colors.textSecondary}
                    name={item.icon}
                    size={20}
                  />
                </View>
              )}
              <Text
                style={[styles.bottomLabel, active && styles.bottomLabelActive]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </GlassSurface>
    </SafeAreaView>
  );
}

function statusDetail(state: HealthCheckState): string {
  switch (state.kind) {
    case "loading":
      return "Verifica del servizio in corso…";
    case "online":
      return `Servizio online · API v${state.data.version}`;
    case "not-configured":
      return "Modalità locale · configura EXPO_PUBLIC_API_URL";
    case "offline":
      return "Servizio non raggiungibile · riprova più tardi";
  }
}

const searchPanelShadow: ViewStyle =
  Platform.select<ViewStyle>({
    android: { elevation: 14 },
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 0.36,
      shadowRadius: 30,
    },
    web: { boxShadow: "0 18px 30px rgba(0, 0, 0, 0.36)" },
  }) ?? {};

const bottomNavigationShadow: ViewStyle =
  Platform.select<ViewStyle>({
    android: { elevation: 18 },
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.4,
      shadowRadius: 24,
    },
    web: { boxShadow: "0 10px 24px rgba(0, 0, 0, 0.4)" },
  }) ?? {};

const searchButtonShadow: ViewStyle =
  Platform.select<ViewStyle>({
    android: { elevation: 9 },
    ios: {
      shadowColor: colors.accent,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
    },
    web: { boxShadow: "0 10px 28px rgba(255, 61, 103, 0.28)" },
  }) ?? {};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 126,
  },
  hero: {
    minHeight: 860,
    overflow: "hidden",
    width: "100%",
  },
  heroImage: {
    height: 860,
    left: 0,
    position: "absolute",
    right: 0,
    top: -245,
    width: "100%",
  },
  heroSafeArea: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
  },
  brand: {
    alignItems: "center",
    flexDirection: "row",
  },
  brandMark: {
    alignItems: "center",
    borderColor: "rgba(255, 255, 255, 0.28)",
    borderRadius: 13,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  brandName: {
    color: colors.textPrimary,
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginLeft: 10,
  },
  notificationButton: {
    alignItems: "center",
    backgroundColor: "rgba(7, 17, 34, 0.38)",
    borderColor: "rgba(255, 255, 255, 0.20)",
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  onlineDot: {
    backgroundColor: colors.success,
    borderColor: colors.background,
    borderRadius: 5,
    borderWidth: 2,
    height: 10,
    position: "absolute",
    right: 7,
    top: 6,
    width: 10,
  },
  pendingDot: {
    backgroundColor: colors.warning,
  },
  heroCopy: {
    marginTop: 36,
  },
  eyebrow: {
    color: "#FF9270",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.8,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginTop: 9,
  },
  subtitle: {
    color: colors.textPrimary,
    fontSize: 16,
    marginTop: 4,
    opacity: 0.9,
  },
  searchPanel: {
    borderColor: colors.accentBorder,
    marginTop: 284,
    ...searchPanelShadow,
  },
  searchPanelContent: {
    padding: 16,
  },
  panelAccent: {
    height: 2,
    left: 22,
    opacity: 0.95,
    position: "absolute",
    right: 22,
    top: 0,
  },
  stationGroup: {
    position: "relative",
  },
  stationField: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 64,
    paddingRight: 56,
  },
  stationIcon: {
    alignItems: "center",
    backgroundColor: colors.accentSoft,
    borderColor: "rgba(255, 102, 82, 0.38)",
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  stationCopy: {
    flex: 1,
    marginLeft: 13,
  },
  stationLabel: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  stationValue: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginTop: 3,
  },
  stationDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginLeft: 53,
    marginRight: 62,
  },
  swapButton: {
    alignItems: "center",
    backgroundColor: "rgba(255, 66, 94, 0.12)",
    borderColor: colors.accentBorder,
    borderRadius: 23,
    borderWidth: 1,
    height: 46,
    justifyContent: "center",
    position: "absolute",
    right: 0,
    top: 42,
    width: 46,
  },
  tripOptions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 14,
  },
  optionCard: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.065)",
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    flexDirection: "row",
    minHeight: 66,
    paddingHorizontal: 12,
  },
  optionCopy: {
    flex: 1,
    marginLeft: 9,
  },
  optionValue: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: "700",
  },
  optionLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  searchButton: {
    borderRadius: 17,
    marginTop: 12,
    overflow: "hidden",
    ...searchButtonShadow,
  },
  searchButtonGradient: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    minHeight: 56,
  },
  searchButtonText: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: "800",
  },
  buttonPressed: {
    opacity: 0.72,
  },
  content: {
    marginTop: -4,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "800",
  },
  sectionLink: {
    color: "#FF8B6B",
    fontSize: 13,
  },
  quickRoutes: {
    gap: 10,
    paddingVertical: 14,
  },
  quickCardPressable: {
    height: 108,
    width: 132,
  },
  quickCard: {
    flex: 1,
  },
  quickCardContent: {
    justifyContent: "space-between",
    padding: 14,
  },
  quickArrow: {
    alignItems: "center",
    alignSelf: "flex-end",
    backgroundColor: colors.accentSoft,
    borderRadius: 11,
    height: 22,
    justifyContent: "center",
    marginBottom: -11,
    width: 22,
  },
  quickStation: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 19,
  },
  quickDetailRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
  },
  quickDetail: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  alertCard: {
    marginTop: 2,
  },
  alertCardContent: {
    alignItems: "center",
    flexDirection: "row",
    padding: 14,
  },
  alertIcon: {
    alignItems: "center",
    backgroundColor: "rgba(255, 107, 87, 0.18)",
    borderColor: "rgba(255, 107, 87, 0.40)",
    borderRadius: 20,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  alertCopy: {
    flex: 1,
    marginHorizontal: 11,
  },
  alertTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: "800",
  },
  alertText: {
    color: colors.textSecondary,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
  },
  outlineButton: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentBorder,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  outlineButtonText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: "700",
  },
  serviceCard: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 17,
  },
  serviceDot: {
    backgroundColor: colors.warning,
    borderRadius: 4,
    height: 7,
    marginRight: 7,
    width: 7,
  },
  serviceDotOnline: {
    backgroundColor: colors.success,
  },
  serviceText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  bottomSafeArea: {
    bottom: 0,
    left: 0,
    paddingHorizontal: 12,
    paddingBottom: 7,
    position: "absolute",
    right: 0,
  },
  bottomNavigation: {
    minHeight: 76,
    ...bottomNavigationShadow,
  },
  bottomNavigationContent: {
    flexDirection: "row",
    paddingHorizontal: 6,
  },
  bottomItem: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    minHeight: 64,
  },
  bottomIcon: {
    alignItems: "center",
    height: 31,
    justifyContent: "center",
    width: 38,
  },
  bottomIconActive: {
    alignItems: "center",
    borderRadius: 14,
    height: 31,
    justifyContent: "center",
    width: 38,
  },
  bottomLabel: {
    color: colors.textSecondary,
    fontSize: 9,
    marginTop: 2,
  },
  bottomLabelActive: {
    color: "#FF8667",
    fontWeight: "800",
  },
});
