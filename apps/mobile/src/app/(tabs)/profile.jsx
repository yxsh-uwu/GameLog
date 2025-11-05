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
  Settings,
  Star,
  BookOpen,
  Users,
  Calendar,
  Edit3,
} from "lucide-react-native";
import { router } from "expo-router";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();

  // For now, we'll show a placeholder profile since auth isn't enabled
  // In a real app, this would fetch the current user's profile
  const mockUser = {
    id: 1,
    username: "gamer123",
    display_name: "Alex Chen",
    bio: "Passionate gamer who loves RPGs and indie games. Always looking for the next great adventure!",
    avatar_url:
      "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    favorite_genres: ["RPG", "Indie", "Adventure"],
    games_played: 127,
    reviews_written: 23,
    followers_count: 156,
    following_count: 89,
    created_at: "2023-01-15T00:00:00Z",
  };

  // Fetch user's recent reviews
  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ["reviews", "user", mockUser.id],
    queryFn: async () => {
      // In a real app, this would use the actual user ID
      const response = await fetch(`/api/reviews?limit=5`);
      if (!response.ok) {
        throw new Error("Failed to fetch user reviews");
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
      >
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 20,
            marginBottom: 30,
          }}
        >
          <Text style={{ fontSize: 28, fontWeight: "bold", color: "#111827" }}>
            Profile
          </Text>
          <TouchableOpacity
            onPress={() => {
              Alert.alert("Coming Soon", "Settings will be available soon!");
            }}
          >
            <Settings size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* Profile Card */}
        <View style={{ paddingHorizontal: 20, marginBottom: 30 }}>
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
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <Image
                source={{ uri: mockUser.avatar_url }}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  marginRight: 16,
                }}
                resizeMode="cover"
              />
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 4,
                  }}
                >
                  {mockUser.display_name}
                </Text>
                <Text
                  style={{ fontSize: 14, color: "#6B7280", marginBottom: 8 }}
                >
                  @{mockUser.username}
                </Text>
                <TouchableOpacity
                  style={{
                    backgroundColor: "#6366F1",
                    paddingHorizontal: 16,
                    paddingVertical: 6,
                    borderRadius: 16,
                    alignSelf: "flex-start",
                  }}
                  onPress={() => {
                    Alert.alert(
                      "Coming Soon",
                      "Profile editing will be available soon!",
                    );
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Edit3 size={14} color="#FFFFFF" />
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "500",
                        color: "#FFFFFF",
                        marginLeft: 4,
                      }}
                    >
                      Edit Profile
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {mockUser.bio && (
              <Text
                style={{
                  fontSize: 14,
                  color: "#374151",
                  lineHeight: 20,
                  marginBottom: 16,
                }}
              >
                {mockUser.bio}
              </Text>
            )}

            {/* Stats */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                paddingTop: 16,
                borderTopWidth: 1,
                borderTopColor: "#F3F4F6",
              }}
            >
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
                >
                  {mockUser.games_played}
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>
                  Games Played
                </Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
                >
                  {mockUser.reviews_written}
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>Reviews</Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
                >
                  {mockUser.followers_count}
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>
                  Followers
                </Text>
              </View>
              <View style={{ alignItems: "center" }}>
                <Text
                  style={{ fontSize: 18, fontWeight: "bold", color: "#111827" }}
                >
                  {mockUser.following_count}
                </Text>
                <Text style={{ fontSize: 12, color: "#6B7280" }}>
                  Following
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Favorite Genres */}
        <View style={{ paddingHorizontal: 20, marginBottom: 30 }}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: "600",
              color: "#111827",
              marginBottom: 12,
            }}
          >
            Favorite Genres
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {mockUser.favorite_genres.map((genre, index) => (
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
                  style={{ fontSize: 12, color: "#6366F1", fontWeight: "500" }}
                >
                  {genre}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Recent Reviews */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "600", color: "#111827" }}>
              Recent Reviews
            </Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/reviews")}>
              <Text
                style={{ fontSize: 14, color: "#6366F1", fontWeight: "500" }}
              >
                View All
              </Text>
            </TouchableOpacity>
          </View>

          {reviewsData?.reviews?.slice(0, 3).map((review) => (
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
              <View style={{ flexDirection: "row", marginBottom: 8 }}>
                <Image
                  source={{ uri: review.game_cover }}
                  style={{
                    width: 50,
                    height: 60,
                    borderRadius: 6,
                    marginRight: 12,
                  }}
                  resizeMode="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 14,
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
                  </View>
                  <Text style={{ fontSize: 12, color: "#6B7280" }}>
                    {formatDate(review.created_at)}
                  </Text>
                </View>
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
                  style={{ fontSize: 12, color: "#374151", lineHeight: 16 }}
                  numberOfLines={2}
                >
                  {review.content}
                </Text>
              )}
            </TouchableOpacity>
          ))}

          {(!reviewsData?.reviews || reviewsData.reviews.length === 0) && (
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                padding: 20,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <BookOpen size={32} color="#6B7280" />
              <Text
                style={{
                  fontSize: 16,
                  color: "#6B7280",
                  marginTop: 8,
                  textAlign: "center",
                }}
              >
                No reviews yet
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#9CA3AF",
                  marginTop: 4,
                  textAlign: "center",
                }}
              >
                Start reviewing games to build your profile
              </Text>
            </View>
          )}
        </View>

        {/* Member Since */}
        <View style={{ paddingHorizontal: 20, marginTop: 30 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Calendar size={16} color="#6B7280" />
            <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 6 }}>
              Member since {formatDate(mockUser.created_at)}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
