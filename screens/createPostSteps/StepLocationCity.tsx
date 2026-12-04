import React from 'react';
import { View, Text, TouchableOpacity, Platform, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { TextInput } from 'react-native-paper';
import type { FormState } from '../CreatePostScreen';

// Alphabetically sorted cities with "Other" at the end
const CITIES = [
  'Ariana',
  'Beja',
  'Ben Arous',
  'Bizerte',
  'Djerba',
  'Douz',
  'El Jem',
  'Gabès',
  'Gafsa',
  'Houmt Souk',
  'Jendouba',
  'Kairouan',
  'Kasserine',
  'Kebili',
  'Kef',
  'Korba',
  'Manouba',
  'Mahdia',
  'Menzel Bourguiba',
  'Médenine',
  'Monastir',
  'Moknine',
  'Nabeul',
  'Sfax',
  'Siliana',
  'Sousse',
  'Tataouine',
  'Tozeur',
  'Tunis',
  'Zaghouan',
  'Other',
];

// Alphabetically sorted locations with "Other" at the end
const LOCATIONS = [
  'Bus Stop',
  'Cafeteria',
  'Café',
  'Classroom',
  'Garden',
  'Gym',
  'Lab',
  'Library',
  'Main Hall',
  'Parking Lot',
  'Roof',
  'Shop',
  'Stairs',
  'Street',
  'Toilet',
  'Other',
];

function Chip({
  label,
  icon,
  active,
  onPress,
  activeColor,
  isDark,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap | string;
  active: boolean;
  onPress: () => void;
  activeColor: string;
  isDark: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      className="mb-3 mr-3 flex-row items-center rounded-2xl px-4 py-3"
      style={{
        borderWidth: 2,
        borderColor: active ? activeColor : isDark ? activeColor : '#e5e7eb',
        backgroundColor: active ? activeColor : 'transparent',
      }}>
      <Ionicons
        name={icon as any}
        size={16}
        color={active ? '#fff' : isDark ? '#fff' : '#111827'}
        style={{ marginRight: 6 }}
      />
      <Text
        className="text-sm font-semibold"
        style={{ color: active ? '#fff' : isDark ? '#fff' : '#111827' }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const ItemList = React.memo(function ItemList({
  items,
  selected,
  onSelect,
  activeColor,
  isDark,
  icon,
}: {
  items: string[];
  selected?: string;
  onSelect: (v: string) => void;
  activeColor: string;
  isDark: boolean;
  icon: string;
}) {
  return (
    <View className="flex-row flex-wrap">
      {items.map((item) => (
        <Chip
          key={item}
          label={item}
          icon={icon}
          active={selected === item}
          onPress={() => onSelect(item)}
          activeColor={activeColor}
          isDark={isDark}
        />
      ))}
    </View>
  );
});

export default React.memo(function StepLocationCity({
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

  const [cityQ, setCityQ] = React.useState('');
  const [placeQ, setPlaceQ] = React.useState('');
  const dCityQ = React.useDeferredValue(cityQ);
  const dPlaceQ = React.useDeferredValue(placeQ);

  const cities = React.useMemo(() => {
    const q = dCityQ.trim().toLowerCase();
    return q ? CITIES.filter((c) => c.toLowerCase().includes(q)) : CITIES;
  }, [dCityQ]);

  const places = React.useMemo(() => {
    const q = dPlaceQ.trim().toLowerCase();
    return q ? LOCATIONS.filter((l) => l.toLowerCase().includes(q)) : LOCATIONS;
  }, [dPlaceQ]);

  const [showPicker, setShowPicker] = React.useState(false);

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: form.date ?? new Date(),
        onChange: (_e, d) => setForm((p) => ({ ...p, date: d || p.date })),
        mode: 'date',
        is24Hour: true,
      });
    } else {
      setShowPicker(true);
    }
  };

  return (
    <View className="mx-4 mt-6">
      <View
        className="mb-6 flex-row items-center justify-between rounded-3xl p-5"
        style={{ backgroundColor: isDark ? '#181c21' : '#eaeef3' }}>
        <View className="w-[72%]">
          <Text className="text-2xl font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            Where was it?
          </Text>
          <Text className="mt-1 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Pick city & place. Add a date if you know it.
          </Text>
        </View>
        <Ionicons name="location-outline" size={36} color={primary} />
      </View>

      <Text className="mb-2 text-base font-bold" style={{ color: isDark ? '#e5e7eb' : '#111827' }}>
        City
      </Text>

      {/* Search bar */}
      <View
        className="mb-5 rounded-2xl"
        style={{
          backgroundColor: isDark ? '#181c21' : '#ffffff',
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        }}>
        <TextInput
          mode="flat"
          value={cityQ}
          onChangeText={setCityQ}
          placeholder="Search city…"
          style={{ backgroundColor: 'transparent' }}
          theme={paperTheme}
          contentStyle={{ paddingVertical: 10 }}
          className="px-2"
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          left={
            <TextInput.Icon icon={() => <Ionicons name="search" size={18} color="#9ca3af" />} />
          }
          blurOnSubmit={false}
        />
      </View>

      <ItemList
        items={cities}
        selected={form.city}
        onSelect={(v) => setForm((p) => ({ ...p, city: v }))}
        activeColor={primary}
        isDark={isDark}
        icon="location-outline"
      />

      {/* Custom input for "Other" city */}
      {form.city === 'Other' && (
        <TextInput
          mode="outlined"
          value={form.customCity || ''}
          onChangeText={(text) => setForm((p) => ({ ...p, customCity: text }))}
          placeholder="Enter your city"
          style={{ marginTop: 8, backgroundColor: isDark ? '#181c21' : '#fff' }}
          theme={paperTheme}
        />
      )}

      <Text
        className="mb-2 mt-6 text-base font-bold"
        style={{ color: isDark ? '#e5e7eb' : '#111827' }}>
        Common places
      </Text>

      <View
        className="mb-5 rounded-2xl"
        style={{
          backgroundColor: isDark ? '#181c21' : '#ffffff',
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        }}>
        <TextInput
          mode="flat"
          value={placeQ}
          onChangeText={setPlaceQ}
          placeholder="Search place…"
          style={{ backgroundColor: 'transparent' }}
          theme={paperTheme}
          contentStyle={{ paddingVertical: 10 }}
          className="px-2"
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          left={
            <TextInput.Icon icon={() => <Ionicons name="search" size={18} color="#9ca3af" />} />
          }
          blurOnSubmit={false}
        />
      </View>

      <ItemList
        items={places}
        selected={form.location}
        onSelect={(v) => setForm((p) => ({ ...p, location: v }))}
        activeColor={primary}
        isDark={isDark}
        icon="pin-outline"
      />

      {/* Custom input for "Other" location */}
      {form.location === 'Other' && (
        <TextInput
          mode="outlined"
          value={form.customLocation || ''}
          onChangeText={(text) => setForm((p) => ({ ...p, customLocation: text }))}
          placeholder="Enter your place"
          style={{ marginTop: 8, backgroundColor: isDark ? '#181c21' : '#fff' }}
          theme={paperTheme}
        />
      )}

      {/* Date picker */}
      <View className="mt-4 rounded-2xl p-4" style={{ backgroundColor: cardBg }}>
        <TouchableOpacity
          onPress={openPicker}
          activeOpacity={0.9}
          className="flex-row items-center justify-between rounded-2xl px-4 py-3"
          style={{ backgroundColor: isDark ? '#161a1d' : '#f9fafb' }}>
          <View className="flex-row items-center">
            <Ionicons name="calendar-outline" size={18} color="#9ca3af" />
            <Text className="ml-2 text-sm" style={{ color: isDark ? '#cbd5e1' : '#374151' }}>
              {form.date ? form.date.toLocaleDateString() : 'Pick date'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={primary} />
        </TouchableOpacity>

        {Platform.OS === 'ios' && showPicker && (
          <View
            className="mt-2 overflow-hidden rounded-xl"
            style={{ backgroundColor: isDark ? '#161a1d' : '#fff' }}>
            <DateTimePicker
              value={form.date ?? new Date()}
              onChange={(_e, d) => setForm((p) => ({ ...p, date: d || p.date }))}
              mode="date"
              display="inline"
              themeVariant={isDark ? 'dark' : 'light'}
            />
            <TouchableOpacity onPress={() => setShowPicker(false)} className="p-3">
              <Text className="text-center font-semibold" style={{ color: primary }}>
                Done
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
});
