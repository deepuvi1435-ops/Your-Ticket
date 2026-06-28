import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Switch, Image, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTickets, type Ticket } from '../../context/TicketContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';
import { useTheme } from '../../context/ThemeContext';

export const ProfileScreen = () => {
    const { user, logout } = useAuth();
    const { getTicketsByUser } = useTickets();
    const navigation = useNavigation<any>();
    const { isDarkMode, toggleTheme } = useTheme();

    const isStudent = user?.role === 'student';
    const isAdmin = user?.role === 'admin';
    const myTickets = (isStudent || isAdmin) ? getTicketsByUser(user?.id || '') : [];
    const recentTickets = myTickets.slice(0, 3);

    const renderTicketItem = (ticket: Ticket) => (
        <TouchableOpacity
            key={ticket.id}
            style={styles.ticketCard}
            onPress={() => navigation.navigate('TicketDetail', { ticketId: ticket.id })}
        >
            <View style={styles.ticketHeader}>
                <Text style={styles.ticketId}>#{ticket.displayId || ticket.id}</Text>
                <View style={[styles.statusBadge, 
                    ticket.status === 'Resolved' ? styles.statusResolved :
                    ticket.status === 'In Progress' ? styles.statusInProgress : styles.statusOpen
                ]}>
                    <Text style={[styles.statusText,
                        ticket.status === 'Resolved' ? styles.statusTextResolved :
                        ticket.status === 'In Progress' ? styles.statusTextInProgress : styles.statusTextOpen
                    ]}>{ticket.status}</Text>
                </View>
            </View>
            <Text style={styles.ticketTitle} numberOfLines={1}>{ticket.title}</Text>
            <Text style={styles.ticketDate}>{formatDate(new Date(ticket.createdAt))}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.profileContainer}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: 'https://ui-avatars.com/api/?name=' + user?.name + '&background=2563EB&color=fff' }}
                            style={styles.avatar}
                        />
                        <View style={styles.onlineStatus} />
                    </View>
                    <Text style={styles.userName}>{user?.name}</Text>
                    <Text style={styles.userRole}>
                        {user?.role === 'student' ? 'Student' : user?.role === 'staff' ? 'Staff' : 'Administrator'} • {user?.department || 'Main Campus'}
                    </Text>
                </View>
            </View>

            {/* Settings */}
            <ScrollView contentContainerStyle={styles.settingsContainer}>
                {/* Recent Tickets for Students & Admins */}
                {(isStudent || isAdmin) && recentTickets.length > 0 && (
                    <View style={{ marginBottom: 24 }}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Recent Tickets</Text>
                            <TouchableOpacity onPress={() => navigation.navigate('MyTickets')}>
                                <Text style={styles.viewAllText}>View All</Text>
                            </TouchableOpacity>
                        </View>
                        {recentTickets.map(renderTicketItem)}
                    </View>
                )}

                <Text style={styles.sectionTitle}>Settings</Text>

                <View style={[styles.settingItem, styles.rowBetween]}>
                    <View style={styles.row}>
                        <View style={styles.iconContainer}>
                            <Icon name={isDarkMode ? 'moon' : 'sunny'} size={20} color={colors.textSecondary} />
                        </View>
                        <Text style={styles.settingText}>Dark Mode</Text>
                    </View>
                    <Switch
                        value={isDarkMode}
                        onValueChange={toggleTheme}
                        trackColor={{ false: '#CBD5E1', true: colors.primary }}
                        thumbColor={'#FFFFFF'}
                    />
                </View>

                {/* <TouchableOpacity style={[styles.settingItem, styles.rowBetween]}>
                    <View style={styles.row}>
                        <View style={styles.iconContainer}>
                            <Icon name="notifications-outline" size={20} color={colors.textSecondary} />
                        </View>
                        <Text style={styles.settingText}>Notifications</Text>
                    </View>
                    <Icon name="chevron-forward" size={20} color={colors.textSecondaryDark} />
                </TouchableOpacity> */}

                <TouchableOpacity
                    onPress={logout}
                    style={styles.logoutButton}
                >
                    <Icon name="log-out-outline" size={20} color={colors.error} />
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFFFFF',
        paddingBottom: 32,
        paddingTop: 48,
        borderBottomLeftRadius: 32, // rounded-b-3xl
        borderBottomRightRadius: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    profileContainer: {
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 96, // w-24
        height: 96,
        borderRadius: 48,
        borderWidth: 4,
        borderColor: '#F1F5F9', // slate-100
    },
    onlineStatus: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#22C55E', // green-500
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    userName: {
        fontSize: 24, // text-2xl
        fontWeight: 'bold',
        color: '#0F172A', // slate-900
        marginTop: 16,
    },
    userRole: {
        color: '#64748B', // slate-500
        fontWeight: '500',
        marginTop: 4,
    },
    settingsContainer: {
        padding: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    settingItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    rowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        backgroundColor: '#F1F5F9', // slate-100
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    settingText: {
        color: '#334155', // slate-700
        fontWeight: '500',
        marginLeft: 12,
    },
    logoutButton: {
        backgroundColor: '#FEF2F2', // red-50
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 32,
    },
    logoutText: {
        color: '#EF4444', // red-500
        fontWeight: 'bold',
        marginLeft: 8,
    },
    // Ticket card styles
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    viewAllText: {
        color: '#2563EB',
        fontWeight: '600',
    },
    ticketCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    ticketId: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#2563EB',
    },
    ticketTitle: {
        fontWeight: '600',
        color: '#0F172A',
        marginBottom: 4,
    },
    ticketDate: {
        fontSize: 12,
        color: '#94A3B8',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
    },
    statusOpen: {
        backgroundColor: '#FEF3C7',
    },
    statusInProgress: {
        backgroundColor: '#FFF7ED',
    },
    statusResolved: {
        backgroundColor: '#F0FDF4',
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    statusTextOpen: {
        color: '#D97706',
    },
    statusTextInProgress: {
        color: '#EA580C',
    },
    statusTextResolved: {
        color: '#16A34A',
    },
});

