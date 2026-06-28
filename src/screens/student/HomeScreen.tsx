import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, TextInput } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTickets, type Ticket } from '../../context/TicketContext';
import { usePolls } from '../../context/PollContext';
import { useFunds } from '../../context/FundContext';
import { PollBanner } from '../../components/PollBanner';
import { FundraiserBanner } from '../../components/FundraiserBanner';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';

export const StudentHomeScreen = () => {
    const { user } = useAuth();
    const { getTicketsByUser, getPublicTickets } = useTickets();
    const { getPollsForUser } = usePolls();
    const { getCampaignsForUser } = useFunds();
    const navigation = useNavigation<any>();

    const activePolls = getPollsForUser();
    const activeCampaigns = getCampaignsForUser();

    const [searchQuery, setSearchQuery] = useState('');

    const myTickets = getTicketsByUser(user?.id || '');
    const openCount = myTickets.filter(t => t.status === 'Open' || t.status === 'Pending').length;
    const inProgressCount = myTickets.filter(t => t.status === 'In Progress').length;
    const resolvedCount = myTickets.filter(t => t.status === 'Resolved').length;

    const filteredTickets = myTickets.filter(t => 
        searchQuery === '' || 
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (t.displayId && t.displayId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Resolved': return styles.statusResolved;
            case 'In Progress': return styles.statusInProgress;
            default: return styles.statusPending;
        }
    };

    const getStatusTextStyle = (status: string) => {
        switch (status) {
            case 'Resolved': return styles.statusTextResolved;
            case 'In Progress': return styles.statusTextInProgress;
            default: return styles.statusTextPending;
        }
    };

    const renderTicketItem = ({ item }: { item: Ticket }) => (
        <TouchableOpacity
            style={styles.ticketCard}
            onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
        >
            <View style={styles.ticketHeader}>
                <View style={styles.ticketIdBadge}>
                    <Text style={styles.ticketIdText}>#{item.displayId || item.id}</Text>
                </View>
                <View style={{flexDirection: 'row', gap: 12, alignItems: 'center'}}>
                     {/* Priority Badge (Pill) */}
                    <View style={[styles.priorityBadge, { 
                        backgroundColor: 
                            item.priority === 'High' || item.priority === 'Urgent' ? '#FEF2F2' : 
                            item.priority === 'Medium' ? '#FFFBEB' : 
                            '#F0FDF4',
                         borderColor: 
                            item.priority === 'High' || item.priority === 'Urgent' ? '#EF4444' : 
                            item.priority === 'Medium' ? '#F59E0B' : 
                            '#22C55E' 
                    }]}>
                         <Text style={{ 
                             fontSize: 10, 
                             fontWeight: 'bold', 
                             color: 
                                item.priority === 'High' || item.priority === 'Urgent' ? '#EF4444' : 
                                item.priority === 'Medium' ? '#F59E0B' : 
                                '#15803D' 
                         }}>
                            {item.priority || 'Medium'}
                         </Text>
                    </View>

                    {/* Status (Dot + Text) */}
                    <View style={styles.statusContainer}>
                        <View style={[styles.statusDot, 
                            item.status === 'Resolved' ? { backgroundColor: '#22C55E' } :
                            item.status === 'In Progress' ? { backgroundColor: '#F97316' } :
                            { backgroundColor: '#64748B' }
                        ]} />
                        <Text style={[styles.statusText, 
                            item.status === 'Resolved' ? { color: '#16A34A' } :
                            item.status === 'In Progress' ? { color: '#EA580C' } :
                            { color: '#475569' }
                        ]}>
                            {item.status}
                        </Text>
                    </View>
                </View>
            </View>
            <Text style={styles.ticketTitle}>{item.title}</Text>
            <Text style={styles.ticketSubtitle} numberOfLines={1}>{item.category} • {item.location}</Text>
            
            <View style={{ marginTop: 8 }}>
                <Text style={styles.ticketDescription} numberOfLines={2}>{item.description}</Text>
                <Text style={styles.ticketDate}>{formatDate(item.createdAt)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.welcomeText}>Welcome back!</Text>
                        <Text style={styles.userName}>{user?.name}</Text>
                    </View>
                    {/* <TouchableOpacity style={styles.notificationButton}>
                        <Icon name="notifications-outline" size={24} color={colors.textSecondary} />
                    </TouchableOpacity> */}
                </View>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <Icon name="search" size={20} color="#94A3B8" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search tickets..."
                            placeholderTextColor="#94A3B8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* Raise Ticket CTA */}
                <TouchableOpacity
                    style={styles.ctaButton}
                    onPress={() => navigation.navigate('RaiseTicket')}
                >
                    <Icon name="add-circle-outline" size={24} color="white" />
                    <Text style={styles.ctaText}>Raise New Ticket</Text>
                </TouchableOpacity>

                {/* Active Poll Banners */}
                {activePolls.map(poll => (
                    <PollBanner key={poll.id} poll={poll} />
                ))}

                {/* Active Fundraiser Banners */}
                {activeCampaigns.map(campaign => (
                    <FundraiserBanner key={campaign.id} campaign={campaign} />
                ))}

                {/* Stats */}
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { marginRight: 8 }]}>
                        <View style={[styles.statIcon, { backgroundColor: '#DBEAFE' }]}>
                            <Icon name="mail-open-outline" size={24} color="#2563EB" />
                        </View>
                        <Text style={styles.statCount}>{openCount}</Text>
                        <Text style={styles.statLabel}>Open</Text>
                    </View>
                    <View style={[styles.statCard, { marginHorizontal: 4 }]}>
                        <View style={[styles.statIcon, styles.statIconOrange]}>
                            <Icon name="time-outline" size={24} color="#F97316" />
                        </View>
                        <Text style={styles.statCount}>{inProgressCount}</Text>
                        <Text style={styles.statLabel}>Progress</Text>
                    </View>
                    <View style={[styles.statCard, { marginLeft: 8 }]}>
                        <View style={[styles.statIcon, styles.statIconGreen]}>
                            <Icon name="checkmark-circle-outline" size={24} color="#22C55E" />
                        </View>
                        <Text style={styles.statCount}>{resolvedCount}</Text>
                        <Text style={styles.statLabel}>Resolved</Text>
                    </View>
                </View>

                {/* Recent Activity */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Activity</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('MyTickets')}>
                        <Text style={styles.viewAllText}>View All</Text>
                    </TouchableOpacity>
                </View>

                {filteredTickets.slice(0, 3).map(ticket => (
                    <View key={ticket.id}>
                        {renderTicketItem({ item: ticket })}
                    </View>
                ))}

                {/* Public Announcements */}
                {getPublicTickets().length > 0 && (
                    <View style={{ marginTop: 24 }}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Public Announcements</Text>
                        </View>
                        {getPublicTickets().slice(0, 5).map(ticket => (
                            <View key={ticket.id}>
                                {renderTicketItem({ item: ticket })}
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    scrollContent: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 16,
    },
    welcomeText: {
        color: '#64748B', // slate-500
        fontSize: 18,
    },
    userName: {
        fontSize: 30, // 3xl
        fontWeight: 'bold',
        color: '#0F172A', // slate-900
    },
    notificationButton: {
        width: 40,
        height: 40,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    ctaButton: {
        backgroundColor: '#2563EB', // blue-600
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 10,
    },
    ctaText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 18,
        marginLeft: 8,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    statCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 16,
        flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    statIconOrange: {
        backgroundColor: '#FFEDD5', // orange-100
    },
    statIconGreen: {
        backgroundColor: '#DCFCE7', // green-100
    },
    statCount: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    statLabel: {
        color: '#64748B',
        fontSize: 12, // xs
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 4,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    viewAllText: {
        color: '#2563EB',
        fontWeight: '500',
    },
    ticketCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12, // Reverted to xl
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    ticketIdBadge: {
        backgroundColor: '#EFF6FF', // blue-100
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    ticketIdText: {
        color: '#2563EB',
        fontSize: 12,
        fontWeight: 'bold',
    },
    ticketTitle: {
        color: '#0F172A',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 4,
    },
    ticketSubtitle: {
        color: '#64748B',
        fontSize: 14,
        marginBottom: 8,
    },
    ticketDescription: {
        color: '#64748B',
        fontSize: 14,
        marginBottom: 8,
        lineHeight: 20,
    },
    ticketDate: {
         color: '#94A3B8',
         fontSize: 12,
         textAlign: 'right',
         marginTop: 4,
    },
    priorityBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    statusResolved: {
        backgroundColor: '#F0FDF4',
    },
    statusInProgress: {
        backgroundColor: '#FFF7ED',
    },
    statusPending: {
        backgroundColor: '#F1F5F9',
    },
    statusTextResolved: {
        color: '#16A34A',
    },
    statusTextInProgress: {
        color: '#EA580C',
    },
    statusTextPending: {
        color: '#475569',
    },
    searchContainer: {
        paddingHorizontal: 0,
        marginBottom: 20,
    },
    searchInputWrapper: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        color: '#0F172A',
        padding: 0,
        fontSize: 16,
    },
});

