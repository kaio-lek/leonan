import React from "react";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";

export default function PrivateTabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: "#063a70",
      tabBarInactiveTintColor: "#5d6470",
      tabBarStyle: { height: 64, paddingTop: 6, paddingBottom: 6 },
    }}>
      <Tabs.Screen name="inicio" options={{ title: "Início", tabBarIcon: ({ color, size }) => <Feather name="home" color={typeof color === "string" ? color : "#5d6470"} size={size} /> }} />
      <Tabs.Screen name="mapa" options={{ title: "Mapa", tabBarIcon: ({ color, size }) => <Feather name="map" color={typeof color === "string" ? color : "#5d6470"} size={size} /> }} />
      <Tabs.Screen name="eventos" options={{ title: "Meus eventos", tabBarIcon: ({ color, size }) => <Feather name="calendar" color={typeof color === "string" ? color : "#5d6470"} size={size} /> }} />
    </Tabs>
  );
}
