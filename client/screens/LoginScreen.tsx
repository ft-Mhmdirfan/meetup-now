import React, { useState, useEffect } from "react";
import { StyleSheet, View, TextInput, Pressable, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/SupabaseAuthContext";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { login, register, resendVerification } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (!isLogin && !displayName.trim()) {
      Alert.alert("Error", "Please enter your name");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert("Error", "Please enter a valid email address");
      return;
    }

    // Password validation
    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long");
      return;
    }

    if (cooldown > 0) {
      Alert.alert("Please wait", `You can try again in ${cooldown}s.`);
      return;
    }

    setIsLoading(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        await register(email.trim(), password, displayName.trim());
      }
    } catch (error: any) {
      // Avoid red screen: only warn in dev
      if (__DEV__) {
        console.warn("Authentication error:", error);
      }

      let errorMessage = "Authentication failed";

      // Handle specific Supabase error messages
      const msg = error?.message || "";
      if (msg.includes("Invalid login credentials")) {
        errorMessage = "Invalid email or password";
      } else if (msg.includes("Email not confirmed")) {
        try {
          await resendVerification(email.trim());
          errorMessage =
            "Email not confirmed. We just sent a new verification link—check your inbox or spam.";
        } catch (resendError: any) {
          errorMessage =
            resendError?.message ||
            "Email not confirmed. Please check your inbox for the verification link.";
        }
      } else if (msg.includes("User already registered")) {
        errorMessage = "An account with this email already exists";
      } else if (
        msg.includes("email rate limit exceeded") ||
        msg.includes("For security purposes")
      ) {
        setCooldown(60);
        errorMessage =
          "Too many attempts. Please wait about a minute before trying again.";
      } else if (msg) {
        errorMessage = msg;
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.content,
          {
            paddingTop: insets.top + 60,
            paddingBottom: insets.bottom + 40,
          },
        ]}
      >
        <Animated.View
          entering={FadeInDown.duration(600).delay(100)}
          style={styles.heroSection}
        >
          <Image
            source={require("../../assets/images/welcome-hero.png")}
            style={styles.heroImage}
            contentFit="contain"
          />
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(600).delay(200)}
          style={styles.textSection}
        >
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.icon}
            contentFit="contain"
          />
          <ThemedText type="h1" style={styles.title}>
            MeetUp Now
          </ThemedText>
          <ThemedText type="body" style={styles.tagline}>
            Meet real people, right now
          </ThemedText>
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(600).delay(400)}
          style={styles.formSection}
        >
          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Email"
              placeholderTextColor={theme.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              testID="input-email"
            />
          </View>

          <View
            style={[
              styles.inputContainer,
              {
                backgroundColor: theme.backgroundDefault,
                borderColor: theme.border,
              },
            ]}
          >
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Password"
              placeholderTextColor={theme.textSecondary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              testID="input-password"
            />
          </View>

          {!isLogin && (
            <View
              style={[
                styles.inputContainer,
                {
                  backgroundColor: theme.backgroundDefault,
                  borderColor: theme.border,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="Your Name"
                placeholderTextColor={theme.textSecondary}
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
                autoCorrect={false}
                testID="input-display-name"
              />
            </View>
          )}

          <Button
            onPress={handleAuth}
            disabled={isLoading || cooldown > 0}
            style={[styles.loginButton, Shadows.floating]}
          >
            {isLoading
              ? "Please wait..."
              : cooldown > 0
              ? `Try again in ${cooldown}s`
              : isLogin
              ? "Sign In"
              : "Sign Up"}
          </Button>

          <Pressable
            onPress={() => setIsLogin(!isLogin)}
            style={styles.toggleButton}
          >
            <ThemedText type="body" style={styles.toggleText}>
              {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </ThemedText>
          </Pressable>

          {isLogin && (
            <Pressable
              onPress={async () => {
                if (!email.trim()) {
                  Alert.alert("Enter your email first", "We need your email to resend the link.");
                  return;
                }
                try {
                  await resendVerification(email.trim());
                  Alert.alert(
                    "Verification email sent",
                    "Check your inbox (and spam) for the confirmation link."
                  );
                } catch (err: any) {
                  const msg =
                    err?.message || "Failed to resend verification email. Try again later.";
                  Alert.alert("Error", msg);
                }
              }}
              style={({ pressed }) => [
                styles.resendButton,
                { opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <ThemedText type="small" style={styles.resendText}>
                Resend verification email
              </ThemedText>
            </Pressable>
          )}
        </Animated.View>

        <Animated.View
          entering={FadeInUp.duration(600).delay(600)}
          style={styles.footer}
        >
          <Pressable
            onPress={() => {}}
            style={({ pressed }) => [
              styles.footerLink,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <ThemedText type="small" style={styles.footerText}>
              Privacy Policy
            </ThemedText>
          </Pressable>
          <ThemedText type="small" style={styles.footerDivider}>
            |
          </ThemedText>
          <Pressable
            onPress={() => {}}
            style={({ pressed }) => [
              styles.footerLink,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <ThemedText type="small" style={styles.footerText}>
              Terms of Service
            </ThemedText>
          </Pressable>
        </Animated.View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing["2xl"],
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxHeight: 220,
  },
  heroImage: {
    width: "100%",
    height: 200,
  },
  textSection: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  icon: {
    width: 80,
    height: 80,
    marginBottom: Spacing.md,
  },
  title: {
    textAlign: "center",
  },
  tagline: {
    textAlign: "center",
    opacity: 0.7,
  },
  formSection: {
    width: "100%",
    gap: Spacing.lg,
    paddingTop: Spacing["3xl"],
  },
  inputContainer: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    height: Spacing.inputHeight,
    justifyContent: "center",
  },
  input: {
    fontSize: 16,
    height: "100%",
  },
  loginButton: {
    width: "100%",
  },
  toggleButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
  toggleText: {
    opacity: 0.7,
  },
  resendButton: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  resendText: {
    color: "#4A90E2",
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Spacing["2xl"],
    opacity: 0.5,
  },
  footerLink: {
    paddingHorizontal: Spacing.sm,
  },
  footerText: {
    fontSize: 12,
  },
  footerDivider: {
    fontSize: 12,
    opacity: 0.5,
  },
});
