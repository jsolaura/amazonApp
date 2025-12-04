import { useUIStore } from '@/store/ui.store';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInLeft, FadeOutLeft } from 'react-native-reanimated';

interface SearchBarProps {
  withBackButton?: boolean;
}

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

const SearchBar = ({ withBackButton = false }: SearchBarProps) => {
  const router = useRouter();

  const openOverlay = useUIStore((s) => s.openOverlay);
  const closeOverlay = useUIStore((s) => s.closeOverlay);
  const showOverlay = useUIStore((s) => s.showOverlay);

  const onBackPress = () => {
    if(showOverlay) {
      closeOverlay();
    } else {
      router.back();
    }
  }

  return (
    <View className="flex-1 flex-row bg-dark items-center min-h-36 pt-safe px-3">
      {(withBackButton || showOverlay) && (
        <AnimatedTouchableOpacity 
          entering={FadeInLeft} 
          exiting={FadeOutLeft} 
          onPress={onBackPress}
        >
          <Ionicons name="arrow-back" color="white" size={24} />
        </AnimatedTouchableOpacity>
      )}
      <View className="bg-white flex-row flex-1 items-center rounded-md p-3 mx-3 gap-4">
        <Ionicons name="search" className="text-gray-500" size={24} />
        <TextInput
          className="flex-1 text-black"
          placeholder="Search or ask a question"
          placeholderTextColor="#888"
          returnKeyType="search"
        />
        <Pressable>
          <Ionicons name="camera-outline" className="text-gray-500" size={22} />
        </Pressable>
        <Pressable onPress={openOverlay}>
          <Ionicons name="mic-outline" className="text-gray-500" size={22} />
        </Pressable>
      </View>
    </View>
  )
}

export default SearchBar