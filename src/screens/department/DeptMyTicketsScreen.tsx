import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useTickets, type Ticket } from '../../context/TicketContext';
import { useAuth } from '../../context/AuthContext';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/dateFormatter';

export const DeptMyTicketsScreen = () => {
    const { getTicketsByUser } = useTickets();
    const { user } = useAuth();
    const navigation = useNavigation<any>();

    const myTickets = getTicketsByUser(user?.id || '');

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
            <Text style={styles.ticketTitle}>{item.title}</Text>
            <Text style={styles.ticketSubtitle}>{item.category} • {item.location}</Text>
            <Text style={styles.ticketDate}>{formatDate(new Date(item.createdAt))}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Raised Tickets</Text>
            </View>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {myTickets.length > 0 ? (
                    myTickets.map(ticket => (
                        <View key={ticket.id}>
                            {renderTicketItem({ item: ticket })}
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <Icon name="document-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyStateTitle}>No Tickets Yet</Text>
                        <Text style={styles.emptyStateText}>Tickets you raise will appear here.</Text>
                        <TouchableOpacity 
                            style={styles.raiseButton}
                            onPress={() => navigation.navigate('RaiseTicket')}
                        >
                            <Icon name="add-circle-outline" size={20} color="#FFFFFF" />
                            <Text style={styles.raiseButtonText}>Raise New Ticket</Text>
                        </TouchableOpacity>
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
    header: {
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 20,
        paddingTop: 48,
        paddingBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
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
        marginBottom: 4,
    },
    ticketDate: {
        color: '#94A3B8',
        fontSize: 12,
        textAlign: 'right',
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 60,
    },
    emptyStateTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
        marginTop: 16,
    },
    emptyStateText: {
        color: '#64748B',
        marginTop: 8,
        marginBottom: 24,
    },
    raiseButton: {
        backgroundColor: '#2563EB',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    raiseButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        marginLeft: 8,
    },
});
