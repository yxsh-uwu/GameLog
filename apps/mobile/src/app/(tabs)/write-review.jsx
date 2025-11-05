import React, { useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
  Animated,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Star, Send, Clock, Monitor } from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function WriteReviewScreen() {
  const insets = useSafeAreaInsets();
  const { gameId } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [playtimeHours, setPlaytimeHours] = useState("");
  const [platform, setPlatform] = useState("");
  const [completed, setCompleted] = useState(false);
  const [spoilerWarning, setSpoilerWarning] = useState(false);

  const focusedPadding = 12;

  const paddingAnimation = useRef(
    new Animated.Value(insets.bottom + focusedPadding),
  ).current;

  const animateTo = (value) => {
    Animated.timing(paddingAnimation, {
      toValue: value,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleInputFocus = () => {
    if (Platform.OS === "web") {
      return;
    }
    animateTo(focusedPadding);
  };

  const handleInputBlur = () => {
    if (Platform.OS === "web") {
      return;
    }
    animateTo(insets.bottom + focusedPadding);
  };

  // Fetch game details
  const { data: gameData, isLoading: gameLoading } = useQuery({
    queryKey: ["game", gameId],
    queryFn: async () => {
      const response = await fetch(`/api/games/${gameId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch game");
      }
      return response.json();
    },
  });

  // Create review mutation
  const createReviewMutation = useMutation({
    mutationFn: async (reviewData) => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reviewData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create review");
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      queryClient.invalidateQueries({ queryKey: ["game", gameId] });

      Alert.alert("Success", "Your review has been published!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    },
    onError: (error) => {
      Alert.alert("Error", error.message);
    },
  });

  const game = gameData?.game;

  const platforms = [
    "PC",
    "PlayStation 5",
    "PlayStation 4",
    "Xbox Series X",
    "Xbox One",
    "Nintendo Switch",
    "Mobile",
    "Wii U",
  ];

  const renderStars = () => {
    return Array.from({ length: 5 }, (_, i) => (
      <TouchableOpacity
        key={i}
        style={{ marginRight: 8 }}
        onPress={() => setRating(i + 1)}
      >
        <Star
          size={32}
          color={i < rating ? "#F59E0B" : "#D1D5DB"}
          fill={i < rating ? "#F59E0B" : "transparent"}
        />
      </TouchableOpacity>
    ));
  };

  const handleSubmit = () => {
    if (!rating) {
      Alert.alert("Missing Rating", "Please select a rating for this game.");
      return;
    }

    const reviewData = {
      user_id: "guest", // TODO: Replace with actual user ID when auth is implemented
      game_id: parseInt(gameId),
      rating,
      title: title.trim() || null,
      content: content.trim() || null,
      playtime_hours: playtimeHours ? parseInt(playtimeHours) : null,
      platform: platform || null,
      completed,
      spoiler_warning: spoilerWarning,
    };

    createReviewMutation.mutate(reviewData);
  };

  if (gameLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 16, color: "#6B7280" }}>Loading game...</Text>
      </View>
    );
  }

  if (!game) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 16, color: "#6B7280" }}>Game not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingAnimatedView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior="padding"
    >
      <StatusBar style="dark" />

      <View style={{ flex: 1, paddingTop: insets.top + 20 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            marginBottom: 20,
          }}
        >
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#FFFFFF",
              justifyContent: "center",
              alignItems: "center",
              marginRight: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 4,
              }}
            >
              Write Review
            </Text>
            <Text style={{ fontSize: 14, color: "#6B7280" }}>{game.title}</Text>
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {/* Rating Section */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 20,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 16,
              }}
            >
              Rate this game
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                marginBottom: 8,
              }}
            >
              {renderStars()}
            </View>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                textAlign: "center",
              }}
            >
              {rating === 0
                ? "Tap a star to rate"
                : rating === 1
                  ? "Poor"
                  : rating === 2
                    ? "Fair"
                    : rating === 3
                      ? "Good"
                      : rating === 4
                        ? "Very Good"
                        : "Excellent"}
            </Text>
          </View>

          {/* Review Title */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 20,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 12,
              }}
            >
              Review Title (Optional)
            </Text>
            <TextInput
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 8,
                padding: 12,
                fontSize: 16,
                color: "#111827",
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
              placeholder="Summarize your review..."
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={setTitle}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              maxLength={100}
            />
          </View>

          {/* Review Content */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 20,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 12,
              }}
            >
              Your Review (Optional)
            </Text>
            <TextInput
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 8,
                padding: 12,
                fontSize: 16,
                color: "#111827",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                height: 120,
                textAlignVertical: "top",
              }}
              placeholder="Share your thoughts about this game..."
              placeholderTextColor="#9CA3AF"
              value={content}
              onChangeText={setContent}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              multiline
              maxLength={1000}
            />
          </View>

          {/* Game Details */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 20,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 16,
              }}
            >
              Game Details
            </Text>

            {/* Platform */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Platform Played On
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingRight: 20 }}
              >
                {platforms.map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      borderRadius: 20,
                      marginRight: 8,
                      backgroundColor: platform === p ? "#6366F1" : "#F3F4F6",
                      borderWidth: 1,
                      borderColor: platform === p ? "#6366F1" : "#E5E7EB",
                    }}
                    onPress={() => setPlatform(platform === p ? "" : p)}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "500",
                        color: platform === p ? "#FFFFFF" : "#6B7280",
                      }}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Playtime */}
            <View style={{ marginBottom: 16 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                Hours Played (Optional)
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#F9FAFB",
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                }}
              >
                <Clock size={20} color="#6B7280" />
                <TextInput
                  style={{
                    flex: 1,
                    marginLeft: 12,
                    paddingVertical: 12,
                    fontSize: 16,
                    color: "#111827",
                  }}
                  placeholder="0"
                  placeholderTextColor="#9CA3AF"
                  value={playtimeHours}
                  onChangeText={setPlaytimeHours}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  keyboardType="numeric"
                />
                <Text style={{ fontSize: 16, color: "#6B7280" }}>hours</Text>
              </View>
            </View>

            {/* Completion Status */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "#374151",
                }}
              >
                Did you complete this game?
              </Text>
              <Switch
                value={completed}
                onValueChange={setCompleted}
                trackColor={{ false: "#E5E7EB", true: "#6366F1" }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Spoiler Warning */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "#374151",
                }}
              >
                Contains spoilers?
              </Text>
              <Switch
                value={spoilerWarning}
                onValueChange={setSpoilerWarning}
                trackColor={{ false: "#E5E7EB", true: "#EF4444" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <Animated.View
          style={{
            paddingHorizontal: 20,
            paddingBottom: paddingAnimation,
          }}
        >
          <TouchableOpacity
            style={{
              backgroundColor: rating > 0 ? "#6366F1" : "#9CA3AF",
              borderRadius: 12,
              paddingVertical: 16,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
            onPress={handleSubmit}
            disabled={rating === 0 || createReviewMutation.isPending}
          >
            <Send size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#FFFFFF",
              }}
            >
              {createReviewMutation.isPending
                ? "Publishing..."
                : "Publish Review"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}
