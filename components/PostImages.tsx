import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, Modal, FlatList, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function PostImages({ images }: { images: string[] }) {
  const [visible, setVisible] = useState(false);
  const [startIndex, setStartIndex] = useState(0);

  const openGallery = (index: number) => {
    setStartIndex(index);
    setVisible(true);
  };

  const renderGrid = () => {
    if (!images || images.length === 0)
      return (
        <View className="h-64 w-full items-center justify-center rounded-lg bg-gray-200 ">
          <Text className="text-gray-500">No images</Text>
        </View>
      );

    if (images.length === 1) {
      return (
        <TouchableOpacity onPress={() => openGallery(0)} activeOpacity={0.9}>
          <Image
            source={{ uri: images[0] }}
            className="h-64 w-full rounded-lg px-1"
            resizeMode="cover"
          />
        </TouchableOpacity>
      );
    }

    if (images.length === 2) {
      return (
        <View className="flex-row gap-1 px-1">
          {images.slice(0, 2).map((img, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => openGallery(i)}
              className="flex-1"
              activeOpacity={0.9}>
              <Image source={{ uri: img }} className="h-64 rounded-lg" resizeMode="cover" />
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    if (images.length === 3) {
      return (
        <View className="h-64 flex-row gap-1 px-1">
          <TouchableOpacity onPress={() => openGallery(0)} className="flex-1" activeOpacity={0.9}>
            <Image source={{ uri: images[0] }} className="h-full rounded-lg" resizeMode="cover" />
          </TouchableOpacity>
          <View className="flex-1 gap-1">
            {images.slice(1, 3).map((img, i) => (
              <TouchableOpacity
                key={i + 1}
                onPress={() => openGallery(i + 1)}
                className="flex-1"
                activeOpacity={0.9}>
                <Image source={{ uri: img }} className="h-full rounded-lg" resizeMode="cover" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
    }

    // 4 or more
    return (
      <View className="h-64 flex-row flex-wrap gap-1 px-1">
        {images.slice(0, 4).map((img, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => openGallery(i)}
            className="relative h-[49%] w-[49%]"
            activeOpacity={0.9}>
            <Image source={{ uri: img }} className="h-full w-full rounded-lg" resizeMode="cover" />
            {i === 3 && images.length > 4 && (
              <View className="absolute inset-0 items-center justify-center rounded-lg bg-black/50">
                <Text className="text-xl font-bold text-white">+{images.length - 4}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <>
      {renderGrid()}

      {/* Full screen gallery modal */}
      <Modal visible={visible} transparent={true} onRequestClose={() => setVisible(false)}>
        <View className="flex-1 bg-black">
          <TouchableOpacity
            onPress={() => setVisible(false)}
            className="absolute right-5 top-10 z-10">
            <Ionicons name="close" size={32} color="white" />
          </TouchableOpacity>

          <FlatList
            data={images}
            horizontal
            pagingEnabled
            initialScrollIndex={startIndex}
            getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
            keyExtractor={(item, i) => `${item}-${i}`}
            renderItem={({ item }) => (
              <View style={{ width, height, justifyContent: 'center', alignItems: 'center' }}>
                <Image
                  source={{ uri: item }}
                  style={{ width, height: '80%', resizeMode: 'contain' }}
                />
              </View>
            )}
          />
        </View>
      </Modal>
    </>
  );
}
