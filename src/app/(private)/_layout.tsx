import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Redirect, Stack } from "expo-router";
import { useAuth } from "../../providers/AuthProvider";

export default function PrivateLayout() {
  const { session, carregando } = useAuth();
  if (carregando) return <View style={styles.carregando}><ActivityIndicator size="large" color="#063a70" /></View>;
  if (!session) return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  carregando: { flex: 1, backgroundColor: "#f7f8fa", alignItems: "center", justifyContent: "center" },
});
