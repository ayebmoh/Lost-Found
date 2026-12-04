import React from 'react';
import { View, Text, TouchableOpacity, useColorScheme, Switch, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native-paper';
import type { FormState, PostType } from '../CreatePostScreen';

const CATEGORIES = [
  { label: 'Bag', icon: 'briefcase-outline' },
  { label: 'Backpack', icon: 'briefcase-outline' },
  { label: 'Bird', icon: 'paw-outline' },
  { label: 'Books', icon: 'book-outline' },
  { label: 'Cat', icon: 'paw-outline' },
  { label: 'Clothing', icon: 'shirt-outline' },
  { label: 'Dog', icon: 'paw-outline' },
  { label: 'Documents', icon: 'document-text-outline' },
  { label: 'Eyeglasses', icon: 'glasses-outline' },
  { label: 'Headphones', icon: 'headset-outline' },
  { label: 'ID Card', icon: 'card-outline' },
  { label: 'Jewelry', icon: 'sparkles-outline' },
  { label: 'Keys', icon: 'key-outline' },
  { label: 'Laptop', icon: 'laptop-outline' },
  { label: 'Money', icon: 'cash-outline' },
  { label: 'Passport', icon: 'card-outline' },
  { label: 'Phones', icon: 'call-outline' },
  { label: 'Sunglasses', icon: 'glasses-outline' },
  { label: 'Toys', icon: 'game-controller-outline' },
  { label: 'Umbrella', icon: 'umbrella-outline' },
  { label: 'USB Drive', icon: 'flash-outline' },
  { label: 'Wallet', icon: 'wallet-outline' },
  { label: 'Watch', icon: 'time-outline' },
  { label: 'Other', icon: 'ellipsis-horizontal-outline' },
];

function Chip({
  label,
  active,
  icon,
  onPress,
  activeColor,
  isDark,
}: {
  label: string;
  active: boolean;
  icon?: string;
  onPress: () => void;
  activeColor: string;
  isDark: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="mb-3 mr-3 flex-row items-center rounded-2xl px-4 py-3"
      style={{
        borderWidth: 2,
        borderColor: active ? activeColor : activeColor,
        backgroundColor: active ? activeColor : 'transparent',
      }}>
      {icon && (
        <Ionicons
          name={icon as any}
          size={18}
          color={active ? '#fff' : isDark ? '#fff' : '#111827'}
          className="mr-2"
        />
      )}
      <Text
        className="text-sm font-semibold"
        style={{ color: active ? '#fff' : isDark ? '#fff' : '#111827' }}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// Memoized list
const CategoryList = React.memo(function CategoryList({
  items,
  selected,
  setSelected,
  activeColor,
  isDark,
}: {
  items: typeof CATEGORIES;
  selected?: string;
  setSelected: (v: string) => void;
  activeColor: string;
  isDark: boolean;
}) {
  return (
    <View className="flex-row flex-wrap">
      {items.map((c) => (
        <Chip
          key={c.label}
          label={c.label}
          icon={c.icon}
          active={selected === c.label}
          onPress={() => setSelected(c.label)}
          activeColor={activeColor}
          isDark={isDark}
        />
      ))}
      {items.length === 0 && (
        <Text className="mt-1 text-sm" style={{ color: '#6b7280' }}>
          No results.
        </Text>
      )}
    </View>
  );
});

export default React.memo(function StepTypeCategory({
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

  const [query, setQuery] = React.useState('');
  const deferred = React.useDeferredValue(query);
  const [isOtherSelected, setIsOtherSelected] = React.useState(false);
  const [customCategory, setCustomCategory] = React.useState('');

  const filtered = React.useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return q ? CATEGORIES.filter((c) => c.label.toLowerCase().includes(q)) : CATEGORIES;
  }, [deferred]);

  const lostActive = form.type === 'Lost';

  const handleCategorySelect = (label: string) => {
    if (label === 'Other') {
      setIsOtherSelected(true);
      setCustomCategory('');
      setForm((p) => ({ ...p, category: '' }));
    } else {
      setIsOtherSelected(false);
      setCustomCategory('');
      setForm((p) => ({ ...p, category: label }));
    }
  };

  return (
    <View className="mx-4 mt-6">
      {/* Step Header */}
      <View
        className="mb-6 flex-row items-center justify-between rounded-3xl p-5"
        style={{ backgroundColor: isDark ? '#181c21' : '#eaeef3' }}>
        <View className="w-[72%]">
          <Text className="text-2xl font-extrabold" style={{ color: isDark ? '#fff' : '#111827' }}>
            Let’s start
          </Text>
          <Text className="mt-1 text-sm" style={{ color: isDark ? '#cbd5e1' : '#4b5563' }}>
            Select if it’s Lost or Found, then pick a category below.
          </Text>
        </View>
        <Ionicons name="sparkles-outline" size={36} color={primary} />
      </View>

      {/* Lost/Found toggle */}
      <View className="mb-5 flex-row justify-between">
        {(['Lost', 'Found'] as PostType[]).map((t) => {
          const active = form.type === t;
          return (
            <TouchableOpacity
              key={t}
              onPress={() => setForm((p) => ({ ...p, type: t }))}
              activeOpacity={0.9}
              className="mx-1 flex-1 items-center justify-center rounded-2xl p-4"
              style={{
                backgroundColor: active ? primary : isDark ? '#181c21' : '#e5e7eb',
                borderWidth: 1,
                borderColor: active ? primary : isDark ? '#374151' : '#d1d5db',
              }}>
              <Ionicons
                name={t === 'Lost' ? 'alert-circle-outline' : 'checkmark-circle-outline'}
                size={30}
                color={active ? '#fff' : t === 'Lost' ? '#2563eb' : '#ea580c'}
              />
              <Text
                className="mt-1 text-lg font-bold"
                style={{ color: active ? '#fff' : isDark ? '#e5e7eb' : '#111827' }}>
                {t}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Reward Toggle */}
      {lostActive && (
        <View
          className="mb-5 flex-row items-center justify-between rounded-2xl px-4 py-3"
          style={{
            backgroundColor: isDark ? '#111315' : '#fff',
            borderWidth: 1,
            borderColor: isDark ? '#1f2937' : '#e5e7eb',
          }}>
          <View className="flex-1 pr-4">
            <Text className="text-base font-bold" style={{ color: isDark ? '#e5e7eb' : '#111827' }}>
              Offer a reward?
            </Text>
            <Text className="mt-0.5 text-xs" style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
              Let people know if there’s a reward for whoever returns the item.
            </Text>
          </View>
          <Switch
            value={!!form.rewardOffered}
            onValueChange={(v) => setForm((p) => ({ ...p, rewardOffered: v }))}
            trackColor={{ false: isDark ? '#374151' : '#d1d5db', true: primary }}
            thumbColor={form.rewardOffered ? '#fff' : isDark ? '#9ca3af' : '#f3f4f6'}
          />
        </View>
      )}

      {/* Category Label */}
      <Text className="mb-2 text-base font-bold" style={{ color: isDark ? '#e5e7eb' : '#111827' }}>
        Category
      </Text>

      {/* Search Bar */}
      <View
        className="mb-3 rounded-2xl"
        style={{
          backgroundColor: isDark ? '#181c21' : '#fff',
          shadowColor: '#000',
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        }}>
        <TextInput
          mode="flat"
          value={query}
          onChangeText={setQuery}
          placeholder="Search category…"
          style={{ backgroundColor: 'transparent' }}
          theme={paperTheme}
          contentStyle={{ paddingVertical: 10 }}
          className="px-2"
          underlineColor="transparent"
          activeUnderlineColor="transparent"
          left={
            <TextInput.Icon icon={() => <Ionicons name="search" size={18} color="#9ca3af" />} />
          }
        />
      </View>

      {/* Full Category List */}
      <CategoryList
        items={filtered}
        selected={isOtherSelected ? '' : form.category}
        setSelected={handleCategorySelect}
        activeColor={primary}
        isDark={isDark}
      />

      {/* Custom Input for Other */}
      {isOtherSelected && (
        <TextInput
          mode="outlined"
          label="Specify your category"
          value={customCategory}
          onChangeText={(text) => {
            setCustomCategory(text);
            setForm((p) => ({ ...p, category: text }));
          }}
          style={{ marginTop: 10 }}
          theme={{
            ...paperTheme,
            colors: {
              ...paperTheme.colors,
              primary: primary,
              text: isDark ? '#fff' : '#111827',
              placeholder: isDark ? '#94a3b8' : '#6b7280',
              background: isDark ? '#1f2937' : '#fff',
            },
          }}
        />
      )}
    </View>
  );
});
