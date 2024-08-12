import React from 'react';
import {
  useColorScheme,
  View,
} from 'react-native';


import { MapComponent } from './src/components/ios/Map.component';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const queryClient = new QueryClient()

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <QueryClientProvider client={queryClient}>
      <View>
        <MapComponent />
      </View>
    </QueryClientProvider>
  );
}


export default App;
