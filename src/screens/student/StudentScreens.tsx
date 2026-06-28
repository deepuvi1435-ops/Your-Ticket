import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const StudentRaiseTicketScreen = () => (
    <View style={styles.container}>
        <Text style={styles.text}>Raise Ticket</Text>
    </View>
);

export const StudentMyTicketsScreen = () => (
    <View style={styles.container}>
        <Text style={styles.text}>My Tickets</Text>
    </View>
);

export const StudentProfileScreen = () => (
    <View style={styles.container}>
        <Text style={styles.text}>Student Profile</Text>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF', // Default light background
    },
    text: {
        color: '#1F2937', // Default dark text (gray-800)
    }
});

