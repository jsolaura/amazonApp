import VapiOverlay from '@/components/VapiOverlay';
import { useUIStore } from '@/store/ui.store';
import { useHeaderHeight } from '@react-navigation/elements';
import React from 'react';
import { Text, View } from 'react-native';

const Cart = () => {
  const headerHeight = useHeaderHeight();
  const showOverlay = useUIStore((s) => s.showOverlay);
  return (
    <>
      {showOverlay && <VapiOverlay />}
      <View className="flex-1 items-center justify-center border border-red-500">
        <Text>Cart</Text>
      </View>
    </>
  )
}

export default Cart