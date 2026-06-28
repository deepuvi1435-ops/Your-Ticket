import React from 'react';

import { AuthProvider } from './src/context/AuthContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TicketProvider } from './src/context/TicketContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { PollProvider } from './src/context/PollContext';
import { FundProvider } from './src/context/FundContext';

const App = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
            <TicketProvider>
              <PollProvider>
                <FundProvider>
                  <RootNavigator />
                </FundProvider>
              </PollProvider>
            </TicketProvider>
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;
