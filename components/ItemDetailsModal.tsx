import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Modal,
  ScrollView,
  Pressable,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  TouchableOpacity,
  Animated,
  PanResponder,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface ContactInfo {
  phone?: string;
  facebook?: string;
  instagram?: string;
}
export interface ItemData {
  id?: number | string;
  type: 'Lost' | 'Found';
  title: string;
  description: string;
  images: string[]; // always array
  category?: string;
  city?: string;
  ownerName: string;
  contact: ContactInfo;
  date?: string;
}
interface Props {
  visible: boolean;
  onClose: () => void; // parent toggles visible=false
  item: ItemData | null;
}

export default function ItemDetailsModal({ visible, onClose, item }: Props) {
  const { width, height } = useWindowDimensions();

  // Mount so we can animate OUT before unmounting
  const [mounted, setMounted] = useState(visible);

  // Animation values
  const baseY = useRef(new Animated.Value(0)).current; // sheet base offset
  const dragY = useRef(new Animated.Value(0)).current; // gesture delta (>=0)
  const progress = useRef(new Animated.Value(1)).current; // 0..1; drives backdrop opacity
  const translateY = Animated.add(baseY, dragY);

  const closingRef = useRef(false); // guard against double-closes

  const runOut = (after?: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;
    Animated.parallel([
      Animated.timing(progress, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(baseY, { toValue: height, duration: 300, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) {
        setMounted(false); // unmount after anim
        after?.(); // tell parent to flip visible=false
        closingRef.current = false; // reset for next open
      }
    });
  };

  // Open/close reactions
  useEffect(() => {
    if (visible) {
      setMounted(true);
      baseY.setValue(0);
      dragY.setValue(0);
      progress.setValue(1);
      closingRef.current = false; // ensure reset on open
    } else if (mounted) {
      // if parent hides it externally, animate out smoothly
      runOut(onClose);
    }
  }, [visible]);

  const isLost = item?.type === 'Lost';
  const brandHex = isLost ? '#3b82f6' : '#f97316';
  const imgs = useMemo(() => (item?.images?.length ? item.images : []), [item]);

  // Carousel
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    if (i !== activeIndex) setActiveIndex(i);
  };
  const goTo = (i: number) => {
    if (!scrollRef.current) return;
    const idx = Math.max(0, Math.min(i, imgs.length - 1));
    scrollRef.current.scrollTo({ x: idx * width, animated: true });
  };

  const formatDateTime = (iso?: string) =>
    iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';

  // Contact
  const contactIcon = () => {
    if (!item) return null;
    if (item.contact.phone) return <Ionicons name="call" size={18} color="#10b981" />;
    if (item.contact.facebook) return <Ionicons name="logo-facebook" size={18} color="#3b82f6" />;
    if (item.contact.instagram) return <Ionicons name="logo-instagram" size={18} color="#f43f5e" />;
    return <Ionicons name="chatbubble-ellipses-outline" size={18} color="#6b7280" />;
  };
  const contactLabel = () =>
    !item
      ? 'Contact'
      : item.contact.phone
        ? item.contact.phone
        : item.contact.facebook
          ? 'Facebook'
          : item.contact.instagram
            ? 'Instagram'
            : 'Contact';
  const contactUrl = () =>
    !item
      ? ''
      : item.contact.phone
        ? `tel:${item.contact.phone}`
        : item.contact.facebook
          ? item.contact.facebook!
          : item.contact.instagram
            ? item.contact.instagram!
            : '';
  const handleContactPress = () => {
    const url = contactUrl();
    if (url) Linking.openURL(url);
  };

  // ---- Swipe down anywhere to close (with velocity/threshold) ----
  const CLOSE_THRESHOLD = 120; // px
  const CLOSE_VELOCITY = 1.1; // ~screen px/ms-ish
  const pan = useRef(
    PanResponder.create({
      // Don’t steal when user is swiping carousel horizontally
      onMoveShouldSetPanResponder: (_, g) => {
        const isVertical = Math.abs(g.dy) > Math.abs(g.dx);
        return isVertical && g.dy > 6;
      },
      onPanResponderMove: Animated.event([null, { dy: dragY }], {
        useNativeDriver: true,
        listener: (_, g) => {
          if (g.dy < 0) dragY.setValue(0); // no upward drag
          // fade backdrop a bit as you pull
          const pull = Math.min(Math.max(g.dy, 0), 300);
          progress.setValue(1 - pull / 300);
        },
      }),
      onPanResponderRelease: (_, g) => {
        if (g.dy > CLOSE_THRESHOLD || g.vy > CLOSE_VELOCITY) {
          // animate a bit further down, then close
          Animated.timing(dragY, { toValue: height, duration: 300, useNativeDriver: true }).start(
            () => {
              dragY.setValue(0);
              runOut(onClose);
            }
          );
        } else {
          // snap back
          Animated.parallel([
            Animated.spring(dragY, { toValue: 0, bounciness: 0, speed: 28, useNativeDriver: true }),
            Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }),
          ]).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.parallel([
          Animated.spring(dragY, { toValue: 0, bounciness: 0, speed: 28, useNativeDriver: true }),
          Animated.timing(progress, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
      },
    })
  ).current;

  if (!mounted || !item) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      onRequestClose={() => runOut(onClose)}
      animationType="none">
      <View className="flex-1">
        {/* Animated backdrop */}
        <Animated.View
          pointerEvents="none"
          className="absolute inset-0 bg-black/50"
          style={{ opacity: progress }}
        />
        {/* Tap anywhere outside to close */}
        <Pressable onPress={() => runOut(onClose)} className="absolute inset-0" />

        {/* Bottom sheet (pan attached to whole sheet) */}
        <Animated.View
          {...pan.panHandlers}
          style={{ transform: [{ translateY }] }}
          className="mt-auto w-full rounded-t-3xl bg-white pb-4 pt-2 shadow-2xl dark:bg-neutral-900">
          {/* Handle */}
          <View className="items-center">
            <View className="my-2 h-1.5 w-12 rounded-full bg-neutral-300 dark:bg-neutral-700" />
          </View>

          {/* Header */}
          <View className="mb-3 flex-row items-center justify-between px-4">
            <View className="flex-row items-center">
              <View
                className={`mr-2 rounded-full px-2 py-0.5 ${isLost ? 'bg-blue-100/70 dark:bg-blue-900/30' : 'bg-orange-100/70 dark:bg-orange-900/30'}`}>
                <Text className="text-[10px] font-semibold uppercase" style={{ color: brandHex }}>
                  {item.type}
                </Text>
              </View>
              {item.category ? (
                <View className="flex-row items-center rounded-full bg-gray-100 px-2 py-0.5 dark:bg-neutral-800">
                  <Ionicons name="pricetag" size={12} color="#6b7280" style={{ marginRight: 4 }} />
                  <Text className="text-[11px] text-gray-600 dark:text-gray-300">
                    {item.category}
                  </Text>
                </View>
              ) : null}
            </View>
            <TouchableOpacity onPress={() => runOut(onClose)} className="rounded-full p-2">
              <Ionicons name="close" size={22} color="#111827" />
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text className="px-4 pb-2 text-xl font-extrabold text-gray-900 dark:text-white">
            {item.title}
          </Text>

          {/* Carousel */}
          <View className="relative">
            {imgs.length ? (
              <>
                <ScrollView
                  ref={scrollRef}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  onScroll={onScroll}
                  scrollEventThrottle={16}>
                  {imgs.map((uri, i) => (
                    <Image
                      key={`${uri}-${i}`}
                      source={{ uri }}
                      style={{ width, height: Math.min(340, Math.round(width * 0.78)) }}
                      resizeMode="cover"
                    />
                  ))}
                </ScrollView>
                <View className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/45 px-2 py-1">
                  <Text className="text-xs font-semibold text-white">
                    {activeIndex + 1}/{imgs.length}
                  </Text>
                </View>
                {imgs.length > 1 && (
                  <>
                    <Pressable
                      onPress={() => goTo(activeIndex - 1)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2">
                      <Ionicons name="chevron-back" size={20} color="#fff" />
                    </Pressable>
                    <Pressable
                      onPress={() => goTo(activeIndex + 1)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-2">
                      <Ionicons name="chevron-forward" size={20} color="#fff" />
                    </Pressable>
                  </>
                )}
              </>
            ) : (
              <View className="mx-4 h-40 items-center justify-center rounded-xl bg-neutral-100 dark:bg-neutral-800">
                <Ionicons name="image-outline" size={28} color="#9ca3af" />
                <Text className="mt-1 text-xs text-gray-400">No image</Text>
              </View>
            )}
          </View>

          {/* Meta */}
          <View className="mb-2 mt-3 flex-row flex-wrap items-center gap-2 px-4">
            {item.city ? (
              <View className="flex-row items-center rounded-full bg-gray-100 px-2.5 py-1 dark:bg-neutral-800">
                <Ionicons name="location" size={14} color="#6b7280" style={{ marginRight: 4 }} />
                <Text className="text-xs text-gray-600 dark:text-gray-300">{item.city}</Text>
              </View>
            ) : null}
            {item.date ? (
              <View className="flex-row items-center rounded-full bg-gray-100 px-2.5 py-1 dark:bg-neutral-800">
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color="#6b7280"
                  style={{ marginRight: 4 }}
                />
                <Text className="text-xs text-gray-600 dark:text-gray-300">
                  {formatDateTime(item.date)}
                </Text>
              </View>
            ) : null}
            <View className="flex-row items-center rounded-full bg-gray-100 px-2.5 py-1 dark:bg-neutral-800">
              <Ionicons
                name="person-circle-outline"
                size={14}
                color="#6b7280"
                style={{ marginRight: 4 }}
              />
              <Text className="text-xs text-gray-600 dark:text-gray-300">By {item.ownerName}</Text>
            </View>
          </View>

          {/* Description */}
          <Text className="px-4 pb-4 text-[13px] leading-5 text-gray-700 dark:text-gray-300">
            {item.description}
          </Text>

          {/* Footer */}
          <View className="flex-row items-center justify-between px-4">
            <View
              className={`rounded-full px-3 py-1 ${isLost ? 'bg-blue-50 dark:bg-blue-500/10' : 'bg-orange-50 dark:bg-orange-500/10'}`}>
              <Text style={{ color: brandHex }} className="text-xs font-medium">
                {item.type}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleContactPress}
              className="flex-row items-center rounded-full bg-gray-100 px-3 py-1.5 dark:bg-neutral-800"
              activeOpacity={0.9}>
              {contactIcon()}
              <Text style={{ color: brandHex }} className="ml-2 text-sm font-semibold">
                {contactLabel()}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
