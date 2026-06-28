import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import type { RootStackParamList } from '../../navigation/StudentStack';
import { useAuth } from '../../context/AuthContext';

type TicketSuccessRouteProp = RouteProp<RootStackParamList, 'TicketSuccess'>;

export const TicketSuccessScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<TicketSuccessRouteProp>();
    const { ticketId } = route.params;
    const { user } = useAuth();

    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';

    const handleViewStatus = () => {
        // Navigate to ticket list screen
        if (isStaff) {
            navigation.navigate('DeptTabs', { screen: 'Dashboard' });
        } else if (isAdmin) {
            // Navigate to the My Tickets tab in Admin Tabs
            navigation.navigate('AdminTabs', { screen: 'MyTickets' });
        } else {
            navigation.navigate('MyTickets');
        }
    };

    const handleHome = () => {
        if (isStaff) {
            navigation.reset({
                index: 0,
                routes: [{
                    name: 'DeptTabs',
                    state: {
                        routes: [{ name: 'Dashboard' }],
                    },
                }],
            });
        } else if (isAdmin) {
            navigation.reset({
                index: 0,
                routes: [{
                    name: 'AdminStack',
                    state: {
                        routes: [{
                            name: 'AdminTabs',
                            state: {
                                routes: [{ name: 'Dashboard' }],
                            }
                        }],
                    },
                }],
            });
        } else {
            navigation.reset({
                index: 0,
                routes: [{
                    name: 'StudentTabs',
                    state: {
                        routes: [{ name: 'Home' }],
                    },
                }],
            });
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                
                {/* Success Icon */}
                <View style={styles.iconContainer}>
                    <Icon name="checkmark" size={48} color="#FFFFFF" />
                </View>

                {/* Text */}
                <Text style={styles.title}>Ticket Sent!</Text>
                <Text style={styles.subtitle}>
                    We've received your request. Our support team will review it shortly.
                </Text>

                {/* Ticket ID Box */}
                <Text style={styles.refLabel}>TICKET REFERENCE</Text>
                <View style={styles.refContainer}>
                     <Icon name="ticket-outline" size={24} color="#94A3B8" style={{ marginRight: 8 }} />
                    <Text style={styles.refText}>#{ticketId}</Text>
                </View>
                <Text style={styles.refSubtext}>Keep this ID handy for future correspondence.</Text>

                {/* Buttons */}
                <TouchableOpacity style={styles.primaryButton} onPress={handleViewStatus}>
                    <Icon name="eye-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryButtonText}>View Ticket Status</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.secondaryButton} onPress={handleHome}>
                    <Text style={styles.secondaryButtonText}>Back to Home</Text>
                </TouchableOpacity>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // slate-50 (White Theme Background)
        justifyContent: 'center',
        padding: 24,
    },
    content: {
        alignItems: 'center',
    },
    iconContainer: {
        width: 100,
        height: 100,
        backgroundColor: '#2563EB', // blue-600
        borderRadius: 50,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#0F172A', // slate-900
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#64748B', // slate-500
        textAlign: 'center',
        marginBottom: 40,
        lineHeight: 24,
    },
    refLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#94A3B8', // slate-400
        letterSpacing: 1.5,
        marginBottom: 12,
    },
    refContainer: {
        backgroundColor: '#1E293B', // slate-800 (Dark box for contrast)
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        marginBottom: 12,
        width: '100%',
    },
    refText: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: 'monospace',
    },
    refSubtext: {
        fontSize: 12,
        color: '#94A3B8',
        marginBottom: 48,
    },
    primaryButton: {
        backgroundColor: '#2563EB',
        width: '100%',
        height: 56,
        borderRadius: 28, // Pill shape
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        paddingVertical: 16,
    },
    secondaryButtonText: {
        color: '#64748B',
        fontSize: 16,
        fontWeight: '500',
    },
});
