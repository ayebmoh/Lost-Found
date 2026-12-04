import React from 'react';
import { View } from 'react-native';

export default function ItemCardSkeleton() {
  return (
    <View className="mb-4 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      {/* Image Placeholder */}
      <View className="h-48 w-full animate-pulse bg-gray-200 dark:bg-neutral-800" />

      {/* Content */}
      <View className="p-4">
        {/* Title */}
        <View className="mb-3 h-5 w-3/5 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />

        {/* Description lines */}
        <View className="mb-1.5 h-3 w-full animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
        <View className="mb-3 h-3 w-11/12 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />

        {/* Chips */}
        <View className="mb-4 flex-row items-center gap-2">
          <View className="h-5 w-16 animate-pulse rounded-full bg-gray-200 dark:bg-neutral-800" />
          <View className="h-5 w-20 animate-pulse rounded-full bg-gray-200 dark:bg-neutral-800" />
        </View>

        {/* Footer */}
        <View className="flex-row items-center justify-between">
          <View className="h-3 w-24 animate-pulse rounded bg-gray-200 dark:bg-neutral-800" />
          <View className="h-7 w-32 animate-pulse rounded-full bg-gray-200 dark:bg-neutral-800" />
        </View>
      </View>
    </View>
  );
}
