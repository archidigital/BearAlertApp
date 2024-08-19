import React from 'react';
import {
  Image,
  useColorScheme,
  View,
} from 'react-native';


import { MapComponent } from './src/components/ios/Map.component';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from './src/screens/Home.screen';
import { SettingsScreen } from './src/screens/Settings.screen';
const queryClient = new QueryClient()

const Tab = createBottomTabNavigator();

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Tab.Navigator screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === 'Harta') {
              return <Image tintColor={color} style={{ width: 30, height: 30 }} source={require("./src/assets/icons/map.png")} />;
            } else if (route.name === 'Setari') {
              return <Image tintColor={color} style={{ width: 30, height: 30 }} source={require("./src/assets/icons/settings.png")} />;
            }
          },
          tabBarActiveTintColor: 'tomato',
          tabBarInactiveTintColor: 'gray',
          headerShown: false
        })}>
          <Tab.Screen name="Harta" component={HomeScreen} />
          <Tab.Screen name="Setari" component={SettingsScreen} />
        </Tab.Navigator>

      </NavigationContainer>
    </QueryClientProvider>
  );
}


export default App;
