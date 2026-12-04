import React, { useState, useEffect, useRef, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Modal from 'react-native-modal';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native-paper';

interface ContactInfo {
  phone?: string;
  facebook?: string;
  instagram?: string;
}

interface EditPostModalProps {
  visible: boolean;
  initialTitle: string;
  initialDescription: string;
  initialContact: ContactInfo;
  onSave: (data: { title: string; description: string; contact: ContactInfo }) => void;
  onClose: () => void;
}

const FloatingInput = memo(
  ({
    icon,
    label,
    value,
    onChangeText,
    multiline,
    keyboardType,
    error,
    maxLength,
  }: {
    icon: any;
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    multiline?: boolean;
    keyboardType?: any;
    error?: string;
    maxLength?: number;
  }) => {
    const isDark = useColorScheme() === 'dark';
    const [isFocused, setIsFocused] = useState(false);

    return (
      <View className="mb-3">
        <TextInput
          mode="outlined"
          label={label}
          value={value}
          onChangeText={onChangeText}
          multiline={multiline}
          keyboardType={keyboardType}
          maxLength={maxLength}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          textColor={isDark ? '#fff' : '#111827'}
          style={{
            minHeight: 52,
            backgroundColor: isDark ? '#18181b' : '#f9fafb',
          }}
          outlineStyle={{
            borderWidth: 1.5,
            borderRadius: 14,
            borderColor: isFocused ? '#2563eb' : error ? '#dc2626' : isDark ? '#3f3f46' : '#d1d5db',
          }}
          theme={{
            colors: {
              primary: '#2563eb',
              placeholder: isDark ? '#a1a1aa' : '#6b7280',
              error: '#dc2626',
            },
            roundness: 14,
          }}
          left={
            <TextInput.Icon
              icon={() => (
                <Ionicons
                  name={icon}
                  size={20}
                  color={error ? '#dc2626' : isFocused ? '#2563eb' : isDark ? '#a1a1aa' : '#6b7280'}
                />
              )}
            />
          }
          error={!!error}
        />
        {error ? <Text className="ml-1 mt-1 text-xs text-red-500">{error}</Text> : null}
      </View>
    );
  }
);

export default function EditPostModal({
  visible,
  initialTitle,
  initialDescription,
  initialContact,
  onSave,
  onClose,
}: EditPostModalProps) {
  const isDark = useColorScheme() === 'dark';
  const primaryColor = '#2563eb';

  const [title, setTitle] = useState(initialTitle || '');
  const [description, setDescription] = useState(initialDescription || '');
  const [contact, setContact] = useState({
    phone: initialContact.phone || '',
    facebook: initialContact.facebook || '',
    instagram: initialContact.instagram || '',
  });
  const [errors, setErrors] = useState({
    title: '',
    description: '',
    contact: '',
    phone: '',
  });
  const [canSave, setCanSave] = useState(false);

  useEffect(() => {
    setTitle(initialTitle || '');
    setDescription(initialDescription || '');
    setContact({
      phone: initialContact.phone || '',
      facebook: initialContact.facebook || '',
      instagram: initialContact.instagram || '',
    });
    setErrors({ title: '', description: '', contact: '', phone: '' });
  }, [initialTitle, initialDescription, initialContact]);

  useEffect(() => {
    const newErrors = { title: '', description: '', contact: '', phone: '' };

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedPhone = contact.phone.trim();
    const trimmedFacebook = contact.facebook.trim();
    const trimmedInstagram = contact.instagram.trim();

    if (trimmedTitle.length < 3) newErrors.title = 'Title must be at least 3 characters';
    else if (trimmedTitle.length > 120) newErrors.title = 'Title cannot exceed 120 characters';

    if (trimmedPhone.length !== 8) newErrors.phone = 'Phone number must be 8 digits';

    if (trimmedDescription.length < 10)
      newErrors.description = 'Description must be at least 10 characters';
    else if (trimmedDescription.length > 1000)
      newErrors.description = 'Description cannot exceed 1000 characters';

    if (!trimmedPhone && !trimmedFacebook && !trimmedInstagram) {
      newErrors.contact = 'At least one contact field is required';
    }

    setErrors(newErrors);

    const hasChanges =
      trimmedTitle !== (initialTitle || '').trim() ||
      trimmedDescription !== (initialDescription || '').trim() ||
      trimmedPhone !== (initialContact.phone || '').trim() ||
      trimmedFacebook !== (initialContact.facebook || '').trim() ||
      trimmedInstagram !== (initialContact.instagram || '').trim();

    setCanSave(hasChanges && !newErrors.title && !newErrors.description && !newErrors.contact);
  }, [title, description, contact, initialTitle, initialDescription, initialContact]);

  const handleSave = () => {
    if (!canSave) return;
    Keyboard.dismiss();
    requestAnimationFrame(() => {
      onSave({
        title: title.trim(),
        description: description.trim(),
        contact: {
          phone: contact.phone.trim(),
          facebook: contact.facebook.trim(),
          instagram: contact.instagram.trim(),
        },
      });
      onClose();
    });
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      animationIn="fadeInUp"
      animationOut="fadeOutDown"
      animationInTiming={500}
      animationOutTiming={400}
      backdropOpacity={0.35}
      avoidKeyboard={true}
      className="m-4"
      useNativeDriver>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-center">
        <View
          className={`rounded-3xl p-6 shadow-xl ${
            isDark ? 'bg-gray-900' : 'bg-white'
          } overflow-hidden`}>
          {/* Decorative shapes */}
          <View className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-blue-600 opacity-20" />
          <View className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-blue-400 opacity-20" />

          <Text
            className={`text-center text-xl font-extrabold ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
            Edit Post
          </Text>
          <View
            className="mx-auto my-3 h-1.5 w-24 rounded-full"
            style={{ backgroundColor: primaryColor }}
          />

          {/* Inputs */}
          <ScrollView
            className="mt-2 max-h-[400px]"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <FloatingInput
              icon="text-outline"
              label="Title"
              value={title}
              onChangeText={setTitle}
              error={errors.title}
              maxLength={120}
            />
            <FloatingInput
              icon="document-text-outline"
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
              error={errors.description}
              maxLength={1000}
            />
            <FloatingInput
              icon="call-outline"
              label="Phone"
              value={contact.phone}
              onChangeText={(t) => setContact({ ...contact, phone: t })}
              keyboardType="phone-pad"
              maxLength={8}
              error={errors.phone}
            />
            <FloatingInput
              icon="logo-facebook"
              label="Facebook"
              value={contact.facebook}
              onChangeText={(t) => setContact({ ...contact, facebook: t })}
              maxLength={255}
            />
            <FloatingInput
              icon="logo-instagram"
              label="Instagram"
              value={contact.instagram}
              onChangeText={(t) => setContact({ ...contact, instagram: t })}
              maxLength={64}
            />
          </ScrollView>

          {/* Buttons */}
          <View className="mt-5 flex-row justify-end gap-3">
            <TouchableOpacity
              onPress={onClose}
              className={`flex-row items-center rounded-xl px-4 py-3 ${
                isDark ? 'bg-zinc-800' : 'bg-gray-100'
              }`}>
              <Ionicons
                name="close-circle-outline"
                size={20}
                color={isDark ? '#e5e7eb' : '#111827'}
              />
              <Text className={`ml-1.5 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className={`flex-row items-center rounded-xl px-4 py-3 ${
                canSave ? 'bg-blue-600' : 'bg-gray-400'
              }`}
              disabled={!canSave}>
              <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
              <Text className="ml-1.5 font-semibold text-white">Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
