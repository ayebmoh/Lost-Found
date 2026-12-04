import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  Animated,
  Easing,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from '@react-navigation/native';

export default function FloatingActions({
  onThemeToggle,
  onCreatePost,
}: {
  onThemeToggle: () => void;
  onCreatePost: () => void;
}) {
  const [open, setOpen] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const { toggleTheme, theme } = useTheme();
  const navigation = useNavigation();

  const mountedRef = useRef(true);

  useEffect(() => {
    // Track mounted state
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const toggleMenu = () => {
    if (open) {
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        easing: Easing.out(Easing.circle),
        useNativeDriver: true,
      }).start(() => {
        if (mountedRef.current) setOpen(false);
      });
    } else {
      if (mountedRef.current) setOpen(true);
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 200,
        easing: Easing.out(Easing.circle),
        useNativeDriver: true,
      }).start();
    }
  };

  const closeMenu = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true,
    }).start(() => {
      if (mountedRef.current) setOpen(false);
    });
  };

  return (
    <>
      {open && (
        <TouchableWithoutFeedback onPress={closeMenu}>
          <View className="absolute inset-0 bg-black/10" />
        </TouchableWithoutFeedback>
      )}

      <View className="absolute bottom-24 right-10 items-end">
        {open && (
          <>
            {/* Change Theme */}
            <Animated.View
              style={{ transform: [{ scale: scaleAnim }] }}
              className="mb-3 rounded-full bg-white px-4 py-2 shadow-lg dark:bg-neutral-800">
              <TouchableOpacity
                onPress={() => {
                  toggleTheme();
                  closeMenu();
                }}
                className="flex-row items-center">
                <Ionicons
                  name={theme === 'dark' ? 'sunny' : 'moon'}
                  size={22}
                  color={theme === 'dark' ? 'gold' : 'gray'}
                />
                <Text className="ml-2 text-sm font-medium text-gray-700 dark:text-white">
                  Change Theme
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Create Post */}
            <Animated.View
              style={{ transform: [{ scale: scaleAnim }] }}
              className="mb-3 rounded-full bg-white px-4 py-2 shadow-lg dark:bg-neutral-800">
              <TouchableOpacity
                onPress={() => {
                  onCreatePost();
                  closeMenu();
                }}
                className="flex-row items-center">
                <Ionicons name="add-circle-outline" size={22} color="#3b82f6" />
                <Text className="ml-2 text-sm font-medium text-gray-700 dark:text-white">
                  Create Post
                </Text>
              </TouchableOpacity>
            </Animated.View>

            {/* Profile */}
            <Animated.View
              style={{ transform: [{ scale: scaleAnim }] }}
              className="mb-3 rounded-full bg-white px-4 py-2 shadow-lg dark:bg-neutral-800">
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('Profile' as never);
                  closeMenu();
                }}
                className="flex-row items-center">
                <Ionicons name="person-circle-outline" size={22} color="#10b981" />
                <Text className="ml-2 text-sm font-medium text-gray-700 dark:text-white">
                  Profile
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </>
        )}

        {/* Floating Button */}
        <TouchableOpacity
          onPress={toggleMenu}
          className="h-16 w-16 items-center justify-center rounded-full bg-blue-500 shadow-xl dark:bg-orange-500">
          <Ionicons name={open ? 'close' : 'menu'} size={36} color="white" />
        </TouchableOpacity>
      </View>
    </>
  );
}
