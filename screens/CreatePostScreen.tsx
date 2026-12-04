import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useColorScheme,
  Modal,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Steps
import StepTypeCategory from './createPostSteps/StepTypeCategory';
import StepLocationCity from './createPostSteps/StepLocationCity';
import StepDetails from './createPostSteps/StepDetails';
import StepPhotos from './createPostSteps/StepPhotos';
import StepContactReview from './createPostSteps/StepContactReview';
import SuccessModal from 'components/SuccessModal';

export type PostType = 'Lost' | 'Found';
export type ContactInfo = { phone?: string; facebook?: string; instagram?: string };
export type FormState = {
  type?: PostType;
  category?: string;
  city?: string;
  location?: string;
  date?: Date | null;
  title: string;
  description: string;
  images: string[]; // local URIs
  contact: ContactInfo;
  rewardOffered?: boolean;
};

export default function CreatePostScreen() {
  const navigation = useNavigation<any>();
  const isDark = useColorScheme() === 'dark';

  const [step, setStep] = useState(0);
  const totalSteps = 5;
  const [submitting, setSubmitting] = useState(false);
  const [successVisible, setSuccessVisible] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>({
    type: undefined,
    title: '',
    description: '',
    images: [],
    contact: {},
    rewardOffered: false,
  });

  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<'back' | 'close' | null>(null);

  // Load user ID from AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem('userId').then((id) => {
      setUserId(id);
    });
  }, []);

  const primary = form.type === 'Found' ? '#f97316' : '#3b82f6';
  const cardBg = isDark ? '#181c21' : '#ffffff';
  const pageBg = isDark ? '#0b0c0d' : '#f3f4f6';

  const paperTheme = {
    colors: {
      primary,
      text: isDark ? '#e5e7eb' : '#111827',
      onSurface: isDark ? '#e5e7eb' : '#111827',
      placeholder: isDark ? '#9ca3af' : '#6b7280',
      background: 'transparent',
    },
  };

  const canNext = useMemo(() => {
    if (step === 0) return !!(form.type && form.category);
    if (step === 1) return !!(form.city && form.location?.trim().length);
    if (step === 2) return form.title.trim().length >= 3 && form.description.trim().length >= 10;
    if (step === 3) return form.images.length >= 1;
    if (step === 4)
      return !!(form.contact.phone || form.contact.facebook || form.contact.instagram);
    return true;
  }, [step, form]);

  const slide = useRef(new Animated.Value(0)).current;
  const bump = () => {
    slide.setValue(0.04);
    Animated.spring(slide, {
      toValue: 0,
      useNativeDriver: true,
      friction: 5,
      tension: 80,
    }).start();
  };

  const hasProgress = useMemo(() => {
    if (step > 0) return true;
    if (form.type || form.category || form.city || form.location) return true;
    if (form.title || form.description) return true;
    if (form.images.length > 0) return true;
    if (form.contact.phone || form.contact.facebook || form.contact.instagram) return true;
    if (form.rewardOffered) return true;
    return false;
  }, [step, form]);

  const triggerExit = (kind: 'back' | 'close') => {
    if (hasProgress) {
      setPendingAction(kind);
      setShowExitConfirm(true);
    } else {
      kind === 'back'
        ? step === 0
          ? navigation.goBack()
          : setStep((s) => Math.max(0, s - 1))
        : navigation.goBack();
      bump();
    }
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    navigation.goBack();
    setPendingAction(null);
  };

  const cancelExit = () => {
    setShowExitConfirm(false);
    setPendingAction(null);
  };

  const goNext = async () => {
    if (!canNext) return;

    if (step < totalSteps - 1) {
      setStep((s) => s + 1);
      bump();
      return;
    }

    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      Alert.alert('Error', 'User not found. Please log in.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();

      // Exact backend field names
      formData.append('user', userId);
      formData.append('type', form.type!);
      formData.append('category', form.category || '');
      formData.append('city', form.city || '');
      formData.append('location', form.location || '');
      if (form.date) formData.append('date', form.date.toISOString());
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('reward_offered', form.rewardOffered ? 'true' : 'false');
      formData.append('status', 'open'); // must be 'open' or 'closed'

      // Contact fields
      formData.append('contact_phone', form.contact.phone || '');
      formData.append('contact_facebook', form.contact.facebook || '');
      formData.append('contact_instagram', form.contact.instagram || '');

      // Append images
      form.images.forEach((uri, idx) => {
        const filename = uri.split('/').pop()!;
        formData.append('images', { uri, name: filename, type: 'image/jpeg' } as any);
      });
      const res = await fetch('http://192.168.100.102:8000/api/posts/', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to create post');
      }

      setSuccessVisible(true);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Header & Footer ---
  const Header = () => (
    <View className="px-4 pb-2 pt-6">
      <View className="mb-3 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => {
            if (step > 0) {
              setStep((s) => Math.max(0, s - 1));
              bump();
            } else {
              triggerExit('back');
            }
          }}
          className="p-2"
          activeOpacity={0.8}>
          <Ionicons
            name="chevron-back"
            size={26}
            color={step === 0 ? (isDark ? '#4b5563' : '#9ca3af') : primary}
          />
        </TouchableOpacity>
        <Text className="text-base font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
          Create Post
        </Text>
        <TouchableOpacity onPress={() => triggerExit('close')} className="p-2" activeOpacity={0.8}>
          <Ionicons name="close" size={22} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Step indicators */}
      <View className="mb-2 flex-row items-center justify-center">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const active = i === step;
          return (
            <View
              key={i}
              className="mx-1 h-2 rounded-full"
              style={{
                width: active ? 26 : 10,
                backgroundColor: active ? primary : isDark ? '#334155' : '#e5e7eb',
                opacity: active ? 1 : 0.6,
              }}
            />
          );
        })}
      </View>

      <View
        className="h-2 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: isDark ? '#1f2937' : '#e5e7eb' }}>
        <View
          className="h-2 rounded-full"
          style={{ width: `${((step + 1) / totalSteps) * 100}%`, backgroundColor: primary }}
        />
      </View>
    </View>
  );

  const Footer = () => (
    <View className="px-4 pb-6 pt-3">
      <TouchableOpacity
        onPress={goNext}
        disabled={!canNext || submitting}
        className="rounded-2xl shadow-lg"
        activeOpacity={0.9}
        style={{ backgroundColor: !canNext || submitting ? '#9ca3af' : primary }}>
        <View className="flex-row items-center justify-center py-4">
          <Ionicons
            name={step === totalSteps - 1 ? 'paper-plane' : 'arrow-forward'}
            size={18}
            color="#fff"
            style={{ marginRight: 6 }}
          />
          <Text className="font-bold text-white">
            {step === totalSteps - 1 ? (submitting ? 'Submitting…' : 'Submit') : 'Next'}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: pageBg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Header />
        <Animated.View
          style={{
            transform: [
              {
                translateX: slide.interpolate({ inputRange: [-1, 0, 1], outputRange: [-8, 0, 8] }),
              },
            ],
            flex: 1,
          }}>
          <ScrollView
            className="mt-2"
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 140 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {step === 0 && (
              <StepTypeCategory
                primary={primary}
                cardBg={cardBg}
                form={form}
                setForm={setForm}
                paperTheme={paperTheme}
              />
            )}
            {step === 1 && (
              <StepLocationCity
                primary={primary}
                cardBg={cardBg}
                form={form}
                setForm={setForm}
                paperTheme={paperTheme}
              />
            )}
            {step === 2 && (
              <StepDetails
                primary={primary}
                cardBg={cardBg}
                form={form}
                setForm={setForm}
                paperTheme={paperTheme}
              />
            )}
            {step === 3 && (
              <StepPhotos primary={primary} cardBg={cardBg} form={form} setForm={setForm} />
            )}
            {step === 4 && (
              <StepContactReview
                primary={primary}
                cardBg={cardBg}
                form={form}
                setForm={setForm}
                paperTheme={paperTheme}
              />
            )}
          </ScrollView>
        </Animated.View>
        <Footer />
      </KeyboardAvoidingView>

      {/* Exit confirm modal */}
      <Modal visible={showExitConfirm} transparent animationType="fade" onRequestClose={cancelExit}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <View
            style={{
              width: '86%',
              borderRadius: 18,
              padding: 18,
              backgroundColor: isDark ? '#111315' : '#ffffff',
            }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: isDark ? '#fff' : '#111827' }}>
              Leave without saving?
            </Text>
            <Text style={{ marginTop: 8, fontSize: 14, color: isDark ? '#cbd5e1' : '#4b5563' }}>
              You’ve started creating a post. If you leave now, your progress will be lost.
            </Text>

            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 }}>
              <TouchableOpacity
                onPress={cancelExit}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  marginRight: 8,
                  borderRadius: 10,
                  backgroundColor: isDark ? '#1f2937' : '#f3f4f6',
                }}>
                <Text style={{ color: isDark ? '#e5e7eb' : '#111827', fontWeight: '600' }}>
                  Stay
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmExit}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  backgroundColor: '#ef4444',
                }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success modal */}
      <SuccessModal
        visible={successVisible}
        onClose={() => {
          setSuccessVisible(false);
          navigation.goBack();
        }}
        type={form.type || 'Lost'}
        primary={primary}
      />
    </SafeAreaView>
  );
}
