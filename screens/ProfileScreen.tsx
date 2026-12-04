import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProfileCard from '../components/ProfileCard';
import { ContactInfo } from '../components/ItemCard';
import LottieView from 'lottie-react-native';
import FloatingActions from 'components/FloatingActions';

const API_URL = 'http://192.168.100.102:8000';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [filter, setFilter] = useState<'Lost' | 'Found'>('Lost');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editPost, setEditPost] = useState(null);
  const fetchUserData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      // Fetch user info
      const resUser = await fetch(`${API_URL}/api/users/${userId}/`);
      const userData = await resUser.json();
      setName(userData.full_name || '');

      // Fetch user's posts
      const resPosts = await fetch(`${API_URL}/api/posts/?user_id=${userId}`);
      const postsData = await resPosts.json();
      const postsArray = Array.isArray(postsData) ? postsData : [];

      // Normalize images and contact info
      const postsWithImages = postsArray.map((p) => ({
        ...p,
        images: Array.isArray(p.image_urls) ? p.image_urls : [],
        contact: {
          phone: p.contact_phone,
          facebook: p.contact_facebook,
          instagram: p.contact_instagram,
        } as ContactInfo,
      }));

      setPosts(postsWithImages);
    } catch (err) {
      console.warn('Fetch error', err);
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);
  const goToCreatePost = () => {
    navigation.navigate('CreatePost'); // <-- make sure this route exists in your navigator
  };
  const handleSaveName = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const res = await fetch(`${API_URL}/api/users/${userId}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: name }),
      });

      if (!res.ok) throw new Error('Failed to update name');
      Alert.alert('Saved', 'Your name has been updated.');
      setEditing(false);
    } catch (err) {
      console.warn(err);
      Alert.alert('Error', 'Could not update name.');
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/api/posts/${id}/`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete');
            setPosts((prev) => prev.filter((p) => p.id !== id));
          } catch (err) {
            console.warn(err);
            Alert.alert('Error', 'Could not delete post.');
          }
        },
      },
    ]);
  };

  const handleEdit = (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (post) {
      setEditPost({
        id,
        title: post.title,
        description: post.description,
        contact: post.contact,
        type: post.type,
        images: post.images,
        category: post.category,
        city: post.city,
        ownerName: name,
        reward_offered: post.rewardOffered,
        date: post.date,
      });
    }
  };

  const handleSaveEdit = (
    id: string,
    data: { title: string; description: string; contact: ContactInfo }
  ) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, title: data.title, description: data.description, contact: data.contact }
          : p
      )
    );
    setEditPost(null);
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchUserData();
  }, []);

  const filteredPosts = posts.filter((p) => p.type === filter);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-neutral-900">
        <LottieView
          source={require('../assets/lotties/loading.json')}
          autoPlay
          loop
          style={{ width: 200, height: 200 }}
        />
        <Text className="mt-4 text-gray-500">Loading your profile...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-neutral-900">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pb-3 pt-10">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-1">
          <Ionicons name="arrow-back" size={28} color="#3b82f6" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">Profile</Text>
        <View className="w-6" />
      </View>

      {/* Profile Info */}
      <TouchableWithoutFeedback
        onPress={() => {
          if (editing) setEditing(false);
          Keyboard.dismiss();
        }}>
        <View className="mb-6 flex-row items-center justify-between px-8">
          {/* Avatar */}
          <View className="h-20 w-20 items-center justify-center rounded-full bg-blue-500 shadow-lg">
            <Ionicons name="person" size={48} color="white" />
          </View>

          {/* Name + Edit */}
          <View className="ml-4 flex-1 justify-center">
            {editing ? (
              <View className="flex-row items-center">
                <TextInput
                  value={name}
                  onChangeText={setName}
                  className="flex-1 border-b border-gray-400 text-lg font-bold text-gray-900 dark:text-white"
                  autoFocus
                />
                <TouchableOpacity
                  onPress={handleSaveName}
                  className="ml-2 rounded-full bg-blue-500 px-4 py-2 shadow">
                  <Text className="font-semibold text-white">Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={() => setEditing(true)}>
                <Text className="text-lg font-bold text-gray-900 dark:text-white">{name}</Text>
                <Text className="text-sm text-gray-400">Tap to edit name</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>

      {/* Tabs */}
      <View className="mx-6 mb-4 flex-row rounded-full bg-gray-200 dark:bg-neutral-800">
        {(['Lost', 'Found'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setFilter(t)}
            className={`flex-1 items-center rounded-full  py-3 ${
              filter === t ? 'border border-gray-700/5 bg-white dark:bg-neutral-700' : ''
            }`}>
            <Text
              className={`text-lg font-semibold ${
                filter === t
                  ? t === 'Lost'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-orange-600 dark:text-orange-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
              {t} Posts
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Posts */}
      <FlatList
        data={editPost ? [editPost] : filteredPosts}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <ProfileCard
            id={item.id}
            title={item.title || ''}
            type={item.type || 'Lost'}
            description={item.description || ''}
            images={item.images || []}
            category={item.category}
            city={item.city}
            ownerName={name}
            location={item.location}
            contact={item.contact}
            date={item.date}
            reward_offered={item.rewardOffered}
            onEdit={handleSaveEdit}
            onDeleteSuccess={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 80 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View className="mt-20  items-center justify-center">
            <LottieView
              source={require('../assets/lotties/Empty.json')}
              autoPlay
              loop
              style={{ width: 200, height: 200 }}
            />
            <Text className="mt-4 text-center text-gray-500">No posts yet. Pull to refresh</Text>
          </View>
        }
      />
      <FloatingActions onThemeToggle={() => {}} onCreatePost={goToCreatePost} />
    </View>
  );
}
