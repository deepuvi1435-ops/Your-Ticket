import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StudentHomeScreen } from '../screens/student/HomeScreen';
import { RaiseTicketScreen } from '../screens/student/RaiseTicketScreen';
import { MyTicketsScreen } from '../screens/student/MyTicketsScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { TicketDetailScreen } from '../screens/common/TicketDetailScreen';
import { TicketSuccessScreen } from '../screens/student/TicketSuccessScreen';
import { PollDetailScreen } from '../screens/common/PollDetailScreen';
import { CampaignDetailScreen } from '../screens/common/CampaignDetailScreen';
import { PaymentSuccessScreen } from '../screens/common/PaymentSuccessScreen';
import Icon from 'react-native-vector-icons/Ionicons';

// Type definitions for navigation
export type RootStackParamList = {
    StudentTabs: undefined;
    TicketDetail: { ticketId: string };
    TicketSuccess: { ticketId: string };
    PollDetail: { pollId: string };
    CampaignDetail: { campaignId: string };
    PaymentSuccess: { amount: number; campaignTitle: string; txnId: string };
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<RootStackParamList>();

const StudentTabs = () => {
    return (
        <Tab.Navigator
            id="StudentTabs"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'RaiseTicket') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'MyTickets') {
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Icon name={iconName || ''} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={StudentHomeScreen} />
            <Tab.Screen 
                name="RaiseTicket" 
                component={RaiseTicketScreen} 
                options={{ 
                    title: 'Raise Ticket'
                }} 
            />
            <Tab.Screen name="MyTickets" component={MyTicketsScreen} options={{ title: 'My Tickets' }} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

export const StudentStack = () => {
    return (
        <Stack.Navigator id="StudentStack" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="StudentTabs" component={StudentTabs} />
            <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
            <Stack.Screen name="TicketSuccess" component={TicketSuccessScreen} />
            <Stack.Screen name="PollDetail" component={PollDetailScreen} />
            <Stack.Screen name="CampaignDetail" component={CampaignDetailScreen} />
            <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
        </Stack.Navigator>
    );
};
