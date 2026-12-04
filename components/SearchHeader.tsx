import React, { useState, useCallback, memo } from 'react';
import { View, ScrollView, TouchableOpacity, Text, useColorScheme } from 'react-native';
import { TextInput } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import Modal from 'react-native-modal';

interface DropdownOption {
  label: string;
  icon?: string;
}

interface DropdownFilter {
  key: string;
  values: (string | DropdownOption)[];
}

interface Props {
  value: string;
  onChange: (text: string) => void;
  tab: 'Lost' | 'Found';
  selectedValues: Record<string, any>;
  onFilterChange: (newFilters: Record<string, any>) => void;
  sortOption: 'Newest to Oldest' | 'Oldest to Newest';
  onSortToggle: () => void;
}

const dropdownFilters: DropdownFilter[] = [
  {
    key: 'Category',
    values: [
      { label: 'Documents', icon: '📄' },
      { label: 'Keys', icon: '🔑' },
      { label: 'Money', icon: '💸' },
      { label: 'Electronics', icon: '📱' },
      { label: 'Bags & Backpacks', icon: '🎒' },
      { label: 'Wallets & Purses', icon: '👛' },
      { label: 'Clothing', icon: '🧥' },
      { label: 'Eyeglasses', icon: '👓' },
      { label: 'Jewelry', icon: '💍' },
      { label: 'Books', icon: '📚' },
      { label: 'ID Cards', icon: '🪪' },
      { label: 'Watches', icon: '⌚' },
      { label: 'Headphones', icon: '🎧' },
      { label: 'USB Drives', icon: '💾' },
      { label: 'Laptops', icon: '💻' },
      { label: 'Umbrellas', icon: '☂️' },
      { label: 'Pets', icon: '🐾' },
      { label: 'Phones', icon: '📱' },
      { label: 'Toys', icon: '🧸' },
      { label: 'Other', icon: '❓' },
    ],
  },
  {
    key: 'Location',
    values: [
      'Cafeteria',
      'Library',
      'Gym',
      'Main Hall',
      'Classroom',
      'Street',
      'Garden',
      'Bus Stop',
      'Toilet',
      'Lab',
      'Café',
      'Shop',
      'Parking Lot',
      'Stairs',
      'Roof',
    ],
  },
  {
    key: 'City',
    values: [
      'Tunis',
      'Sfax',
      'Sousse',
      'Gabès',
      'Bizerte',
      'Ariana',
      'Monastir',
      'Médenine',
      'Gafsa',
      'Kairouan',
      'Nabeul',
      'Tozeur',
      'Mahdia',
      'Ben Arous',
      'Tataouine',
      'Kasserine',
      'Kebili',
      'Siliana',
      'Zaghouan',
      'Jendouba',
      'Beja',
      'Manouba',
      'Kef',
      'Djerba',
      'Houmt Souk',
      'Korba',
      'Moknine',
      'Menzel Bourguiba',
      'El Jem',
      'Douz',
    ],
  },
  { key: 'Date', values: ['Today', 'Last 3 days', 'Last week', 'Older'] },
];

const toggleFilters = ['Recently Added'];

function SearchHeader({
  value,
  onChange,
  tab,
  selectedValues,
  onFilterChange,
  sortOption,
  onSortToggle,
}: Props) {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const scheme = useColorScheme();

  const isDark = scheme === 'dark';
  const isLost = tab === 'Lost';
  const primaryColor = isLost ? '#3b82f6' : '#f97316';

  const toggleDropdown = useCallback((filter: string) => {
    setActiveFilter((prev) => (prev === filter ? null : filter));
  }, []);

  const getLabel = useCallback((val: string | DropdownOption) => {
    return typeof val === 'object' ? val.label : val;
  }, []);

  const handleSelect = useCallback(
    (filterKey: string, value: string | DropdownOption) => {
      const current = selectedValues[filterKey];
      const clickedLabel = getLabel(value);
      const currentLabel = current ? getLabel(current) : null;

      const newFilters = { ...selectedValues };
      if (clickedLabel === currentLabel) delete newFilters[filterKey];
      else newFilters[filterKey] = value;

      onFilterChange(newFilters);
      setActiveFilter(null);
    },
    [selectedValues, onFilterChange, getLabel]
  );

  const handleToggle = useCallback((filterKey: string) => {
    setToggles((prev) => ({ ...prev, [filterKey]: !prev[filterKey] }));
  }, []);

  const getEmoji = useCallback((key: string, val: string | DropdownOption): string | undefined => {
    if (key !== 'Category') return undefined;
    const v = typeof val === 'object' ? val.label : val;
    const iconMap: Record<string, string> = {
      Documents: '📄',
      Keys: '🔑',
      Money: '💸',
      Electronics: '📱',
      'Bags & Backpacks': '🎒',
      'Wallets & Purses': '👛',
      Clothing: '🧥',
      Eyeglasses: '👓',
      Jewelry: '💍',
      Books: '📚',
      'ID Cards': '🪪',
      Watches: '⌚',
      Headphones: '🎧',
      'USB Drives': '💾',
      Laptops: '💻',
      Umbrellas: '☂️',
      Pets: '🐾',
      Phones: '📱',
      Toys: '🧸',
      Other: '❓',
    };
    return iconMap[v];
  }, []);

  return (
    <View className="mt-2 w-full bg-lightBg px-4 dark:bg-stone-950">
      <View className="overflow-hidden rounded-full shadow-md">
        <TextInput
          value={value}
          onChangeText={onChange}
          mode="flat"
          returnKeyType="search"
          placeholder="Search for lost items..."
          placeholderTextColor="#9ca3af"
          left={
            <TextInput.Icon icon={() => <Ionicons name="search" size={20} color="#9ca3af" />} />
          }
          className="rounded-full"
          underlineColor="transparent"
          style={{ backgroundColor: isDark ? '#27272a' : '#ffffff' }}
          textColor={isDark ? '#e5e7eb' : '#111827'}
          theme={{
            colors: {
              text: isDark ? '#e5e7eb' : '#111827',
              placeholder: '#9ca3af',
              primary: primaryColor,
              background: isDark ? '#27272a' : '#ffffff',
              onSurface: isDark ? '#e5e7eb' : '#111827',
            },
          }}
          autoComplete="off"
          keyboardType="default"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-4"
        contentContainerStyle={{ paddingRight: 10 }}
        keyboardShouldPersistTaps="handled">
        <TouchableOpacity
          onPress={onSortToggle}
          className="mr-3 flex-row items-center justify-center rounded-full border border-gray-300 bg-white px-4 py-2 shadow-md shadow-gray-300 dark:border-gray-600 dark:bg-stone-800 dark:shadow-black"
          activeOpacity={0.85}>
          <Ionicons name="swap-vertical-outline" size={18} color="#6b7280" />
          <Text className="text-md ml-2 font-medium text-gray-700 dark:text-gray-200">
            {sortOption}
          </Text>
        </TouchableOpacity>

        {dropdownFilters.map(({ key }) => {
          const selected = selectedValues[key];
          const label = selected ? getLabel(selected) : null;
          const isSelected = !!selected;

          return (
            <TouchableOpacity
              key={key}
              onPress={() => toggleDropdown(key)}
              className="mr-3 rounded-full border px-4 py-2 shadow-md shadow-gray-300 dark:shadow-black"
              activeOpacity={0.85}
              style={{
                borderColor: isSelected ? primaryColor : isDark ? '#4b5563' : '#d1d5db',
                backgroundColor: isSelected ? primaryColor : isDark ? '#27272a' : '#ffffff',
              }}>
              <Text
                className="text-md font-medium"
                style={{ color: isSelected ? '#ffffff' : isDark ? '#e5e7eb' : '#374151' }}>
                {label ? `${key}: ${label}` : key}
              </Text>
            </TouchableOpacity>
          );
        })}

        {toggleFilters.map((key) => {
          const isActive = toggles[key];
          return (
            <TouchableOpacity
              key={key}
              onPress={() => handleToggle(key)}
              className="mr-3 rounded-full border px-4 py-2 shadow-md shadow-gray-300 dark:shadow-black"
              activeOpacity={0.85}
              style={{
                borderColor: isActive ? primaryColor : isDark ? '#4b5563' : '#d1d5db',
                backgroundColor: isActive ? primaryColor : isDark ? '#27272a' : '#ffffff',
              }}>
              <Text
                className="text-md font-medium"
                style={{ color: isActive ? '#ffffff' : isDark ? '#e5e7eb' : '#374151' }}>
                {key}
              </Text>
            </TouchableOpacity>
          );
        })}

        {Object.keys(selectedValues).length > 0 && (
          <TouchableOpacity
            onPress={() => onFilterChange({})}
            className="mr-3 rounded-full border border-red-400 bg-white px-4 py-2 shadow-md dark:border-red-600 dark:bg-stone-800"
            activeOpacity={0.85}>
            <Text className="text-md font-medium text-red-500 dark:text-red-400">
              Clear All Filters
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <Modal
        isVisible={!!activeFilter}
        onBackdropPress={() => setActiveFilter(null)}
        animationIn="fadeInUp"
        animationOut="fadeOutDown"
        backdropOpacity={0.3}>
        <View className="relative overflow-hidden rounded-3xl bg-white px-6 py-6 shadow-xl dark:bg-stone-900">
          <Text className="text-center text-xl font-extrabold text-gray-800 dark:text-white">
            Select {activeFilter}
          </Text>
          <View
            className="mx-auto mb-6 mt-1 h-1.5 w-28 rounded-full"
            style={{ backgroundColor: primaryColor }}
          />
          <ScrollView
            className="mt-4"
            contentContainerStyle={{ paddingBottom: 20 }}
            style={{ maxHeight: 400 }}>
            {dropdownFilters
              .find((f) => f.key === activeFilter)
              ?.values.map((val) => {
                const label = getLabel(val);
                const icon = getEmoji(activeFilter!, val);
                const isSelected =
                  selectedValues[activeFilter!] &&
                  getLabel(selectedValues[activeFilter!]) === label;

                return (
                  <TouchableOpacity
                    key={label}
                    onPress={() => handleSelect(activeFilter!, val)}
                    className="mb-2 flex-row items-center gap-2 rounded-xl px-4 py-3"
                    style={{
                      backgroundColor: isSelected ? primaryColor : isDark ? '#27272a' : '#f3f4f6',
                    }}>
                    {icon && <Text className="text-xl">{icon}</Text>}
                    <Text
                      className="text-base font-medium"
                      style={{ color: isSelected ? '#ffffff' : isDark ? '#e5e7eb' : '#111827' }}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

export default memo(SearchHeader);
