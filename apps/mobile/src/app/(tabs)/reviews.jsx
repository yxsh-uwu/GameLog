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
import { Star, Clock, Users, BookOpen } from "lucide-react-native";
import { router } from "expo-router";

export default function ReviewsScreen() {
  const insets = useSafeAreaInsets();

  // Fetch all reviews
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

  const renderReviewItem = ({ item: review }) => (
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
      onPress={() => router.push(`/(tabs)/review/${review.id}`)}
    >
      <View style={{ flexDirection: "row", marginBottom: 12 }}>
        <Image
          source={{ uri: review.game_cover }}
          style={{ width: 60, height: 80, borderRadius: 8, marginRight: 12 }}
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
            <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 8 }}>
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
            <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}>
              {review.playtime_hours}h played
            </Text>
          </View>
        )}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Users size={14} color="#6B7280" />
          <Text style={{ fontSize: 12, color: "#6B7280", marginLeft: 4 }}>
            {review.likes_count} likes
          </Text>
        </View>
        {review.completed && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginLeft: 16,
            }}
          >
            <BookOpen size={14} color="#10B981" />
            <Text
              style={{
                fontSize: 12,
                color: "#10B981",
                marginLeft: 4,
                fontWeight: "500",
              }}
            >
              Completed
            </Text>
          </View>
        )}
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
            Latest Reviews
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280" }}>
            See what the community is saying
          </Text>
        </View>

        {/* Stats */}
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
              <BookOpen size={20} color="#6366F1" />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#111827",
                  marginLeft: 8,
                }}
              >
                Community Reviews
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: "#6B7280" }}>
              Fresh reviews from gamers around the world
            </Text>
          </View>
        </View>

        {/* Reviews List */}
        <FlatList
          data={reviewsData?.reviews || []}
          renderItem={renderReviewItem}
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
                {isLoading ? "Loading reviews..." : "No reviews found"}
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
