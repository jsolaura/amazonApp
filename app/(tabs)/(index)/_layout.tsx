import { StyledStack } from '@/components/navigation/stack'
import SearchBar from '@/components/SearchBar'
import { Stack } from 'expo-router'

const Layout = () => {
  return (
    <StyledStack
      contentClassName="bg-gray-100 dark:bg-background"
      headerClassName="bg-dark text-white"
      screenOptions={{
        header: () => <SearchBar />,
      }}>
      <Stack.Screen
        name="index"
        options={{
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: true,
          header: () => <SearchBar withBackButton />,
        }}
      />
    </StyledStack>
  )
}

export default Layout