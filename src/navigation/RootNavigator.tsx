import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { AuthStack } from './AuthStack';
import { StudentStack } from './StudentStack';
import { DepartmentStack } from './DepartmentStack';
import { AdminStack } from './AdminStack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

export const RootNavigator = () => {
    const { user, role, isLoading } = useAuth();

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {!user ? (
                <AuthStack />
            ) : role === 'student' ? (
                <StudentStack />
            ) : role === 'staff' ? (
                <DepartmentStack />
            ) : role === 'admin' ? (
                <AdminStack />
            ) : (
                <AuthStack />
            )}
        </NavigationContainer>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F8FAFC', // light background
    },
});
