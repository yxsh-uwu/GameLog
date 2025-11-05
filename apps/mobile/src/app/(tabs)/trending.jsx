import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Star, TrendingUp, Calendar } from "lucide-react-native";
import { router } from "expo-router";

export default function TrendingScreen() {
  const insets = useSafeAreaInsets();

  // Fetch trending games (highest rated with most reviews)
  const { data: gamesData, isLoading } = useQuery({
    queryKey: ["games", "trending"],
    queryFn: async () => {
      const response = await fetch("/api/games?limit=30");
      if (!response.ok) {
        throw new Error("Failed to fetch trending games");
      }
      return response.json();
    },
  });

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={12}
        color={i < rating ? "#F59E0B" : "#D1D5DB"}
        fill={i < rating ? "#F59E0B" : "transparent"}
      />
    ));
  };

  const renderGameItem = ({ item: game, index }) => (
    <TouchableOpacity
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      }}
      onPress={() => router.push(`/(tabs)/game/${game.id}`)}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {/* Ranking */}
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: index < 3 ? "#6366F1" : "#F3F4F6",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 16,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: index < 3 ? "#FFFFFF" : "#6B7280",
            }}
          >
            {index + 1}
          </Text>
        </View>

        {/* Game Cover */}
        <Image
          source={{ uri: game.cover_image_url }}
          style={{ width: 60, height: 80, borderRadius: 8, marginRight: 16 }}
          resizeMode="cover"
        />

        {/* Game Info */}
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 4,
            }}
          >
            {game.title}
          </Text>
          <Text
            style={{ fontSize: 12, color: "#6B7280", marginBottom: 8 }}
            numberOfLines={2}
          >
            {game.description}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 4,
            }}
          >
            {renderStars(Math.round(Number(game.average_rating) || 0))}
            <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 6 }}>
              {Number(game.average_rating || 0).toFixed(1)}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 4,
            }}
          >
            <TrendingUp size={12} color="#10B981" />
            <Text
              style={{
                fontSize: 12,
                color: "#10B981",
                marginLeft: 4,
                fontWeight: "500",
              }}
            >
              {game.total_reviews} reviews
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Calendar size={12} color="#6B7280" />
            <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}>
              {new Date(game.release_date).getFullYear()}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      <View style={{ flex: 1, paddingTop: insets.top + 20 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            Trending Games
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280" }}>
            Most popular games right now
          </Text>
        </View>

        {/* Trending Stats */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <TrendingUp size={20} color="#6366F1" />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                  marginLeft: 8,
                }}
              >
                Trending Now
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: "#6B7280" }}>
              Games ranked by rating and review activity
            </Text>
          </View>
        </View>

        {/* Games List */}
        <FlatList
          data={gamesData?.games || []}
          renderItem={renderGameItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 20,
          }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <Text
                style={{ fontSize: 16, color: "#6B7280", textAlign: "center" }}
              >
                {isLoading
                  ? "Loading trending games..."
                  : "No trending games found"}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
