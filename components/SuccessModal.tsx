import React from 'react';
import { Modal, View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PostType } from '../screens/CreatePostScreen';

type Props = {
  visible: boolean;
  onClose: () => void;
  type: PostType; // 'Lost' | 'Found'
  primary: string; // step color (blue/orange)
};

export default function SuccessModal({ visible, onClose, type, primary }: Props) {
  const isDark = useColorScheme() === 'dark';

  const title = type === 'Lost' ? 'Post created!' : 'Post created!';
  const subtitle =
    type === 'Lost' ? 'We hope you find your item soon.' : 'We hope you find the rightful owner.';

  // Use different animations per type if you want
  const animationSource =
    type === 'Lost'
      ? require('../assets/lotties/Searching.json')
      : require('../assets/lotties/Searching.json');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.45)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 20,
        }}>
        <View
          style={{
            width: '100%',
            borderRadius: 22,
            padding: 18,
            backgroundColor: isDark ? '#111315' : '#ffffff',
          }}>
          {/* Header with icon */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: primary + '20', // faint bg
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 10,
              }}>
              <Ionicons name="checkmark-done" size={22} color={primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '800',
                  color: isDark ? '#fff' : '#111827',
                }}>
                {title}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: isDark ? '#cbd5e1' : '#4b5563',
                  marginTop: 2,
                }}>
                {subtitle}
              </Text>
            </View>
          </View>

          {/* Lottie */}
          <View
            style={{
              marginTop: 10,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: isDark ? '#0f1215' : '#f9fafb',
            }}>
            <LottieView
              source={animationSource}
              autoPlay
              loop={false}
              style={{ width: 220, height: 220 }}
            />
          </View>

          {/* Tips / next steps */}
          <View style={{ marginTop: 12 }}>
            <Text
              style={{
                fontSize: 13,
                color: isDark ? '#cbd5e1' : '#4b5563',
              }}>
              You can always edit or delete your post from your profile.
            </Text>
          </View>

          {/* Actions */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              marginTop: 14,
            }}>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.9}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 10,
                backgroundColor: primary,
              }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
