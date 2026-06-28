import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, Image, TextInput, ScrollView, StyleSheet } from 'react-native';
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

export const AdminDashboardScreen = () => {
    const { tickets } = useTickets();
    const { getActivePolls } = usePolls();
    const { getActiveCampaigns } = useFunds();
    const navigation = useNavigation<any>();
    const [activeTab, setActiveTab] = useState('All Depts');
    const [searchQuery, setSearchQuery] = useState('');

    const activePolls = getActivePolls();
    const activeCampaigns = getActiveCampaigns();
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(null);

    const openCount = tickets.filter(t => t.status === 'Open').length;
    const pendingCount = tickets.filter(t => t.status === 'Pending').length;
    const resolvedCount = tickets.filter(t => t.status === 'Resolved').length;

    // Filter tickets
    const filteredTickets = tickets.filter(ticket => {
        const matchesDept = activeTab === 'All Depts' || ticket.category === activeTab;
        const matchesStatus = activeStatusFilter === null || ticket.status === activeStatusFilter;
        const matchesSearch = searchQuery === '' ||
            ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (ticket.displayId && ticket.displayId.toLowerCase().includes(searchQuery.toLowerCase())) ||
            ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.raisedByName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (ticket.location && ticket.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
            ticket.description.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesDept && matchesSearch && matchesStatus;
    });

    const handleStatusFilter = (status: string) => {
        if (activeStatusFilter === status) {
            setActiveStatusFilter(null); // Toggle off
        } else {
            setActiveStatusFilter(status); // Toggle on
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
                <View style={styles.statusContainer}>
                    <View style={[styles.statusDot, 
                        item.status === 'Resolved' ? { backgroundColor: '#22C55E' } :
                        item.status === 'In Progress' ? { backgroundColor: '#F97316' } :
                        item.status === 'Open' ? { backgroundColor: '#3B82F6' } :
                        { backgroundColor: '#64748B' }
                    ]} />
                    <Text style={[styles.statusText, 
                        item.status === 'Resolved' ? { color: '#16A34A' } :
                        item.status === 'In Progress' ? { color: '#EA580C' } :
                        item.status === 'Open' ? { color: '#2563EB' } :
                        { color: '#475569' }
                    ]}>
                        {item.status}
                    </Text>
                </View>
            </View>
            <Text style={styles.ticketTitle} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.ticketSubtitle}>
                {item.category} • {item.isAnonymous ? `${item.raisedByName} (Anonymous)` : (item.raisedByName || 'Unknown')}
            </Text>
            <View style={styles.footerRow}>
                 <Text style={styles.ticketLocation}>{item.location}</Text>
                 <Text style={styles.ticketDate}>{formatDate(new Date(item.createdAt))}</Text>
            </View>
        </TouchableOpacity>
    );

    const FilterTab = ({ label, activeTab, setActiveTab }: { label: string, activeTab: string, setActiveTab: (tab: string) => void }) => (
        <TouchableOpacity
            onPress={() => setActiveTab(label)}
            style={[
                styles.filterTab,
                activeTab === label ? styles.filterTabActive : styles.filterTabInactive
            ]}
        >
            <Text style={[
                styles.filterText,
                activeTab === label ? styles.filterTextActive : styles.filterTextInactive
            ]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>All Tickets</Text>
                <View style={styles.headerRight}>
                    {/* <TouchableOpacity style={styles.notificationButton}>
                        <Icon name="notifications" size={24} color="#3B82F6" />
                        <View style={styles.notificationDot} />
                    </TouchableOpacity> */}
                    <Image
                        source={{ uri: 'https://ui-avatars.com/api/?name=Admin+User&background=random' }}
                        style={styles.headerAvatar}
                    />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <View style={styles.searchInputWrapper}>
                        <Icon name="search" size={20} color="#94A3B8" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search tickets, IDs, or users..."
                            placeholderTextColor="#94A3B8"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        <TouchableOpacity>
                            <Icon name="options-outline" size={20} color={colors.primary} />
                        </TouchableOpacity>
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
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16, paddingHorizontal: 0 }}>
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

                {/* Dashboard Stats */}
                <View style={styles.statsGrid}>
                    <TouchableOpacity 
                        style={[styles.statCard, activeStatusFilter === 'Open' && styles.activeStatCard]}
                        onPress={() => handleStatusFilter('Open')}
                    >
                        <View style={styles.statHeader}>
                            <View style={[styles.statDot, styles.bgBlue]} />
                            <Text style={styles.statLabel}>Open</Text>
                        </View>
                        <Text style={styles.statValue}>{openCount}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.statCard, activeStatusFilter === 'Pending' && styles.activeStatCard]}
                        onPress={() => handleStatusFilter('Pending')}
                    >
                        <View style={styles.statHeader}>
                            <View style={[styles.statDot, styles.bgOrange]} />
                            <Text style={styles.statLabel}>Pending</Text>
                        </View>
                        <Text style={styles.statValue}>{pendingCount}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.statCardWithoutMargin, activeStatusFilter === 'Resolved' && styles.activeStatCard]}
                        onPress={() => handleStatusFilter('Resolved')}
                    >
                        <View style={styles.statHeader}>
                            <View style={[styles.statDot, styles.bgGreen]} />
                            <Text style={styles.statLabel}>Resolved</Text>
                        </View>
                        <Text style={styles.statValue}>{resolvedCount}</Text>
                    </TouchableOpacity>
                </View>

                {/* Dept Filters */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
                    <FilterTab label="All Depts" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="IT Support" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="Hostel Services" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="Library" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="Maintenance" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="Cleaning" activeTab={activeTab} setActiveTab={setActiveTab} />
                    <FilterTab label="Other" activeTab={activeTab} setActiveTab={setActiveTab} />
                </ScrollView>

                {/* Recent Tickets Header */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Tickets</Text>
                </View>

                {/* Ticket List */}
                <View style={styles.listSection}>
                    {filteredTickets.map(ticket => (
                        <View key={ticket.id}>
                            {renderTicketItem({ item: ticket })}
                        </View>
                    ))}
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity style={styles.fab}>
                <Icon name="add" size={30} color="white" />
            </TouchableOpacity>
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
        fontSize: 20, // xl
        fontWeight: 'bold',
        color: '#0F172A',
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    notificationButton: {
        position: 'relative',
        marginRight: 16,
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
    headerAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E2E8F0',
    },
    scrollContent: {
        paddingBottom: 80,
    },
    searchContainer: {
        padding: 16,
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
    // statsGrid styles
    statsGrid: {
        paddingHorizontal: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    statCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12, // xl
        flex: 1,
        marginRight: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        alignItems: 'flex-start',
    },
    activeStatCard: {
        borderColor: '#2563EB',
        borderWidth: 2,
        backgroundColor: '#EFF6FF',
    },
    statCardWithoutMargin: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12, // xl
        flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        alignItems: 'flex-start',
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    statDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    statLabel: {
        color: '#64748B',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    statValue: {
        fontSize: 24, // 2xl
        fontWeight: 'bold',
        color: '#0F172A',
    },
    filterScroll: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    filterTab: {
        paddingHorizontal: 16,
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
        fontSize: 12,
        fontWeight: 'bold',
    },
    filterTextActive: {
        color: '#FFFFFF',
    },
    filterTextInactive: {
        color: '#64748B',
    },
    sectionHeader: {
        paddingHorizontal: 16,
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: 0.5, // tracking-wider
    },
    listSection: {
        paddingHorizontal: 16,
    },
    ticketCard: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 12,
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
        alignItems: 'center',
        marginBottom: 8,
    },
    ticketIdBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    ticketIdText: {
        color: '#2563EB',
        fontSize: 12,
        fontWeight: 'bold',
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
    bgBlue: { backgroundColor: '#3B82F6' },
    bgOrange: { backgroundColor: '#F97316' },
    bgGreen: { backgroundColor: '#22C55E' },
    bgSlate: { backgroundColor: '#64748B' },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    ticketTitle: {
        color: '#0F172A',
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
    },
    ticketSubtitle: {
        color: '#64748B',
        fontSize: 14,
        marginBottom: 8,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 20,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0F172A',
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
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ticketLocation: {
        color: '#94A3B8',
        fontSize: 12,
    },
    ticketDate: {
        color: '#94A3B8',
        fontSize: 12,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        backgroundColor: '#2563EB', // blue-600
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
});
