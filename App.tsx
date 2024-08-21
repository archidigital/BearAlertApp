import React, { useEffect, useState } from 'react';
import { Image, useColorScheme } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from './src/screens/Home.screen';
import { SettingsScreen } from './src/screens/Settings.screen';
import SplashScreen from 'react-native-splash-screen';
import { usePermissions } from './src/hooks/usePermissions';
import { WebhookService } from './src/services/Webhooks.service';
import { FetchHelper } from './src/helpers/fetch.helper';
const queryClient = new QueryClient()

const Tab = createBottomTabNavigator();

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark'; // TODO:

  const { locationEnabled, clearDeviceLocationWatch, watchDeviceLocation, devicePosition } = usePermissions();

  // start watching device location
  useEffect(() => {
    if (!locationEnabled) {
      clearDeviceLocationWatch();
      return;
    } else {
      watchDeviceLocation();
    }
  }, [locationEnabled]);

  // send device location
  useEffect(() => {
    if (!devicePosition) return;
    if (!FetchHelper.hasAuthToken) return;
    (async () => {
      await WebhookService.sendLog(WebhookService.toDomain(devicePosition));
    })();
  }, [devicePosition, FetchHelper.hasAuthToken]);


  useEffect(() => {
    SplashScreen.hide();
  }, []);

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
          <Tab.Screen name="Harta" children={() => <HomeScreen />} />
          <Tab.Screen name="Setari" children={() => <SettingsScreen />} />
        </Tab.Navigator>

      </NavigationContainer>
    </QueryClientProvider>
  );
}


export default App;
