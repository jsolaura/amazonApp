import { getArticleById } from '@/api';
import Rufus from '@/components/Rufus';
import VapiOverlay from '@/components/VapiOverlay';
import { useUIStore } from '@/store/ui.store';
import { Ionicons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetScrollView, BottomSheetView } from '@gorhom/bottom-sheet';
import { useHeaderHeight } from '@react-navigation/elements';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

const MOCK_RATING = 4.5;
const MOCK_REVIEWS = 1193;
const MOCK_BRAND = 'Expo';
const MOCK_PRIME = true;

const SUGGESTED_PHRASES = [
  'What do customers say?',
  'What colours does it come in?',
  'What is the size?',
  'What is the weight?',
  'What is the material?',
  'What is the care instructions?',
  'What is the warranty?',
  'What is the return policy?',
  'What is the shipping policy?',
];

const AnimatedBottomSheetScrollView = Animated.createAnimatedComponent(BottomSheetScrollView);
const AnimatedBottomSheetView = Animated.createAnimatedComponent(BottomSheetView);

const Page = () => {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['article', id],
    queryFn: () => getArticleById(Number(id)),
  })

  console.log('article', JSON.stringify(data, null, 2));

  const showOverlay = useUIStore((s) => s.showOverlay);
  const headerHeight = useHeaderHeight();

  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['10%', '25%', '50%'], []);

  const currentPosition = useSharedValue(0);
  const showRufus = useSharedValue(true);

  useAnimatedReaction(
    () => currentPosition, 
    (position) => {
      showRufus.value = position.value > 0 && position.value < 600;
    }
  );
  const rufusStyle = useAnimatedStyle(() => {
    return {
      display: showRufus.value ? 'flex' : 'none',
    }
  });
  const phrasesStyle = useAnimatedStyle(() => {
    return {
      display: showRufus.value ? 'none' : 'flex',
    }
  });

  useEffect(() => {
    setTimeout(() => {
      bottomSheetRef.current?.snapToIndex(0, {
        velocity: 0,
        overshootClamping: false,
        // restDisplacementThreshold: 0.01,
      });
    }, 1300);
  }, [])

  const anotherCrash = () => {

  }

  console.log('id headerHeight', headerHeight);
  if (isLoading) {
    return (
      <View 
        className="flex-1 items-center justify-center"
        style={{ paddingTop: headerHeight < 90 ? 100 : headerHeight }}
      >
        <ActivityIndicator size="large" />
        <Text>Loading article...</Text>
      </View>
    );
  }

  if (isError || !data) {
    return (
      <View 
        className="flex-1 items-center justify-center"
        style={{ paddingTop: headerHeight < 90 ? 100 : headerHeight }}
      >
        <Text>
          Error loading article: {error instanceof Error ? error.message : 'Unknown error'}
        </Text>
      </View>
    );
  }

  const onAddToCart = () => {};

  const onPhrasePress = (phrase: string) => {};


  return (
    <>
      <View className="flex-1 bg-white" style={{ paddingTop: headerHeight < 90 ? 100 : headerHeight }}>
      {/* <SafeAreaView className="flex-1 bg-white" style={{ paddingTop: 8 }}> */}
      {/* <SafeAreaView className="flex-1 bg-white"> */}
        {showOverlay && <VapiOverlay />}
        <ScrollView contentContainerClassName="pb-20">
          {/* Product Image */}
          <View className="items-center bg-[#f7f7f7] p-4">
            <Image 
              source={{ uri: data?.imageUrl }} 
              className="w-[220px] h-[220px] rounded-xl" 
              resizeMode="cover"
            />
          </View>
          {/* Title & Brand */}
          <Text className="text-[#555] font-semibold text-base mt-2 ml-4">{MOCK_BRAND}</Text>
          <Text className="text-[22px] font-bold mx-4 mt-1">{data.title}</Text>
          {/* Rating & Reviews */}
          <View className="flex-row items-center ml-4 mt-1.5 gap-2">
            <Text className="font-bold">
              {MOCK_RATING} <Ionicons name="star" size={16} className="text-primary" />
            </Text>
            <Text className="text-[#888] text-[15px]">({MOCK_REVIEWS})</Text>
            {MOCK_PRIME && (
              <View className="bg-[#00A8E1] rounded px-1.5 py-0.5 ml-2">
                <Text className="text-white font-bold text-xs">Prime</Text>
              </View>
            )}
          </View>
          {/* Price */}
          <Text className="text-[24px] font-bold text-[#B12704] ml-4 mt-2.5">
            ${data.price?.toFixed(2) ?? 'N/A'}
          </Text>
          {/* Description */}
          <Text className="font-bold text-lg ml-4 mt-4.5 mb-1">Product Description</Text>
          <Text className="text-[15px] text-[#333] mx-4 mb-4">{data.description}</Text>

          {/* View in 3D */}
          <Link href={`/(modal)/(3d)/${id}`} asChild>
            <TouchableOpacity
              className="flex-1 mx-10 py-4 items-center justify-center rounded-full border border-blue-500"
            >
              <Text className="text-blue-500 font-bold text-base">View in 3D</Text>
            </TouchableOpacity>
          {/* Bottom Buttons */}
          </Link>
          <TouchableOpacity
            onPress={onAddToCart}
            className="flex-1 mx-10 bg-[#FFD814] rounded-full items-center justify-center py-4 my-4">
            <Text className="text-[#222] font-bold text-base">Add to Basket</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 mx-10 bg-[#FFA41C] rounded-full items-center justify-center py-4">
            <Text className="text-[#222] font-bold text-base">Buy Now</Text>
          </TouchableOpacity>
        </ScrollView>
      {/* </SafeAreaView> */}
        <BottomSheet
          ref={bottomSheetRef}
          snapPoints={snapPoints}
          animateOnMount={false}
          enablePanDownToClose
          enableDynamicSizing={false} 
          enableContentPanningGesture={false}
          animatedPosition={currentPosition}
          style={{
            boxShadow: '0 0 10px 0 rgba(0, 0, 0, 0.2)',
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
          }}
        >
          <AnimatedBottomSheetScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2 pl-4"
            style={phrasesStyle}
          >
            {SUGGESTED_PHRASES.map((phrase, index) => (
              <TouchableOpacity 
                key={index}
                className="bg-blue-100 rounded-full px-3 py-2 h-10"
                onPress={() => onPhrasePress(phrase)}
                activeOpacity={0.7}
              >
                <Text className="text-blue-700 font-medium text-sm">{phrase}</Text>
              </TouchableOpacity>
            ))}
          </AnimatedBottomSheetScrollView>
          <AnimatedBottomSheetView
            style={[rufusStyle, { maxWidth: Dimensions.get('window').width }]}
          >
            <View className="flex-row items-center px-4 border-b border-gray-200 pb-2">
              <TouchableOpacity onPress={() => bottomSheetRef.current?.snapToIndex(0)}>
                <Ionicons name="close" size={24} className="text-gray-500" />
              </TouchableOpacity>
              <Text className="text-2xl font-bold text-center flex-1">Rufus AI</Text>
            </View>
            <Rufus />
          </AnimatedBottomSheetView>
        </BottomSheet>
      </View>
    </>
  )
}

export default Page