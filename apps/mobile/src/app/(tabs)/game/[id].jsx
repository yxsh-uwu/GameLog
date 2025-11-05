import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Star,
  Calendar,
  Users,
  Plus,
  Heart,
  BookOpen,
} from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";

export default function GameDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();
  const queryClient = useQueryClient();
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Fetch game details
  const { data: gameData, isLoading: gameLoading } = useQuery({
    queryKey: ["game", id],
    queryFn: async () => {
      const response = await fetch(`/api/games/${id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch game");
      }
      return response.json();
    },
  });

  // Fetch game reviews
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ["reviews", "game", id],
    queryFn: async () => {
      const response = await fetch(
        `/api/reviews?gameId=${id}&limit=${showAllReviews ? 50 : 5}`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json();
    },
  });

  const game = gameData?.game;
  const reviews = reviewsData?.reviews || [];

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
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
    <View style={{ flex: 1, backgroundColor: "#F9FAFB" }}>
      <StatusBar style="light" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={{ position: "relative" }}>
          <Image
            source={{ uri: game.cover_image_url }}
            style={{ width: "100%", height: 300 }}
            resizeMode="cover"
          />
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.4)",
            }}
          />

          {/* Back Button */}
          <TouchableOpacity
            style={{
              position: "absolute",
              top: insets.top + 10,
              left: 20,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(0,0,0,0.5)",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Game Title Overlay */}
          <View
            style={{
              position: "absolute",
              bottom: 20,
              left: 20,
              right: 20,
            }}
          >
            <Text
              style={{
                fontSize: 28,
                fontWeight: "bold",
                color: "#FFFFFF",
                marginBottom: 8,
              }}
            >
              {game.title}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {renderStars(Math.round(Number(game.average_rating) || 0))}
              <Text style={{ fontSize: 16, color: "#FFFFFF", marginLeft: 8 }}>
                {Number(game.average_rating || 0).toFixed(1)} (
                {game.total_reviews} reviews)
              </Text>
            </View>
          </View>
        </View>

        {/* Game Info */}
        <View style={{ padding: 20 }}>
          {/* Quick Actions */}
          <View style={{ flexDirection: "row", marginBottom: 24 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#6366F1",
                borderRadius: 12,
                paddingVertical: 12,
                alignItems: "center",
                marginRight: 8,
              }}
              onPress={() => {
                // TODO: Add to list functionality
                Alert.alert(
                  "Coming Soon",
                  "Add to list functionality will be available soon!",
                );
              }}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                Add to List
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                paddingVertical: 12,
                alignItems: "center",
                marginLeft: 8,
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
              onPress={() => {
                // Navigate to write review
                router.push(`/(tabs)/write-review?gameId=${game.id}`);
              }}
            >
              <BookOpen size={20} color="#6366F1" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#6366F1",
                  marginTop: 4,
                }}
              >
                Write Review
              </Text>
            </TouchableOpacity>
          </View>

          {/* Game Details */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 12,
              }}
            >
              About
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#374151",
                lineHeight: 20,
                marginBottom: 16,
              }}
            >
              {game.description}
            </Text>

            <View style={{ flexDirection: "row", marginBottom: 12 }}>
              <Calendar size={16} color="#6B7280" />
              <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}>
                Released: {new Date(game.release_date).toLocaleDateString()}
              </Text>
            </View>

            <View style={{ flexDirection: "row", marginBottom: 12 }}>
              <Users size={16} color="#6B7280" />
              <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}>
                Developer: {game.developer}
              </Text>
            </View>

            <View style={{ flexDirection: "row", marginBottom: 16 }}>
              <Users size={16} color="#6B7280" />
              <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}>
                Publisher: {game.publisher}
              </Text>
            </View>

            {/* Genres */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 8,
              }}
            >
              Genres
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                marginBottom: 16,
              }}
            >
              {game.genres?.map((genre, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: "#EEF2FF",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    marginRight: 8,
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#6366F1",
                      fontWeight: "500",
                    }}
                  >
                    {genre}
                  </Text>
                </View>
              ))}
            </View>

            {/* Platforms */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 8,
              }}
            >
              Platforms
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {game.platforms?.map((platform, index) => (
                <View
                  key={index}
                  style={{
                    backgroundColor: "#F3F4F6",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    marginRight: 8,
                    marginBottom: 8,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#374151",
                      fontWeight: "500",
                    }}
                  >
                    {platform}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Reviews Section */}
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "600", color: "#111827" }}
              >
                Reviews ({game.total_reviews})
              </Text>
              {reviews.length > 5 && (
                <TouchableOpacity
                  onPress={() => setShowAllReviews(!showAllReviews)}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      color: "#6366F1",
                      fontWeight: "500",
                    }}
                  >
                    {showAllReviews ? "Show Less" : "Show All"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {reviews.length === 0 ? (
              <View style={{ alignItems: "center", paddingVertical: 20 }}>
                <Text
                  style={{
                    fontSize: 14,
                    color: "#6B7280",
                    textAlign: "center",
                  }}
                >
                  No reviews yet. Be the first to review this game!
                </Text>
              </View>
            ) : (
              reviews.map((review) => (
                <TouchableOpacity
                  key={review.id}
                  style={{
                    borderBottomWidth: 1,
                    borderBottomColor: "#F3F4F6",
                    paddingBottom: 16,
                    marginBottom: 16,
                  }}
                  onPress={() => router.push(`/(tabs)/review/${review.id}`)}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: "#111827",
                      }}
                    >
                      {review.display_name || review.username}
                    </Text>
                    <Text style={{ fontSize: 12, color: "#6B7280" }}>
                      {formatDate(review.created_at)}
                    </Text>
                  </View>

                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    {renderStars(review.rating)}
                  </View>

                  {review.title && (
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "500",
                        color: "#111827",
                        marginBottom: 4,
                      }}
                    >
                      {review.title}
                    </Text>
                  )}

                  {review.content && (
                    <Text
                      style={{ fontSize: 14, color: "#374151", lineHeight: 18 }}
                      numberOfLines={3}
                    >
                      {review.content}
                    </Text>
                  )}
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
