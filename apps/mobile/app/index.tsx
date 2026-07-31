import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { HealthCheckState } from "../src/api/health";
import { getHealthStatus } from "../src/api/health";
import { colors } from "../src/theme/colors";

const initialState: HealthCheckState = { kind: "loading" };

export default function HomeScreen() {
  const [health, setHealth] = useState<HealthCheckState>(initialState);

  useEffect(() => {
    let active = true;

    void getHealthStatus().then((nextState) => {
      if (active) setHealth(nextState);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.brandMark}>
          <Text style={styles.brandLetter}>G</Text>
        </View>
        <Text style={styles.eyebrow}>VIAGGIA SEMPLICE</Text>
        <Text style={styles.title}>GoTreno</Text>
        <Text style={styles.subtitle}>
          Il tuo viaggio in treno, chiaro dall&apos;inizio alla destinazione.
        </Text>

        <View style={styles.statusCard}>
          <View style={[styles.statusDot, statusDotStyle(health)]} />
          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>{statusTitle(health)}</Text>
            <Text style={styles.statusDetail}>{statusDetail(health)}</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function statusTitle(state: HealthCheckState): string {
  switch (state.kind) {
    case "loading":
      return "Connessione in corso";
    case "online":
      return "Servizio disponibile";
    case "not-configured":
      return "Ambiente locale";
    case "offline":
      return "Servizio non raggiungibile";
  }
}

function statusDetail(state: HealthCheckState): string {
  switch (state.kind) {
    case "loading":
      return "Stiamo verificando l'API GoTreno.";
    case "online":
      return `API v${state.data.version} · aggiornata ora`;
    case "not-configured":
      return "Configura EXPO_PUBLIC_API_URL per collegare l'API.";
    case "offline":
      return "Avvia l'API e riprova ricaricando l'app.";
  }
}

function statusDotStyle(state: HealthCheckState) {
  if (state.kind === "online") return styles.statusDotOnline;
  if (state.kind === "offline") return styles.statusDotOffline;
  return styles.statusDotPending;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  brandMark: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
    marginBottom: 28,
  },
  brandLetter: {
    color: colors.background,
    fontSize: 30,
    fontWeight: "900",
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 2.2,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: -1.5,
    marginTop: 8,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 18,
    lineHeight: 27,
    marginTop: 12,
    maxWidth: 340,
  },
  statusCard: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    marginTop: 48,
    padding: 18,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusDotOnline: {
    backgroundColor: colors.success,
  },
  statusDotOffline: {
    backgroundColor: colors.danger,
  },
  statusDotPending: {
    backgroundColor: colors.warning,
  },
  statusCopy: {
    flex: 1,
    marginLeft: 14,
  },
  statusTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: "700",
  },
  statusDetail: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
});
