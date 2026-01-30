import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/lib/firebase";

export function AuthDebug() {
  return null;
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 50,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.8)",
    padding: 10,
    borderRadius: 5,
    zIndex: 1000,
  },
  text: {
    color: "white",
    fontSize: 12,
  },
});
