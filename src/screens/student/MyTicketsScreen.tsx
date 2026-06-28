import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, TextInput } from 'react-native';
import { useTickets, type Ticket } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';

export const MyTicketsScreen = () => {
    const { getTicketsByUser } = useTickets();
    const { user } = useAuth();
    const navigation = useNavigation<any>();
    const [filter, setFilter] = useState<'All' | 'Pending' | 'Resolved'>('All');
    const [searchQuery, setSearchQuery] = useState('');

    const tickets = getTicketsByUser(user?.id || '');
    const filteredTickets = tickets.filter(t => {
        const matchesFilter = filter === 'All' ? true :
            filter === 'Resolved' ? t.status === 'Resolved' : t.status !== 'Resolved';
        
        const matchesSearch = searchQuery === '' || 
            t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (t.displayId && t.displayId.toLowerCase().includes(searchQuery.toLowerCase())) ||
            t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.location.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesFilter && matchesSearch;
    });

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
            <Text style={styles.ticketCategory}>{item.category}</Text>
            
            <View style={{ marginTop: 8 }}>
                <Text style={styles.ticketDescription} numberOfLines={2}>{item.description}</Text>
                <Text style={styles.ticketDate}>{formatDate(item.createdAt)}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Icon name="arrow-back" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Tickets</Text>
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

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {['All', 'Pending', 'Resolved'].map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        onPress={() => setFilter(tab as any)}
                        style={[
                            styles.tab,
                            filter === tab && styles.activeTab
                        ]}
                    >
                        <Text style={[
                            styles.tabText,
                            filter === tab && styles.activeTabText
                        ]}>{tab}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredTickets}
                renderItem={renderTicketItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="document-text-outline" size={48} color={colors.textSecondary} />
                        <Text style={styles.emptyText}>No tickets found</Text>
                    </View>
                }
            />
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
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
        marginLeft: 16,
    },
    tabsContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#F8FAFC',
    },
    tab: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: '#2563EB',
    },
    tabText: {
        fontWeight: '500',
        color: '#64748B',
    },
    activeTabText: {
        color: '#2563EB',
    },
    listContent: {
        padding: 20,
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
        color: '#2563EB', // blue-600
        fontSize: 12,
        fontWeight: 'bold',
    },
    ticketTitle: {
        color: '#0F172A',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 4,
    },
    ticketCategory: {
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
        marginTop: 4,
        textAlign: 'right',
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
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 80,
    },
    emptyText: {
        color: '#64748B',
        marginTop: 16,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingTop: 16,
        backgroundColor: '#F8FAFC',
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

