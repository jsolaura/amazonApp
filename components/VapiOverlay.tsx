import { useUIStore } from '@/store/ui.store';
import { Button, Text } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

const VapiOverlay = () => {
  const closeOverlay = useUIStore((s) => s.closeOverlay);
  return (
    <Animated.View 
      exiting={FadeOut.duration(400)}
      entering={FadeIn.duration(400)}
      className="bg-white top-[128px] w-full h-full z-20 justify-center"
    >
      <Text>VapiOverlay</Text>
      <Button title="Close" onPress={closeOverlay} />
    </Animated.View>
  )
}

export default VapiOverlay