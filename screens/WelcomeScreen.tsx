import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  useColorScheme,
  Alert,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { PaperProvider, DefaultTheme, MD3DarkTheme, Menu } from 'react-native-paper';
import LottieView from 'lottie-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- CONFIG ---
// Physical device -> your LAN IP (Django must run: python manage.py runserver 192.168.100.102:8000)
const API_URL = 'http://192.168.100.102:8000';

// Fetch with timeout
const fetchJson = async (url, opts = {}, timeoutMs = 5000) => {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(t);
  }
};

const themeLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#f97316',
    secondary: '#0ea5e9',
    background: '#ffffff',
    text: '#1f2937',
  },
};
const themeDark = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#fb923c',
    secondary: '#38bdf8',
    background: '#1e1e1e',
    text: '#f3f4f6',
  },
};

export default function WelcomeScreen() {
  const navigation = useNavigation();
  const colorMode = useColorScheme();
  const theme = useMemo(() => (colorMode === 'dark' ? themeDark : themeLight), [colorMode]);

  const [language, setLanguage] = useState('English');
  const [menuVisible, setMenuVisible] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);

  const [deviceId, setDeviceId] = useState('');
  const [deviceBrand, setDeviceBrand] = useState('');
  const [hasAccount, setHasAccount] = useState(false);

  // ---- Keyboard freeze (no app.json/Manifest) ----
  // Counter-resize trick: when Android shrinks the window (adjustResize),
  // we shift the whole screen down by the same height so nothing moves up.
  const [kbOffset, setKbOffset] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android') return; // iOS doesn’t push by default if we don’t use KAV
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKbOffset(e.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKbOffset(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // ---- First-run gating: skip this screen if language already chosen ----
  useEffect(() => {
    (async () => {
      const savedLang = await AsyncStorage.getItem('appLanguage');
      if (savedLang) {
        // Language already set → skip welcome
        // @ts-ignore
        navigation.reset({ index: 0, routes: [{ name: 'Browse' }] });
        return;
      }

      // Otherwise, proceed normal init
      try {
        const id = await DeviceInfo.getUniqueId();
        const brand = DeviceInfo.getBrand();
        setDeviceId(id);
        setDeviceBrand(brand);

        const savedName = await AsyncStorage.getItem('fullName');
        if (savedName) setFullName(savedName);

        // Lookup: if user exists, lock the input and prefill name
        try {
          const res = await fetchJson(
            `${API_URL}/api/users/lookup/?device_id=${encodeURIComponent(id)}&device_brand=${encodeURIComponent(brand)}`,
            { method: 'GET' },
            4000
          );
          if (res?.ok) {
            const data = await res.json();
            if (data.found && data.user) {
              setHasAccount(true);
              if (data.user.full_name) {
                setFullName(data.user.full_name);
                await AsyncStorage.setItem('fullName', data.user.full_name);
              }
              await AsyncStorage.setItem('userId', String(data.user.id));
              if (data.user.api_key) {
                await AsyncStorage.setItem('apiKey', String(data.user.api_key));
              }
            }
          }
        } catch {
          // ignore initial lookup errors
        }
      } catch (err) {
        console.warn('Init error', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [navigation]);

  const handleContinue = async () => {
    // If user already exists, allow continue even if name not editable
    if (!hasAccount && !fullName.trim()) return;

    try {
      setLoading(true);
      // Save language so this screen won’t show next time
      await AsyncStorage.setItem('appLanguage', language);

      const res = await fetchJson(
        `${API_URL}/api/users/register/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            device_id: deviceId,
            device_brand: deviceBrand,
            full_name: hasAccount ? fullName || '' : fullName.trim(),
          }),
        },
        6000
      );

      if (!res || !res.ok) {
        const text = (await res?.text?.()) || 'No response';
        throw new Error(`${res?.status || 'ERR'}: ${text}`);
      }
      const data = await res.json();
      const user = data.user || data;

      await AsyncStorage.setItem('userId', String(user.id));
      if (user.api_key) await AsyncStorage.setItem('apiKey', String(user.api_key));
      await AsyncStorage.setItem('fullName', fullName || '');

      // Go to app
      // @ts-ignore
      navigation.reset({ index: 0, routes: [{ name: 'Browse' }] });
    } catch (e) {
      console.warn(e);
      Alert.alert(
        'Error',
        [
          'Could not continue. Check your Wi‑Fi IP / server and try again.',
          '',
          `App is calling: ${API_URL}`,
          'Django: python manage.py runserver 192.168.100.102:8000',
        ].join('\n')
      );
    } finally {
      setLoading(false);
    }
  };

  const isContinueDisabled = loading || (!hasAccount && !fullName.trim());

  if (loading) {
    return (
      <PaperProvider theme={theme}>
        <SafeAreaView
          className="flex-1 items-center justify-center"
          style={{ backgroundColor: theme.colors.background }}>
          <LottieView
            source={require('../assets/lotties/loading.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />
          <Text style={{ marginTop: 12, color: theme.colors.text }}>Preparing…</Text>
        </SafeAreaView>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: theme.colors.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} // iOS needs padding
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          }}
          keyboardShouldPersistTaps="handled">
          {/* Decorative (unchanged) */}
          <View className="absolute left-0 top-0 -ml-10 -mt-10 h-40 w-40 rounded-full bg-orange-300 opacity-30 dark:bg-orange-400" />
          <View className="absolute bottom-0 right-0 mb-[-40px] mr-[-40px] h-32 w-32 rounded-full bg-sky-300 opacity-20 dark:bg-sky-600" />

          <LottieView
            source={require('../assets/lotties/Searching.json')}
            autoPlay
            loop
            style={{ width: 200, height: 200 }}
          />

          <Text className="mb-2 text-3xl font-bold" style={{ color: theme.colors.text }}>
            Welcome to Lost &amp; Found
          </Text>
          <Text className="mb-6 text-center text-lg" style={{ color: theme.colors.text }}>
            Helping people recover what matters.
          </Text>

          {/* Language selector (unchanged) */}
          <View className="mb-4 mt-2 w-full items-center">
            <Menu
              visible={menuVisible}
              onDismiss={() => setMenuVisible(false)}
              anchor={
                <TouchableOpacity
                  onPress={() => setMenuVisible(true)}
                  className="rounded-full px-5 py-2"
                  style={{ backgroundColor: theme.colors.secondary }}>
                  <Text className="text-xl font-medium text-white">{language}</Text>
                </TouchableOpacity>
              }>
              {['English', 'Français', 'العربية', 'Derja'].map((lang) => (
                <Menu.Item
                  key={lang}
                  onPress={async () => {
                    setLanguage(lang);
                    setMenuVisible(false);
                  }}
                  title={lang}
                />
              ))}
            </Menu>
          </View>

          {/* Full name input */}
          <View className="w-full px-4">
            <Text className="mb-2" style={{ color: theme.colors.text }}>
              Your full name
            </Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              editable={!hasAccount} // 🔒 disable if account exists
              selectTextOnFocus={!hasAccount}
              placeholder="Enter your full name"
              placeholderTextColor="#9CA3AF"
              style={{
                width: '100%',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#e5e7eb',
                paddingHorizontal: 14,
                paddingVertical: 12,
                color: theme.colors.text,
                backgroundColor: colorMode === 'dark' ? '#111827' : '#fff',
                opacity: hasAccount ? 0.7 : 1,
              }}
              autoCapitalize="words"
              returnKeyType="done"
            />
            {hasAccount ? (
              <Text style={{ marginTop: 6, color: theme.colors.text, opacity: 0.7 }}>
                Account found — name locked, you can change it later in your profile.
              </Text>
            ) : null}
          </View>

          {/* Continue (unchanged visuals) */}
          <TouchableOpacity
            onPress={handleContinue}
            disabled={isContinueDisabled}
            style={{
              marginTop: 40,
              backgroundColor: theme.colors.primary,
              opacity: isContinueDisabled ? 0.6 : 1,
              width: '80%',
              borderRadius: 9999,
              paddingVertical: 16,
            }}>
            <Text className="text-center text-lg font-semibold text-white">
              {loading ? 'Please wait…' : 'Continue'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </PaperProvider>
  );
}
