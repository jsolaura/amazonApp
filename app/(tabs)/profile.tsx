import amazonLogo from '@/assets/images/amazon-logo-white.png';
import { SignedIn, SignedOut, useAuth, useUser } from '@clerk/clerk-expo';
import { Ionicons } from '@expo/vector-icons';
import { Link, Stack } from 'expo-router';
import { Button, Image, Text, TouchableOpacity, View } from 'react-native';

const Profile = () => {
  const { user } = useUser();
  const { signOut } = useAuth();

  const createClerkPasskey = async () => {
    try {
      await user?.createPasskey();

    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  };

  console.log('user', JSON.stringify(user, null, 2));

  return (
    <View className="flex-1">
      <Stack.Screen 
        options={{
          headerLeft: () => (
            <Image 
              source={amazonLogo}
              className="w-[100px] h-[30px] pl-4"
              resizeMode="contain"
            />
          ),
          headerRight: () => (
            <View className="flex-row items-center gap-6 pr-4">
              <Ionicons name="settings-outline" color="white" size={24} />
              <Ionicons name="search-outline" color="white" size={24} />
            </View>
          )
        }} 
      />
      <SignedOut>
        <View className="pt-10 px-8 items-center">
          <Text className="text-3xl text-center">Sign infor the optimal experience</Text>
        </View>
        <View className="mt-8 w-full px-8">
          <Link href="/signIn" asChild>
            <TouchableOpacity className="bg-primary py-3 border border-dark rounded-lg">
              <Text className="text-center text-base">Sign in</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SignedOut>
      <SignedIn>
        <View className="pt-10 px-8 items-center">
          <Text className="text-3xl text-center" >You are Signed In</Text>
          {user?.passkeys.length === 0 && 
            <Button title="Create Passkey" onPress={createClerkPasskey} />
          }
          <Button title="Sign Out" onPress={() => signOut()} />
        </View>
      </SignedIn>
    </View>
  )
}

export default Profile