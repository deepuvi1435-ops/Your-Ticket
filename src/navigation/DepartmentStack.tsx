import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DeptDashboardScreen } from '../screens/department/DeptScreens';
import { DeptMyTicketsScreen } from '../screens/department/DeptMyTicketsScreen';
import { ProfileScreen } from '../screens/common/ProfileScreen';
import { TicketDetailScreen } from '../screens/common/TicketDetailScreen';
import { RaiseTicketScreen } from '../screens/student/RaiseTicketScreen';
import { TicketSuccessScreen } from '../screens/student/TicketSuccessScreen';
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

const DeptTabs = () => {
    return (
        <Tab.Navigator
            id="DeptTabs"
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'grid' : 'grid-outline';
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
            <Tab.Screen name="Dashboard" component={DeptDashboardScreen} options={{ title: 'Department' }} />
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
            <Tab.Screen name="MyTickets" component={DeptMyTicketsScreen} options={{ title: 'My Tickets' }} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

export const DepartmentStack = () => {
    return (
        <Stack.Navigator id="DeptStack" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="DeptTabs" component={DeptTabs} />
            <Stack.Screen name="TicketDetail" component={TicketDetailScreen} />
            <Stack.Screen name="RaiseTicket" component={RaiseTicketScreen} />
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
