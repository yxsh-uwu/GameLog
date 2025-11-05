import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Star, Clock, Users } from "lucide-react-native";
import { router } from "expo-router";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  // Fetch recent reviews
  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ["reviews", "recent"],
    queryFn: async () => {
      const response = await fetch("/api/reviews?limit=10");
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json();
    },
  });

  // Fetch trending games
  const {
    data: gamesData,
    isLoading: gamesLoading,
    refetch: refetchGames,
  } = useQuery({
    queryKey: ["games", "trending"],
    queryFn: async () => {
      const response = await fetch("/api/games?limit=10");
      if (!response.ok) {
        throw new Error("Failed to fetch games");
      }
      return response.json();
    },
  });

  const isRefreshing = reviewsLoading || gamesLoading;

  const onRefresh = () => {
    refetchReviews();
    refetchGames();
  };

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="dark" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: insets.top + 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, marginBottom: 30 }}>
          <Text
            style={{
              fontSize: 32,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            GameLog
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280" }}>
            Discover and review your favorite games
          </Text>
        </View>

        {/* Trending Games Section */}
        <View style={{ marginBottom: 30 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 20,
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "600", color: "#111827" }}>
              Trending Games
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/discover")}>
              <Text
                style={{ fontSize: 14, color: "#6366F1", fontWeight: "500" }}
              >
                See All
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 20 }}
          >
            {gamesData?.games?.map((game) => (
              <TouchableOpacity
                key={game.id}
                style={{
                  width: 140,
                  marginRight: 16,
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
                onPress={() => router.push(`/(tabs)/game/${game.id}`)}
              >
                <Image
                  source={{ uri: game.cover_image_url }}
                  style={{
                    width: "100%",
                    height: 180,
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                  }}
                  resizeMode="cover"
                />
                <View style={{ padding: 12 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 4,
                    }}
                    numberOfLines={2}
                  >
                    {game.title}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    {renderStars(Math.round(Number(game.average_rating) || 0))}
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", marginLeft: 6 }}
                    >
                      {Number(game.average_rating || 0).toFixed(1)}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {game.total_reviews} reviews
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recent Reviews Section */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "600", color: "#111827" }}>
              Recent Reviews
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/reviews")}>
              <Text
                style={{ fontSize: 14, color: "#6366F1", fontWeight: "500" }}
              >
                See All
              </Text>
            </TouchableOpacity>
          </View>

          {reviewsData?.reviews?.map((review) => (
            <TouchableOpacity
              key={review.id}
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
              onPress={() => router.push(`/(tabs)/review/${review.id}`)}
            >
              <View style={{ flexDirection: "row", marginBottom: 12 }}>
                <Image
                  source={{ uri: review.game_cover }}
                  style={{
                    width: 60,
                    height: 80,
                    borderRadius: 8,
                    marginRight: 12,
                  }}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 4,
                    }}
                  >
                    {review.game_title}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 4,
                    }}
                  >
                    {renderStars(review.rating)}
                    <Text
                      style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}
                    >
                      by {review.display_name || review.username}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {formatDate(review.created_at)}
                  </Text>
                </View>
              </View>

              {review.title && (
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "500",
                    color: "#111827",
                    marginBottom: 8,
                  }}
                >
                  {review.title}
                </Text>
              )}

              {review.content && (
                <Text
                  style={{ fontSize: 14, color: "#374151", lineHeight: 20 }}
                  numberOfLines={3}
                >
                  {review.content}
                </Text>
              )}

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: 12,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: "#F3F4F6",
                }}
              >
                {review.playtime_hours && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginRight: 16,
                    }}
                  >
                    <Clock size={14} color="#6B7280" />
                    <Text
                      style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}
                    >
                      {review.playtime_hours}h played
                    </Text>
                  </View>
                )}
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Users size={14} color="#6B7280" />
                  <Text
                    style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}
                  >
                    {review.likes_count} likes
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
