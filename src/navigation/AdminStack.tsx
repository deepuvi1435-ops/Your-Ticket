import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminDashboardScreen } from '../screens/admin/AdminScreens';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { TicketDetailScreen } from '../screens/common/TicketDetailScreen';
import { RaiseTicketScreen } from '../screens/student/RaiseTicketScreen';
import { TicketSuccessScreen } from '../screens/student/TicketSuccessScreen';
import { MyTicketsScreen } from '../screens/student/MyTicketsScreen';
import { CreatePollScreen } from '../screens/common/CreatePollScreen';
import { CreateCampaignScreen } from '../screens/common/CreateCampaignScreen';
import { PollDetailScreen } from '../screens/common/PollDetailScreen';
import { CampaignDetailScreen } from '../screens/common/CampaignDetailScreen';
import { PaymentSuccessScreen } from '../screens/common/PaymentSuccessScreen';
import { CampaignsListScreen } from '../screens/common/CampaignsListScreen';
import { PollAnalyticsScreen } from '../screens/common/PollAnalyticsScreen';
import { CampaignAnalyticsScreen } from '../screens/common/CampaignAnalyticsScreen';
import Icon from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const AdminTabs = () => {
    return (
        <Tab.Navigator
            id="AdminTabs"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'stats-chart' : 'stats-chart-outline';
                    } else if (route.name === 'RaiseTicket') {
                        iconName = focused ? 'add-circle' : 'add-circle-outline';
                    } else if (route.name === 'Campaigns') {
                        iconName = focused ? 'megaphone' : 'megaphone-outline';
                    } else if (route.name === 'MyTickets') {
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Icon name={iconName || ''} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
            <Tab.Screen 
                name="RaiseTicket" 
                component={RaiseTicketScreen}
                options={{
                    tabBarLabel: 'Raise Ticket',
                    tabBarIcon: ({ color, size }) => (
                        <Icon name="add-circle" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen
                name="Campaigns"
                component={CampaignsListScreen}
                options={{
                    tabBarLabel: 'Campaigns',
                    tabBarIcon: ({ color, size }) => (
                        <Icon name="megaphone" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen 
                name="MyTickets" 
                component={MyTicketsScreen}
                options={{
                    tabBarLabel: 'My Tickets',
                    tabBarIcon: ({ color, size }) => (
                        <Icon name="list" size={size} color={color} />
                    ),
                }}
            />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

export const AdminStack = () => {
    return (
        <Stack.Navigator id="AdminStack" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminTabs" component={AdminTabs} />
            <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
            <Stack.Screen name="TicketSuccess" component={TicketSuccessScreen} />
            <Stack.Screen name="CreatePoll" component={CreatePollScreen} />
            <Stack.Screen name="CreateCampaign" component={CreateCampaignScreen} />
            <Stack.Screen name="PollDetail" component={PollDetailScreen} />
            <Stack.Screen name="CampaignDetail" component={CampaignDetailScreen} />
            <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
            <Stack.Screen name="PollAnalytics" component={PollAnalyticsScreen} />
            <Stack.Screen name="CampaignAnalytics" component={CampaignAnalyticsScreen} />
        </Stack.Navigator>
    );
};
