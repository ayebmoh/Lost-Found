// components/ScreenWrapper.tsx
import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ScreenWrapper({ children }) {
  return (
    <SafeAreaView className="relative flex-1 items-center justify-start bg-lightBg px-4 pt-20 dark:bg-darkBg">
      {/* Decorative Shapes */}
      <View className="absolute left-0 top-0 -ml-10 -mt-10 h-40 w-40 rounded-full bg-orange-300 opacity-30 dark:bg-orange-400" />
      <View className="absolute bottom-0 right-0 mb-[-40px] mr-[-40px] h-32 w-32 rounded-full bg-sky-300 opacity-20 dark:bg-sky-600" />

      {/* Page Content */}
      {children}
    </SafeAreaView>
  );
}
