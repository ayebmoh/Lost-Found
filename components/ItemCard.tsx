import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PostImages from './PostImages';

export interface ContactInfo {
  phone?: string;
  facebook?: string;
  instagram?: string;
}

interface Props {
  id?: number | string;
  type: 'Lost' | 'Found';
  title: string;
  description: string;
  images: string[]; // 1+
  category?: string;
  city?: string;
  location?: string; // optional, for more specific location
  ownerName: string;
  contact: ContactInfo;
  date?: string;
  reward_offered?: boolean; // ✅ added
  onPress?: () => void; // parent opens modal
  onContactPress?: () => void; // optional quick contact
}

export default function ItemView({
  type,
  title,
  description,
  images,
  category,
  city,
  location,
  ownerName,
  contact,
  date,
  reward_offered,
  onPress,
  onContactPress,
}: Props) {
  const isLost = type === 'Lost';
  const brandHex = isLost ? '#3b82f6' : '#f97316';

  // const [imageLoaded, setImageLoaded] = useState(false);
  // const pics = useMemo(() => (Array.isArray(images) && images.length ? images : ['']), [images]);
  // const [index, setIndex] = useState(0);

  const [expanded, setExpanded] = useState(false);
  const MAX_CHARS = 140;
  const shortText =
    description?.length > MAX_CHARS ? description.slice(0, MAX_CHARS).trim() : description;

  const hasContact = !!(contact?.phone || contact?.facebook || contact?.instagram);

  const defaultContactPress = () => {
    if (contact?.phone) {
      Linking.openURL(`tel:${contact.phone}`).catch(() =>
        Alert.alert('Error', 'Cannot open dialer')
      );
      return;
    }
    if (contact?.facebook) {
      Linking.openURL(contact.facebook).catch(() => Alert.alert('Error', 'Cannot open Facebook'));
      return;
    }
    if (contact?.instagram) {
      const url = contact.instagram.startsWith('http')
        ? contact.instagram
        : `https://instagram.com/${contact.instagram}`;
      Linking.openURL(url).catch(() => Alert.alert('Error', 'Cannot open Instagram'));
      return;
    }
    Alert.alert('No contact info', 'No phone, Facebook, or Instagram provided.');
  };

  const formatDateTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };

  // const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
  //   const { contentOffset, layoutMeasurement } = e.nativeEvent;
  //   const w = layoutMeasurement.width || 1;
  //   const newIdx = Math.round(contentOffset.x / w);
  //   if (newIdx !== index) setIndex(newIdx);
  // };

  return (
    <View className="mb-6 border-b border-gray-200 dark:border-neutral-700">
      {/* media */}

      <View className="mb-3">
        <View className="mb-1 flex-row items-center rounded-s-xl bg-gray-500/30 p-3 dark:bg-gray-400/20">
          <View className="mr-2 h-7 w-7 items-center justify-center rounded-full bg-gray-200 dark:bg-neutral-700">
            <Text className="text-sm font-bold text-gray-700 dark:text-gray-200">
              {ownerName?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
          <Text className="text-md font-bold text-gray-700 dark:text-gray-300">By {ownerName}</Text>
        </View>

        <PostImages images={images} />
      </View>
      {/* content */}
      <View className="px-4 py-3">
        <Text className="mb-1 text-lg font-extrabold text-gray-900 dark:text-white">{title}</Text>
        {reward_offered && (
          <View className="mb-1 flex-row items-center   py-1">
            <Ionicons name="gift-outline" size={18} color="#10b981" />
            <Text className="ml-2 font-semibold text-[#10b981] ">Reward Offered</Text>
          </View>
        )}
        {/* chips */}
        <View className="mb-2 flex-row flex-wrap items-center gap-2">
          {category ? (
            <View className="flex-row items-center rounded-full border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-600 dark:bg-neutral-800">
              <Ionicons name="pricetag" size={14} color="#6b7280" style={{ marginRight: 4 }} />
              <Text className="text-xs text-gray-600 dark:text-gray-300">{category}</Text>
            </View>
          ) : null}
          {city ? (
            <View className="flex-row items-center rounded-full border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-600 dark:bg-neutral-800">
              <Ionicons name="location" size={14} color="#6b7280" style={{ marginRight: 4 }} />
              <Text className="text-xs text-gray-600 dark:text-gray-300">{city}</Text>
            </View>
          ) : null}
          {location ? (
            <View className="flex-row items-center rounded-full border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-600 dark:bg-neutral-800">
              <Ionicons name="locate" size={14} color="#6b7280" style={{ marginRight: 4 }} />
              <Text className="text-xs text-gray-600 dark:text-gray-300">{location}</Text>
            </View>
          ) : null}
          {date ? (
            <View className="flex-row items-center rounded-full border border-gray-300 bg-gray-50 px-3 py-1 dark:border-gray-600 dark:bg-neutral-800">
              <Ionicons
                name="calendar-outline"
                size={14}
                color="#6b7280"
                style={{ marginRight: 4 }}
              />
              <Text className="text-xs text-gray-600 dark:text-gray-300">
                {formatDateTime(date)}
              </Text>
            </View>
          ) : null}
        </View>

        {/* description */}
        {!!description && (
          <Text className="mb-2 text-[13.5px] leading-5 text-gray-800 dark:text-gray-200">
            {expanded || (description?.length ?? 0) <= MAX_CHARS ? description : `${shortText}… `}
            {description?.length > MAX_CHARS ? (
              <Text
                onPress={() => setExpanded((v) => !v)}
                style={{ color: brandHex, fontWeight: '600' }}>
                {expanded ? ' See less' : ' See more'}
              </Text>
            ) : null}
          </Text>
        )}

        {/* byline + contact */}
        {hasContact ? (
          <View className="mt-3 flex-row items-center justify-between">
            {contact?.phone && (
              <TouchableOpacity
                onPress={onContactPress ?? defaultContactPress}
                className="flex-row items-center gap-2 rounded-full bg-gray-100 px-3 py-1 dark:bg-neutral-800">
                <Ionicons name={'call'} size={20} color={'#10b981'} />
                <Text style={{ color: brandHex }} className="text-sm font-medium">
                  +216{contact?.phone}
                </Text>
              </TouchableOpacity>
            )}
            {contact?.facebook && (
              <TouchableOpacity
                onPress={onContactPress ?? defaultContactPress}
                className="flex-row items-center gap-2 rounded-full bg-gray-100 px-3 py-1 dark:bg-neutral-800">
                <Ionicons name={'logo-facebook'} size={20} color={'#3b82f6'} />
                <Text style={{ color: brandHex }} className="text-sm font-medium">
                  {contact?.phone}
                </Text>
              </TouchableOpacity>
            )}
            {contact?.instagram && (
              <TouchableOpacity
                onPress={onContactPress ?? defaultContactPress}
                className="flex-row items-center gap-2 rounded-full bg-gray-100 px-3 py-1 dark:bg-neutral-800">
                <Ionicons name={'logo-instagram'} size={20} color={'#f43f5e'} />
                <Text style={{ color: brandHex }} className="text-sm font-medium">
                  {contact?.phone}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View className="mt-3 flex-row items-center justify-between">
            <TouchableOpacity
              onPress={onContactPress ?? defaultContactPress}
              className="flex-row items-center gap-2 rounded-full bg-gray-100 px-3 py-1 dark:bg-neutral-800">
              <Ionicons name={'chatbubble-ellipses-outline'} size={20} color={'#6b7280'} />
              <Text style={{ color: brandHex }} className="text-sm font-medium">
                No contact info.
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
