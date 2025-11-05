import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Search, Star, Filter } from "lucide-react-native";
import { router } from "expo-router";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("");

  // Fetch games with search and filters
  const {
    data: gamesData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      "games",
      "discover",
      searchQuery,
      selectedGenre,
      selectedPlatform,
    ],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (selectedGenre) params.append("genre", selectedGenre);
      if (selectedPlatform) params.append("platform", selectedPlatform);
      params.append("limit", "50");

      const response = await fetch(`/api/games?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Failed to fetch games");
      }
      return response.json();
    },
  });

  const genres = [
    "Action",
    "Adventure",
    "RPG",
    "Strategy",
    "Simulation",
    "Sports",
    "Racing",
    "Puzzle",
    "Platformer",
    "Fighting",
    "Shooter",
    "Horror",
    "Indie",
    "Multiplayer",
    "Open World",
    "Sci-Fi",
    "Fantasy",
  ];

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

  const renderGameItem = ({ item: game }) => (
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
      <View style={{ flexDirection: "row" }}>
        <Image
          source={{ uri: game.cover_image_url }}
          style={{ width: 80, height: 100, borderRadius: 8, marginRight: 16 }}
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
              {Number(game.average_rating || 0).toFixed(1)} (
              {game.total_reviews} reviews)
            </Text>
          </View>
          <Text style={{ fontSize: 12, color: "#6B7280", marginBottom: 4 }}>
            {game.developer} • {new Date(game.release_date).getFullYear()}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {game.genres?.slice(0, 3).map((genre, index) => (
              <View
                key={index}
                style={{
                  backgroundColor: "#EEF2FF",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 12,
                  marginRight: 6,
                  marginBottom: 4,
                }}
              >
                <Text
                  style={{ fontSize: 10, color: "#6366F1", fontWeight: "500" }}
                >
                  {genre}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingAnimatedView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior="padding"
    >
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
            Discover Games
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280" }}>
            Find your next favorite game
          </Text>
        </View>

        {/* Search Bar */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Search size={20} color="#6B7280" />
            <TextInput
              style={{
                flex: 1,
                marginLeft: 12,
                fontSize: 16,
                color: "#111827",
              }}
              placeholder="Search games..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
          </View>
        </View>

        {/* Filters */}
        <View style={{ marginBottom: 20 }}>
          {/* Genre Filter */}
          <View style={{ marginBottom: 16 }}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                paddingHorizontal: 20,
                marginBottom: 12,
              }}
            >
              Genres
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingLeft: 20 }}
            >
              <TouchableOpacity
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  backgroundColor: selectedGenre === "" ? "#6366F1" : "#FFFFFF",
                  borderWidth: 1,
                  borderColor: selectedGenre === "" ? "#6366F1" : "#E5E7EB",
                }}
                onPress={() => setSelectedGenre("")}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: selectedGenre === "" ? "#FFFFFF" : "#6B7280",
                  }}
                >
                  All
                </Text>
              </TouchableOpacity>
              {genres.map((genre) => (
                <TouchableOpacity
                  key={genre}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 8,
                    backgroundColor:
                      selectedGenre === genre ? "#6366F1" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor:
                      selectedGenre === genre ? "#6366F1" : "#E5E7EB",
                  }}
                  onPress={() =>
                    setSelectedGenre(selectedGenre === genre ? "" : genre)
                  }
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color: selectedGenre === genre ? "#FFFFFF" : "#6B7280",
                    }}
                  >
                    {genre}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Platform Filter */}
          <View>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                paddingHorizontal: 20,
                marginBottom: 12,
              }}
            >
              Platforms
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingLeft: 20 }}
            >
              <TouchableOpacity
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginRight: 8,
                  backgroundColor:
                    selectedPlatform === "" ? "#6366F1" : "#FFFFFF",
                  borderWidth: 1,
                  borderColor: selectedPlatform === "" ? "#6366F1" : "#E5E7EB",
                }}
                onPress={() => setSelectedPlatform("")}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "500",
                    color: selectedPlatform === "" ? "#FFFFFF" : "#6B7280",
                  }}
                >
                  All
                </Text>
              </TouchableOpacity>
              {platforms.map((platform) => (
                <TouchableOpacity
                  key={platform}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    marginRight: 8,
                    backgroundColor:
                      selectedPlatform === platform ? "#6366F1" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor:
                      selectedPlatform === platform ? "#6366F1" : "#E5E7EB",
                  }}
                  onPress={() =>
                    setSelectedPlatform(
                      selectedPlatform === platform ? "" : platform,
                    )
                  }
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "500",
                      color:
                        selectedPlatform === platform ? "#FFFFFF" : "#6B7280",
                    }}
                  >
                    {platform}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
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
                {isLoading ? "Loading games..." : "No games found"}
              </Text>
            </View>
          }
        />
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}
