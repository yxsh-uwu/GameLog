import React from "react";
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
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Star,
  Clock,
  Users,
  Heart,
  Share,
  Flag,
} from "lucide-react-native";
import { router, useLocalSearchParams } from "expo-router";

export default function ReviewDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams();

  // For now, we'll simulate fetching a specific review
  // In a real app, you'd have an API endpoint for individual reviews
  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ["reviews", "all"],
    queryFn: async () => {
      const response = await fetch("/api/reviews?limit=50");
      if (!response.ok) {
        throw new Error("Failed to fetch reviews");
      }
      return response.json();
    },
  });

  // Find the specific review by ID
  const review = reviewsData?.reviews?.find((r) => r.id.toString() === id);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={20}
        color={i < rating ? "#F59E0B" : "#D1D5DB"}
        fill={i < rating ? "#F59E0B" : "transparent"}
      />
    ));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 16, color: "#6B7280" }}>
          Loading review...
        </Text>
      </View>
    );
  }

  if (!review) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#F9FAFB",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text style={{ fontSize: 16, color: "#6B7280" }}>Review not found</Text>
      </View>
    );
  }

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
      >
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
            <ArrowLeft size={20} color="#111827" />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#111827",
              flex: 1,
            }}
          >
            Review
          </Text>
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                "Coming Soon",
                "Share functionality will be available soon!",
              );
            }}
          >
            <Share size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Review Content */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 20,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            {/* Game Info */}
            <View style={{ flexDirection: "row", marginBottom: 20 }}>
              <Image
                source={{ uri: review.game_cover }}
                style={{
                  width: 80,
                  height: 100,
                  borderRadius: 12,
                  marginRight: 16,
                }}
                resizeMode="cover"
              />
              <View style={{ flex: 1 }}>
                <TouchableOpacity
                  onPress={() => router.push(`/(tabs)/game/${review.game_id}`)}
                >
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "600",
                      color: "#111827",
                      marginBottom: 8,
                    }}
                  >
                    {review.game_title}
                  </Text>
                </TouchableOpacity>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  {renderStars(review.rating)}
                </View>
                <Text style={{ fontSize: 14, color: "#6B7280" }}>
                  Reviewed on {formatDate(review.created_at)}
                </Text>
              </View>
            </View>

            {/* Review Title */}
            {review.title && (
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "600",
                  color: "#111827",
                  marginBottom: 16,
                }}
              >
                {review.title}
              </Text>
            )}

            {/* Review Content */}
            {review.content && (
              <Text
                style={{
                  fontSize: 16,
                  color: "#374151",
                  lineHeight: 24,
                  marginBottom: 20,
                }}
              >
                {review.content}
              </Text>
            )}

            {/* Review Meta */}
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                marginBottom: 20,
              }}
            >
              {review.playtime_hours && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: "#F3F4F6",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 16,
                    marginRight: 8,
                    marginBottom: 8,
                  }}
                >
                  <Clock size={14} color="#6B7280" />
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#6B7280",
                      marginLeft: 4,
                      fontWeight: "500",
                    }}
                  >
                    {review.playtime_hours}h played
                  </Text>
                </View>
              )}

              {review.platform && (
                <View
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
                    {review.platform}
                  </Text>
                </View>
              )}

              {review.completed && (
                <View
                  style={{
                    backgroundColor: "#ECFDF5",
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
                      color: "#10B981",
                      fontWeight: "500",
                    }}
                  >
                    Completed
                  </Text>
                </View>
              )}
            </View>

            {/* Reviewer Info */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: "#F3F4F6",
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#6366F1",
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: 12,
                }}
              >
                <Text
                  style={{ fontSize: 16, fontWeight: "bold", color: "#FFFFFF" }}
                >
                  {(review.display_name || review.username || "U")
                    .charAt(0)
                    .toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: "#111827" }}
                >
                  {review.display_name || review.username}
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>
                  @{review.username}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View
            style={{ flexDirection: "row", marginTop: 20, marginBottom: 20 }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                paddingVertical: 12,
                marginRight: 8,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
              onPress={() => {
                Alert.alert(
                  "Coming Soon",
                  "Like functionality will be available soon!",
                );
              }}
            >
              <Heart size={20} color="#EF4444" />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: "#374151",
                  marginLeft: 8,
                }}
              >
                {review.likes_count} Likes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                paddingVertical: 12,
                paddingHorizontal: 16,
                marginLeft: 8,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
              onPress={() => {
                Alert.alert(
                  "Report Review",
                  "Are you sure you want to report this review?",
                  [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Report",
                      style: "destructive",
                      onPress: () => {
                        Alert.alert(
                          "Reported",
                          "Thank you for your report. We will review it shortly.",
                        );
                      },
                    },
                  ],
                );
              }}
            >
              <Flag size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
