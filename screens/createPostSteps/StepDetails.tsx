import React from 'react';
import { View, Text, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native-paper';
import type { FormState } from '../CreatePostScreen';

export default React.memo(function StepDetails({
  primary,
  cardBg,
  form,
  setForm,
  paperTheme,
}: {
  primary: string;
  cardBg: string;
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  paperTheme: any;
}) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="mx-4 mt-6">
      <View
        className="mb-6 flex-row items-center justify-between rounded-3xl p-5"
        style={{ backgroundColor: isDark ? '#181c21' : '#eaeef3' }}>
        <View className="w-[72%]">
          <Text className="text-2xl font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            Add details
          </Text>
          <Text className="mt-1 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Clear title & description help match items faster.
          </Text>
        </View>
        <Ionicons name="create-outline" size={36} color={primary} />
      </View>

      <View className="rounded-2xl p-5" style={{ backgroundColor: cardBg }}>
        <TextInput
          mode="flat"
          label="Title"
          value={form.title}
          onChangeText={(v) => setForm((p) => ({ ...p, title: v }))}
          style={{ backgroundColor: 'transparent', marginBottom: 20 }}
          theme={paperTheme}
          left={
            <TextInput.Icon
              icon={() => <Ionicons name="pricetag-outline" size={18} color="#9ca3af" />}
            />
          }
          blurOnSubmit={false}
        />
        <TextInput
          mode="flat"
          label="Description"
          value={form.description}
          onChangeText={(v) => setForm((p) => ({ ...p, description: v }))}
          style={{ backgroundColor: 'transparent', minHeight: 100, marginBottom: 16 }}
          theme={paperTheme}
          multiline
          left={
            <TextInput.Icon
              icon={() => <Ionicons name="document-text-outline" size={18} color="#9ca3af" />}
            />
          }
          blurOnSubmit={false}
        />
        <Text className="mt-3 text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
          Tip: brand, color, unique marks, where/when it was lost/found.
        </Text>
      </View>
    </View>
  );
});
