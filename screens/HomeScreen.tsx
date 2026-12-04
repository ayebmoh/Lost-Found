// import React from 'react';
// import { Text, TouchableOpacity, View } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import LottieView from 'lottie-react-native';
// import ScreenWrapper from '../components/ScreenWrapper';

// export default function HomeScreen() {
//   const navigation = useNavigation();

//   return (
//     <ScreenWrapper>
//       <Text className="mb-2 text-center text-3xl font-bold text-gray-800 dark:text-gray-100">
//         Welcome Back!
//       </Text>

//       <Text className="mb-8 px-4 text-center text-base text-gray-600 dark:text-gray-300">
//         What would you like to do today?
//       </Text>

//       <View className="mt-6 w-full items-center space-y-4">
//         {/* Report Lost Item */}
//         <TouchableOpacity
//           onPress={() => navigation.navigate('Report')}
//           className="w-[70%] rounded-full bg-secondaryLight px-4 py-2 shadow-md active:opacity-80 dark:bg-secondaryDark">
//           <Text className="text-center text-lg font-semibold text-white">Report Lost Item</Text>
//         </TouchableOpacity>

//         {/* Browse Found Items */}
//         <TouchableOpacity
//           onPress={() => navigation.navigate('Browse')}
//           className="w-[70%] rounded-full bg-secondaryLight px-4 py-2 shadow-md active:opacity-80 dark:bg-secondaryDark">
//           <Text className="text-center text-lg font-semibold text-white">Browse Found Items</Text>
//         </TouchableOpacity>
//       </View>
//     </ScreenWrapper>
//   );
// }
