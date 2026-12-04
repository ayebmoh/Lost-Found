import React from 'react';
import { View, Text, useColorScheme, Modal, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native-paper';
import { Video } from 'expo-av';
import type { FormState } from '../CreatePostScreen';

function HelpModal({
  visible,
  onClose,
  title,
  tipLines,
  videoSource,
  imageSource,
  primary,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  tipLines: string[];
  videoSource?: any; // e.g. require('...')
  imageSource?: any; // e.g. require('...')
  primary: string;
}) {
  const [playing, setPlaying] = React.useState(false);
  const videoRef = React.useRef<Video | null>(null);

  React.useEffect(() => {
    if (!visible) setPlaying(false);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.45)',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: '88%',
            borderRadius: 18,
            padding: 16,
            backgroundColor: '#fff',
          }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name="help-buoy-outline" size={20} color={primary} />
            <Text style={{ marginLeft: 8, fontSize: 16, fontWeight: '800', color: '#111827' }}>
              {title}
            </Text>
          </View>

          {tipLines.map((t, i) => (
            <Text key={i} style={{ color: '#374151', marginBottom: 6, fontSize: 13 }}>
              • {t}
            </Text>
          ))}

          {!!videoSource && (
            <View style={{ marginTop: 10, borderRadius: 12, overflow: 'hidden' }}>
              <View style={{ position: 'relative', width: '100%', height: 180 }}>
                <Video
                  ref={(r) => (videoRef.current = r)}
                  source={videoSource}
                  style={{ width: '100%', height: 180 }}
                  resizeMode="cover"
                  shouldPlay={playing}
                  isLooping
                  // Show native controls only after play starts (cleaner)
                  useNativeControls={playing}
                />
                {!playing && (
                  <TouchableOpacity
                    onPress={async () => {
                      setPlaying(true);
                      try {
                        await videoRef.current?.playAsync();
                      } catch {}
                    }}
                    activeOpacity={0.9}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: [{ translateX: -28 }, { translateY: -28 }],
                      backgroundColor: 'rgba(0,0,0,0.55)',
                      borderRadius: 56,
                      width: 56,
                      height: 56,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Ionicons name="play" size={32} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {!!imageSource && (
            <View style={{ marginTop: 12 }}>
              <View style={{ borderRadius: 12, overflow: 'hidden' }}>
                <Image
                  source={imageSource}
                  style={{ width: '100%', height: 180 }}
                  resizeMode="cover"
                />
              </View>
            </View>
          )}

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14 }}>
            <TouchableOpacity
              onPress={onClose}
              activeOpacity={0.9}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 10,
                backgroundColor: primary,
              }}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Got it</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default React.memo(function StepContactReview({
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

  const [showFbHelp, setShowFbHelp] = React.useState(false);
  const [showIgHelp, setShowIgHelp] = React.useState(false);

  // Ensure focused label uses the step color; keep unfocused label readable
  const inputTheme = React.useMemo(
    () => ({
      ...paperTheme,
      colors: {
        ...paperTheme?.colors,
        primary, // focused label/icon color
        placeholder: isDark ? '#d1d5db' : '#6b7280', // unfocused label
        onSurface: isDark ? '#e5e7eb' : '#111827', // base label/input text
        text: isDark ? '#e5e7eb' : '#111827', // RN Paper older prop
      },
    }),
    [paperTheme, primary, isDark]
  );

  return (
    <View className="mx-4 mt-6">
      <View
        className="mb-6 flex-row items-center justify-between rounded-3xl p-5"
        style={{ backgroundColor: isDark ? '#181c21' : '#eaeef3' }}>
        <View className="w-[72%]">
          <Text className="text-2xl font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            Contact & review
          </Text>
          <Text className="mt-1 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Share how people can reach you.
          </Text>
        </View>
        <Ionicons name="call-outline" size={36} color={primary} />
      </View>

      <View className="rounded-2xl p-5" style={{ backgroundColor: cardBg }}>
        {/* Phone */}
        <TextInput
          mode="flat"
          label="Phone (recommended)"
          value={form.contact.phone ?? ''}
          onChangeText={(v) => setForm((p) => ({ ...p, contact: { ...p.contact, phone: v } }))}
          style={{ backgroundColor: 'transparent', marginBottom: 20 }}
          theme={inputTheme}
          maxLength={8}
          keyboardType="phone-pad"
          left={
            <TextInput.Icon
              icon={() => <Ionicons name="call-outline" size={18} color="#9ca3af" />}
            />
          }
          underlineColor="transparent"
          activeUnderlineColor={paperTheme?.colors?.primary || primary}
          blurOnSubmit={false}
        />

        {/* Facebook with help icon */}
        <TextInput
          mode="flat"
          label="Facebook URL"
          value={form.contact.facebook ?? ''}
          onChangeText={(v) => setForm((p) => ({ ...p, contact: { ...p.contact, facebook: v } }))}
          style={{ backgroundColor: 'transparent', marginBottom: 20 }}
          theme={inputTheme}
          autoCapitalize="none"
          left={
            <TextInput.Icon
              icon={() => <Ionicons name="logo-facebook" size={18} color="#9ca3af" />}
            />
          }
          right={
            <TextInput.Icon
              onPress={() => setShowFbHelp(true)}
              icon={() => <Ionicons name="help-circle-outline" size={18} color={primary} />}
            />
          }
          underlineColor="transparent"
          activeUnderlineColor={paperTheme?.colors?.primary || primary}
          blurOnSubmit={false}
        />

        {/* Instagram with help icon */}
        <TextInput
          mode="flat"
          label="Instagram (handle or URL)"
          value={form.contact.instagram ?? ''}
          onChangeText={(v) => setForm((p) => ({ ...p, contact: { ...p.contact, instagram: v } }))}
          style={{ backgroundColor: 'transparent', marginBottom: 24 }}
          theme={inputTheme}
          autoCapitalize="none"
          left={
            <TextInput.Icon
              icon={() => <Ionicons name="logo-instagram" size={18} color="#9ca3af" />}
            />
          }
          right={
            <TextInput.Icon
              onPress={() => setShowIgHelp(true)}
              icon={() => <Ionicons name="help-circle-outline" size={18} color={primary} />}
            />
          }
          underlineColor="transparent"
          activeUnderlineColor={paperTheme?.colors?.primary || primary}
          blurOnSubmit={false}
        />

        {/* Review card */}
        <View
          className="rounded-2xl p-4"
          style={{ backgroundColor: isDark ? '#161a1d' : '#f9fafb' }}>
          <Text
            className="mb-1 text-xs font-semibold"
            style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Quick review
          </Text>
          <Text className="text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
            {form.type || 'Type?'} · {form.category || 'No category'} · {form.city || 'No city'} ·{' '}
            {form.location || 'No location'}
          </Text>
          {form.type === 'Lost' && (
            <Text className="mt-1 text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
              Reward offered: {form.rewardOffered ? 'Yes' : 'No'}
            </Text>
          )}
          <Text
            className="mt-2 text-base font-extrabold"
            style={{ color: isDark ? '#fff' : '#111827' }}>
            {form.title || 'Untitled'}
          </Text>
          <Text
            className="text-sm"
            numberOfLines={3}
            style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            {form.description || 'No description'}
          </Text>
          <Text className="mt-1 text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
            Images: {form.images.length}
          </Text>
        </View>
      </View>

      {/* Help modals */}
      <HelpModal
        visible={showFbHelp}
        onClose={() => setShowFbHelp(false)}
        title="How to copy your Facebook profile URL"
        tipLines={[
          'Open your Facebook profile page.',
          'Tap the three dots ••• and choose “Copy link”.',
          'Paste the link here (it should start with https://facebook.com/…)',
        ]}
        videoSource={require('../../assets/help/help_fb.mp4')} // replace with your file
        imageSource={require('../../assets/help/help_fb.png')} // replace with your file (optional)
        primary={primary}
      />
      <HelpModal
        visible={showIgHelp}
        onClose={() => setShowIgHelp(false)}
        title="How to share your Instagram"
        tipLines={[
          'Open your Instagram profile.',
          'Tap the menu ••• and choose “Copy profile URL”, or just type your @handle.',
          'Paste the link here (https://instagram.com/yourname) or type @yourname.',
        ]}
        videoSource={require('../../assets/help/help_fb.mp4')} // replace with your file
        imageSource={require('../../assets/help/help_fb.png')} // replace with your file (optional)
        primary={primary}
      />
    </View>
  );
});
