import { isClerkAPIResponseError, useSignIn, useSignUp } from '@clerk/clerk-expo';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { z } from 'zod';

const signInSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
});

type SignInForm = z.infer<typeof signInSchema>;

const SignIn = () => {
  const router = useRouter();

  const { signUp, isLoaded: isLoadedSignUp } = useSignUp();
  const { signIn, setActive: setActiveSignIn, isLoaded: isLoadedSignIn } = useSignIn();
  
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, setError, formState: { errors, isValid } } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: SignInForm) => {
    console.log('data', data);
    if(!isLoadedSignIn) return;

    try {
      const signInAttempt = await signIn.create({
        identifier: data.email,
        password: data.password,
      });

      console.log('signInAttempt', signInAttempt);
      if(signInAttempt.status === 'complete') {
        await setActiveSignIn({ session: signInAttempt.createdSessionId });
        router.dismissTo('/(tabs)/profile');
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (error) {
      // console.error(JSON.stringify(error, null, 2));
      if(isClerkAPIResponseError(error)) {
        const errors = error.errors;
        if(errors[0].code === 'form_identifier_not_found') {
          createAccount(data);
        } else {
          if(errors[0].code.includes('email')) {
            setError('email', { message: errors[0].message });
          } else {
            setError('password', { message: errors[0].message });
            Alert.alert('Error', 'An error uccured while signing in');
          }
        }
      }
    }
  };

  const createAccount = async (data: SignInForm) => {
    if(!isLoadedSignUp) return;

    try {
      await signUp.create({
        emailAddress: data.email,
        password: data.password,
      });

      router.dismissTo('/(tabs)/profile');
      Alert.alert('Success', 'Check your emails to verify your account');

    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
      if(isClerkAPIResponseError(error)) {
        const errors = error.errors;
        if(errors[0].code.includes('email')) {
          setError('email', { message: errors[0].message });
        } else {
          setError('password', { message: errors[0].message });
          Alert.alert('Error', 'An error uccured while creating an account');
        }
      }
    }
  };

  const signInWithPasskey = async () => {
    if(!isLoadedSignIn) return;

    try {
      const signInAttempt = await signIn.authenticateWithPasskey({
        flow: 'discoverable',
      });
      
      if(signInAttempt.status === 'complete') {
        await setActiveSignIn({ session: signInAttempt.createdSessionId });
        router.dismissTo('/(tabs)/profile');
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (error) {
      console.error(JSON.stringify(error, null, 2));
    }
  };

  console.log('errors', errors);
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <View className="p-5">
        <Text className="text-2xl font-bold mb-2">Sign In or create an account</Text>
        <Text className="text-base text-medium mb-2">Enter mobile number or email</Text>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              onChangeText={onChange}
              onBlur={onBlur}
              value={value}
              placeholder="Mobile number or Email"
              keyboardType="email-address"
              autoCapitalize="none"
              className="border border-gray-300 rounded-md px-3 py-2 mb-1 bg-white"
            />
          )}
        />
        {errors.email && <Text className="text-red-500 mb-2">{errors.email.message}</Text>}
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              onChangeText={onChange}
              onBlur={onBlur}
              value={value}
              placeholder="Password"
              autoCapitalize="none"
              autoCorrect={false}
              className="border border-gray-300 rounded-md px-3 py-2 mb-2 bg-white"
              secureTextEntry={!showPassword}
            />
          )}
        />
        {errors.password && <Text className="text-red-500 mb-2">{errors.password.message}</Text>}
        <TouchableOpacity
          className="flex-row items-center mb-4"
          onPress={() => setShowPassword(!showPassword)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: showPassword }}
          testID="show-password-checkbox"
        >
          <View
            className={`w-5 h-5 rounded border border-gray-400 mr-2 items-center justify-center
              ${showPassword ? 'bg-green-100 border-green-600' : 'bg-white'}  
            `}
          >
            {showPassword && <View className="w-3 h-3 rounded bg-green-600" />}
          </View>
          <Text className="text-sm text-gray-500">Show Password</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="bg-yellow-400 rounded-full py-3 items-center mb-4"
          onPress={handleSubmit(onSubmit)}
        >
          <Text className="text-lg font-medium text-black">Sign in</Text>
        </TouchableOpacity>

        <View className="flex-row items-center mb-4">
          <View className="flex-1 h-px bg-gray-300" />
          <Text className="text-gray-500 mx-2">OR</Text>
          <View className="flex-1 h-px bg-gray-300" />
        </View>

        <TouchableOpacity
          className="border border-gray-400 rounded-full py-3 items-center mb-6 bg-white"
          onPress={signInWithPasskey}
        >
          <Text className="text-lg font-medium text-black">Sign in with Passkey</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

export default SignIn