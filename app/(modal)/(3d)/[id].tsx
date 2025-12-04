import { getArticleById } from '@/api';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Dimensions, Text, TouchableOpacity, View } from 'react-native';
import {
  Camera,
  DefaultLight,
  FilamentScene,
  FilamentView,
  Model,
  useCameraManipulator
} from "react-native-filament";
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';

const Page = () => {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['article', id],
    queryFn: () => getArticleById(Number(id)),
  })
  
  const cameraManipulator = useCameraManipulator({
    orbitHomePosition: [0, 0, 8], // Camera location
    targetPosition: [0, 0, 0], // Looking at
    orbitSpeed: [0.003, 0.003],
  })

  // Pan
  const viewHeight = Dimensions.get('window').height;
  const panGesture = Gesture.Pan()
    .onBegin((event) => {
      const yCorrected = viewHeight - event.translationY;
      cameraManipulator?.grabBegin(event.translationX, yCorrected, false);
    })
    .onUpdate((event) => {
      const yCorrected = viewHeight - event.translationY;
      cameraManipulator?.grabUpdate(event.translationX, yCorrected);
    })
    .maxPointers(1)
    .onEnd(() => {
      cameraManipulator?.grabEnd();
    })
    
  // Scale gesture
  const previousScale = useSharedValue(1);
  const scaleMultiplier = 100;
  const pinchGesture = Gesture.Pinch()
    .onBegin(({ scale }) => {
      previousScale.value = scale;
    })
    .onUpdate(({ scale, focalX, focalY }) => {
      const delta = scale - previousScale.value;
      cameraManipulator?.scroll(focalX, focalY, -delta * scaleMultiplier);
      previousScale.value = scale;
    })
  const combinedGesture = Gesture.Race(pinchGesture, panGesture);

  console.log('data', JSON.stringify(data, null, 2));
  if (isLoading) {
    return (
      <Text>Loading...</Text>
    )
  }

  if (isError) {
    return (
      <Text>Error</Text>
    )
  }

  return (
    <View className="flex-1">
      <TouchableOpacity 
        className="rounded-full bg-gray-600 p-2 w-12 h-12 mt-safe mx-6 items-center justify-center absolute top-0 left-0 z-10"
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>
      {data?.glbUrl && (
        <GestureDetector gesture={combinedGesture}>
          <FilamentView className="flex-1">
            <DefaultLight />
            <Model source={{ uri: data?.glbUrl }} transformToUnitCube />
            <Camera cameraManipulator={cameraManipulator} />
          </FilamentView>
        </GestureDetector>
      )}
    </View>
  )
}

export default function Scene() {
  return (
    <View className="flex-1">
      <FilamentScene>
        <Page />
      </FilamentScene>
    </View>
  )
}