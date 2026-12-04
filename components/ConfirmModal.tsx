import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  loadingDelete?: boolean; // Optional prop to show loading state
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  visible,
  title,
  message,
  onConfirm,
  loadingDelete,
  onCancel,
}: ConfirmModalProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}>
        <View
          className="rounded-xl p-5"
          style={{ width: '86%', backgroundColor: isDark ? '#111315' : '#ffffff' }}>
          <Text className="text-lg font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            {title}
          </Text>
          <Text className="mt-2 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            {message}
          </Text>

          <View className="mt-4 flex-row justify-end gap-4 space-x-3">
            <TouchableOpacity
              onPress={onCancel}
              className="rounded-md px-4 py-2"
              style={{ backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }}>
              <Text className="font-semibold" style={{ color: isDark ? '#e5e7eb' : '#111827' }}>
                Cancel
              </Text>
            </TouchableOpacity>
            {loadingDelete ? (
              <TouchableOpacity className="rounded-md bg-red-500 px-4 py-2">
                <ActivityIndicator size="small" color="#dc2626" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={onConfirm} className="rounded-md bg-red-500 px-4 py-2">
                <Text className="font-bold text-white">Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
