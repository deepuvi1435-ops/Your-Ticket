import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, TextInput, ScrollView, StyleSheet } from 'react-native';
import { useTickets, type Ticket } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import { usePolls } from '../../context/PollContext';
import { useFunds } from '../../context/FundContext';
import { PollBanner } from '../../components/PollBanner';
import { FundraiserBanner } from '../../components/FundraiserBanner';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';

export const DeptDashboardScreen = () => {
    const { getTicketsByDept, getPublicTickets } = useTickets();
    const { user } = useAuth();
    const navigation = useNavigation<any>();
    const { getPollsForUser } = usePolls();
    const { getCampaignsForUser } = useFunds();
    const [activeFilter, setActiveFilter] = useState('All Tickets');
    const [searchQuery, setSearchQuery] = useState('');

    const activePolls = getPollsForUser();
    const activeCampaigns = getCampaignsForUser();

    // Get tickets for the staff's department
    const deptTickets = getTicketsByDept(user?.department || '');
    const publicTickets = getPublicTickets();

    // specific logic: if filter is 'Public', show public tickets, otherwise dept tickets
    const ticketsToShow = activeFilter === 'Public' ? publicTickets : deptTickets;

    const totalTickets = deptTickets.length;
    const urgentCount = deptTickets.filter(t => t.priority === 'Urgent').length;
    const pendingCount = deptTickets.filter(t => t.status === 'Pending' || t.status === 'Open').length;

    const filteredTickets = ticketsToShow.filter(t => {
        // Status Filter
        const matchesStatus = activeFilter === 'All Tickets' ||
            (activeFilter === 'Open' && (t.status === 'Open' || t.status === 'Pending')) ||
            (activeFilter === 'In Progress' && t.status === 'In Progress') ||
            (activeFilter === 'Resolved' && t.status === 'Resolved') ||
            (activeFilter === 'Urgent' && t.priority === 'Urgent') ||
            activeFilter === 'Public'; // Public filter just shows all public tickets

        // Search Filter
        const matchesSearch = searchQuery === '' || 
            t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (t.displayId && t.displayId.toLowerCase().includes(searchQuery.toLowerCase())) ||
            t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.raisedByName?.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning,';
        if (hour < 18) return 'Good Afternoon,';
        return 'Good Evening,';
    };

    const renderTicketItem = ({ item }: { item: Ticket }) => (
        <TouchableOpacity
            style={styles.ticketCard}
            onPress={() => navigation.navigate('TicketDetail', { ticketId: item.id })}
        >
            <View style={styles.ticketHeader}>
                <View style={styles.row}>
                    <View style={styles.ticketIdBadge}>
                        <Text style={styles.ticketIdText}>#{item.displayId || item.id}</Text>
                    </View>
                    <Text style={styles.timeText}>{formatDate(new Date(item.createdAt))}</Text>
                </View>
                <View style={styles.row}>
                    <View style={[styles.statusBadge, 
                        item.status === 'Resolved' ? styles.statusResolved :
                        item.status === 'In Progress' ? styles.statusInProgress :
                        item.status === 'Open' ? styles.statusPending : styles.statusPending
                    ]}>
                        <View style={[styles.dot, 
                            item.status === 'Resolved' ? styles.dotGreen :
                            item.status === 'In Progress' ? styles.dotBlue :
                            styles.dotOrange
                        ]} />
                        <Text style={[styles.statusText,
                             item.status === 'Resolved' ? styles.statusTextResolved :
                             item.status === 'In Progress' ? styles.statusTextInProgress :
                             styles.statusTextPending
                        ]}>{item.status}</Text>
                    </View>
                </View>
            </View>

            <Text style={styles.ticketTitle}>{item.title}</Text>
            
            <View style={styles.row}>
                <View style={styles.userIconCircle}>
                    <Icon name="person" size={12} color="#64748B" />
                </View>
                <Text style={styles.userName}>
                    {item.isAnonymous ? 'Anonymous' : (item.raisedByName || `Student (${item.raisedBy.substring(0, 6)}...)`)}
                </Text>
            </View>

            <View style={styles.ticketFooter}>
                <View style={styles.row}>
                    <View style={[styles.locationIcon, styles.bgBlue100]}>
                        <Text style={[styles.locationIconText, styles.textBlue]}>
                            {item.location.substring(0, 2).toUpperCase()}
                        </Text>
                    </View>
                    <Text style={styles.locationText}>{item.location}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.detailsText}>Details</Text>
                    <Icon name="arrow-forward" size={16} color={colors.primary} />
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity>
                    <Icon name="menu" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{user?.department ? `${user.department}` : 'Department'}</Text>
                {/* <TouchableOpacity style={styles.notificationWrapper}>
                    <Icon name="notifications" size={24} color={colors.textPrimary} />
                    <View style={styles.notificationDot} />
                </TouchableOpacity> */}
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Profile Section */}
                <View style={styles.profileSection}>
                    <View style={styles.profileImageWrapper}>
                        <Image
                            source={{ uri: `https://ui-avatars.com/api/?name=${user?.name}&background=random` }}
                            style={styles.profileImage}
                        />
                        <View style={styles.onlineStatus} />
                    </View>
                    <View style={styles.profileTextWrapper}>
                        <Text style={styles.greetingText}>{getGreeting()}</Text>
                        <Text style={styles.profileName}>{user?.name}</Text>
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

                {/* Quick Actions: Create Poll & Campaign */}
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                    <TouchableOpacity
                        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0FDF4', paddingVertical: 12, borderRadius: 12, gap: 6, borderWidth: 1, borderColor: '#BBF7D0' }}
                        onPress={() => navigation.navigate('CreatePoll')}
                    >
                        <Icon name="stats-chart" size={18} color="#16A34A" />
                        <Text style={{ color: '#16A34A', fontWeight: 'bold', fontSize: 13 }}>Create Poll</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF7ED', paddingVertical: 12, borderRadius: 12, gap: 6, borderWidth: 1, borderColor: '#FED7AA' }}
                        onPress={() => navigation.navigate('CreateCampaign')}
                    >
                        <Icon name="heart" size={18} color="#EA580C" />
                        <Text style={{ color: '#EA580C', fontWeight: 'bold', fontSize: 13 }}>Create Campaign</Text>
                    </TouchableOpacity>
                </View>

                {/* Active Poll Banners */}
                {activePolls.map(poll => (
                    <PollBanner key={poll.id} poll={poll} />
                ))}

                {/* Active Fundraiser Banners */}
                {activeCampaigns.map(campaign => (
                    <FundraiserBanner key={campaign.id} campaign={campaign} />
                ))}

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

                {/* Stats Cards */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll}>
                    <View style={styles.statCard}>
                        <View style={styles.statHeader}>
                            <Text style={styles.statLabel}>Total</Text>
                            <Icon name="documents" size={16} color="#3B82F6" />
                        </View>
                        <Text style={styles.statValue}>{totalTickets}</Text>
                    </View>
                    <View style={[styles.statCard, styles.statCardUrgent]}>
                        <View style={styles.statHeader}>
                            <Text style={styles.statLabel}>Urgent</Text>
                            <Icon name="alert-circle" size={16} color="#EF4444" />
                        </View>
                        <Text style={styles.statValue}>{urgentCount}</Text>
                    </View>
                    <View style={styles.statCard}>
                        <View style={styles.statHeader}>
                            <Text style={styles.statLabel}>Open</Text>
                            <Icon name="time" size={16} color="#F59E0B" />
                        </View>
                        <Text style={styles.statValue}>{pendingCount}</Text>
                    </View>
                </ScrollView>

                {/* Filters */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    <FilterTab label="All Tickets" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                    <FilterTab label="Open" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                    <FilterTab label="In Progress" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                    <FilterTab label="Resolved" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                    <FilterTab label="Urgent" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                    <FilterTab label="Public" activeFilter={activeFilter} setActiveFilter={setActiveFilter} />
                </ScrollView>

                {/* Ticket List */}
                <View style={styles.listSection}>
                    <View style={styles.listHeader}>
                        <Text style={styles.listTitle}>Department Tickets</Text>
                    </View>

                    {filteredTickets.length > 0 ? (
                        filteredTickets.map(ticket => (
                            <View key={ticket.id}>
                                {renderTicketItem({ item: ticket })}
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>No tickets found.</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const FilterTab = ({ label, activeFilter, setActiveFilter }: { label: string, activeFilter: string, setActiveFilter: (filter: string) => void }) => (
    <TouchableOpacity
        onPress={() => setActiveFilter(label)}
        style={[
            styles.filterTab,
            activeFilter === label ? styles.filterTabActive : styles.filterTabInactive
        ]}
    >
        <Text style={[
            styles.filterText,
            activeFilter === label ? styles.filterTextActive : styles.filterTextInactive
        ]}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 16,
        paddingTop: 48,
        paddingBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
        zIndex: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    notificationWrapper: {
        position: 'relative',
    },
    notificationDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 10,
        height: 10,
        backgroundColor: '#EF4444',
        borderRadius: 5,
        borderWidth: 2,
        borderColor: '#FFFFFF',
    },
    scrollContent: {
        paddingBottom: 20,
    },
    profileSection: {
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileImageWrapper: {
        position: 'relative',
    },
    profileImage: {
        width: 56, // w-14
        height: 56,
        borderRadius: 28,
    },
    onlineStatus: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 16,
        height: 16,
        backgroundColor: '#22C55E', // green-500
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#F8FAFC',
    },
    profileTextWrapper: {
        marginLeft: 16,
    },
    greetingText: {
        color: '#64748B',
        fontWeight: '500',
    },
    profileName: {
        fontSize: 20, // xl
        fontWeight: 'bold',
        color: '#0F172A',
    },
    statsScroll: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    statCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 16, // 2xl
        width: 144, // w-36
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statCardUrgent: {
        borderLeftWidth: 4,
        borderLeftColor: '#EF4444',
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    statLabel: {
        color: '#64748B',
        fontSize: 12,
        fontWeight: 'bold',
    },
    statValue: {
        fontSize: 30, // 3xl
        fontWeight: 'bold',
        color: '#0F172A',
    },
    searchContainer: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    searchInputWrapper: {
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12, // py-3
        borderRadius: 12, // xl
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
    },
    filterScroll: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    filterTab: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 999, // full
        marginRight: 8,
        borderWidth: 1,
    },
    filterTabActive: {
        backgroundColor: '#2563EB', // blue-600
        borderColor: '#2563EB',
    },
    filterTabInactive: {
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0', // slate-200
    },
    filterText: {
        fontWeight: '500',
    },
    filterTextActive: {
        color: '#FFFFFF',
    },
    filterTextInactive: {
        color: '#475569', // slate-600
    },
    listSection: {
        paddingHorizontal: 20,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    viewAllText: {
        color: '#2563EB',
        fontWeight: 'bold',
        fontSize: 14,
    },
    ticketCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 16, // 2xl
        marginBottom: 16,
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
        marginBottom: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ticketIdBadge: {
        backgroundColor: '#F1F5F9', // slate-100
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    ticketIdText: {
        color: '#475569', // slate-600
        fontSize: 12,
        fontWeight: 'bold',
    },
    timeText: {
        color: '#94A3B8', // slate-400
        fontSize: 12,
        marginLeft: 8,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 8,
    },
    statusUrgent: { backgroundColor: '#FEF2F2' },
    statusResolved: { backgroundColor: '#F0FDF4' },
    statusInProgress: { backgroundColor: '#EFF6FF' },
    statusPending: { backgroundColor: '#FFF7ED' },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    dotRed: { backgroundColor: '#EF4444' },
    dotGreen: { backgroundColor: '#22C55E' },
    dotBlue: { backgroundColor: '#3B82F6' },
    dotOrange: { backgroundColor: '#F97316' },
    statusTextUrgent: { color: '#EF4444', fontSize: 12, fontWeight: 'bold' },
    statusTextResolved: { color: '#22C55E', fontSize: 12, fontWeight: 'bold' },
    statusTextInProgress: { color: '#3B82F6', fontSize: 12, fontWeight: 'bold' },
    statusTextPending: { color: '#F97316', fontSize: 12, fontWeight: 'bold' },
    ticketTitle: {
        color: '#0F172A',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 8,
        lineHeight: 24,
    },
    userIconCircle: {
        width: 20,
        height: 20,
        backgroundColor: '#E2E8F0', // slate-200
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    userName: {
        color: '#475569', // slate-600
        fontSize: 14,
        fontWeight: '500',
    },
    ticketFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        marginTop: 12,
        paddingTop: 12,
    },
    locationIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    bgBlue100: { backgroundColor: '#DBEAFE' },
    bgPurple100: { backgroundColor: '#F3E8FF' },
    textBlue: { color: '#2563EB' },
    textPurple: { color: '#9333EA' },
    locationIconText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    locationText: {
        color: '#64748B',
        fontSize: 14,
    },
    detailsText: {
        color: '#2563EB',
        fontWeight: 'bold',
        marginRight: 4,
    },
    statusText: { fontSize: 12, fontWeight: 'bold' },

    mainTabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    mainTab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    mainTabActive: {
        borderBottomColor: '#2563EB',
    },
    mainTabText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#64748B',
    },
    mainTabTextActive: {
        color: '#2563EB',
    },
    ctaButton: {
        backgroundColor: '#2563EB',
        marginHorizontal: 20,
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    ctaText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 32,
    },
    emptyStateText: {
        color: '#94A3B8',
        fontSize: 14,
    },
});
