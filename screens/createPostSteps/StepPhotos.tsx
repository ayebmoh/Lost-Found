import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import type { FormState } from '../CreatePostScreen';

export default React.memo(function StepPhotos({
  primary,
  cardBg,
  form,
  setForm,
}: {
  primary: string;
  cardBg: string;
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
}) {
  const isDark = useColorScheme() === 'dark';
  const width = Dimensions.get('window').width;

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo library access to add images.');
      return;
    }

    // Runtime detection to support both old and new APIs:
    const supportsNewAPI = (ImagePicker as any).MediaType?.Images != null;

    const common = {
      selectionLimit: 8,
      allowsMultipleSelection: true,
      quality: 0.85,
    };

    const opts = supportsNewAPI
      ? {
          ...common,
          // NEW API expects an array of MediaType
          mediaTypes: [(ImagePicker as any).MediaType.Images],
        }
      : {
          ...common,
          // OLD API (deprecated but still present on your SDK)
          mediaTypes: (ImagePicker as any).MediaTypeOptions.Images,
        };

    const result = await ImagePicker.launchImageLibraryAsync(opts as any);

    if (!result.canceled) {
      const uris = (result as any).assets?.map((a: any) => a.uri) ?? [];
      setForm((p) => ({ ...p, images: [...p.images, ...uris].slice(0, 8) }));
    }
  };

  const removeImage = (uri: string) =>
    setForm((p) => ({ ...p, images: p.images.filter((u) => u !== uri) }));

  return (
    <View className="mx-4 mt-6">
      <View
        className="mb-6 flex-row items-center justify-between rounded-3xl p-5"
        style={{ backgroundColor: isDark ? '#181c21' : '#eaeef3' }}>
        <View className="w-[72%]">
          <Text className="text-2xl font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            Add photos
          </Text>
          <Text className="mt-1 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Images make recognition easier.
          </Text>
        </View>
        <Ionicons name="image-outline" size={36} color={primary} />
      </View>

      <View className="rounded-2xl p-4" style={{ backgroundColor: cardBg }}>
        <View className="mb-3 flex-row flex-wrap">
          {form.images.map((uri) => (
            <View key={uri} className="mb-2 mr-2">
              <Image
                source={{ uri }}
                style={{
                  width: (width - 40 - 10) / 3,
                  height: (width - 40 - 10) / 3,
                  borderRadius: 12,
                }}
              />
              <TouchableOpacity
                onPress={() => removeImage(uri)}
                className="absolute right-1 top-1 rounded-full bg-black/65 p-1">
                <Ionicons name="close" size={14} color="#fff" />
              </TouchableOpacity>
            </View>
          ))}

          {form.images.length < 8 && (
            <TouchableOpacity
              onPress={pickImages}
              activeOpacity={0.85}
              className="mb-2 mr-2 items-center justify-center rounded-2xl border border-dashed"
              style={{
                width: (width - 40 - 10) / 3,
                height: (width - 40 - 10) / 3,
                borderColor: isDark ? '#3f3f46' : '#cbd5e1',
              }}>
              <Ionicons name="add" size={28} color={primary} />
              <Text className="mt-1 text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                Add
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <Text className="text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
          Up to 8 photos. First is the cover.
        </Text>
      </View>
    </View>
  );
});
