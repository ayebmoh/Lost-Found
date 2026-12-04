import React from 'react';
import { View, Text, TouchableOpacity, Animated, Dimensions } from 'react-native';

const screenWidth = Dimensions.get('window').width;

interface Props {
  active: 'Lost' | 'Found';
  onSwitch: (tab: 'Lost' | 'Found') => void;
}

export default function Tabs({ active, onSwitch }: Props) {
  const translateX = React.useRef(
    new Animated.Value(active === 'Lost' ? 0 : screenWidth / 2)
  ).current;

  const isLost = active === 'Lost';
  const activeColor = isLost ? '#3b82f6' : '#f97316'; // blue for Lost, orange for Found

  React.useEffect(() => {
    Animated.timing(translateX, {
      toValue: isLost ? 0 : screenWidth / 2,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [active]);

  return (
    <View className=" w-full bg-white dark:bg-stone-950">
      <View className="relative flex-row overflow-hidden rounded-e-lg ">
        <Animated.View
          className="absolute bottom-0 h-1 rounded-full"
          style={{
            width: screenWidth / 2,
            backgroundColor: activeColor,
            transform: [{ translateX }],
          }}
        />
        {(['Lost', 'Found'] as const).map((tab) => {
          const isSelected = active === tab;
          const color = tab === 'Lost' ? '#3b82f6' : '#f97316';

          return (
            <TouchableOpacity
              key={tab}
              onPress={() => onSwitch(tab)}
              className="w-1/2 items-center py-4">
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  color: isSelected ? color : '#9ca3af', // Gray for inactive
                }}>
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
