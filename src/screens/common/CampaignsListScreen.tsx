import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { usePolls, type Poll } from '../../context/PollContext';
import { useFunds, type Campaign } from '../../context/FundContext';
import { useAuth } from '../../context/AuthContext';

type TabType = 'polls' | 'fundraisers';

export const CampaignsListScreen = () => {
    const navigation = useNavigation<any>();
    const { polls } = usePolls();
    const { campaigns } = useFunds();
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState<TabType>('polls');
    const isAdmin = user?.role === 'admin';

    // Filter logic: Admin sees ALL, Staff sees only THEIR creations
    const visiblePolls = isAdmin
        ? polls
        : polls.filter(p => p.createdBy === user?.id);

    const visibleCampaigns = isAdmin
        ? campaigns
        : campaigns.filter(c => c.createdBy === user?.id);

    const renderPollItem = (poll: Poll) => {
        const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
        const isActive = poll.status === 'active' && new Date(poll.endsAt) > new Date();

        return (
            <TouchableOpacity
                key={poll.id}
                style={styles.card}
                onPress={() => navigation.navigate('PollAnalytics', { pollId: poll.id })}
            >
                <View style={styles.cardHeader}>
                    <View style={[styles.statusBadge, isActive ? styles.activeBadge : styles.endedBadge]}>
                        <View style={[styles.statusDot, isActive ? styles.activeDot : styles.endedDot]} />
                        <Text style={[styles.statusText, isActive ? styles.activeText : styles.endedText]}>
                            {isActive ? 'Live' : 'Ended'}
                        </Text>
                    </View>
                    <Text style={styles.voteCount}>{totalVotes} votes</Text>
                </View>

                <Text style={styles.cardTitle} numberOfLines={2}>{poll.question}</Text>

                <View style={styles.cardFooter}>
                    <Text style={styles.cardMeta}>
                        {poll.options.length} options • {poll.visibility === 'public' ? 'Public' : poll.department}
                    </Text>
                    <Icon name="chevron-forward" size={18} color="#94A3B8" />
                </View>
            </TouchableOpacity>
        );
    };

    const renderCampaignItem = (campaign: Campaign) => {
        const progress = campaign.targetAmount > 0
            ? Math.min((campaign.raisedAmount / campaign.targetAmount) * 100, 100)
            : 0;
        const isActive = campaign.status === 'active' && new Date(campaign.endDate) > new Date();

        return (
            <TouchableOpacity
                key={campaign.id}
                style={styles.card}
                onPress={() => navigation.navigate('CampaignAnalytics', { campaignId: campaign.id })}
            >
                <View style={styles.cardHeader}>
                    <View style={[styles.statusBadge, isActive ? styles.activeBadge : styles.endedBadge]}>
                        <View style={[styles.statusDot, isActive ? styles.activeDot : styles.endedDot]} />
                        <Text style={[styles.statusText, isActive ? styles.activeText : styles.endedText]}>
                            {isActive ? 'Active' : 'Ended'}
                        </Text>
                    </View>
                    <Text style={styles.voteCount}>₹{campaign.raisedAmount.toLocaleString()}</Text>
                </View>

                <Text style={styles.cardTitle} numberOfLines={1}>{campaign.title}</Text>

                {/* Progress bar */}
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>

                <View style={styles.cardFooter}>
                    <Text style={styles.cardMeta}>
                        {campaign.contributors.length} contributors • ₹{campaign.targetAmount.toLocaleString()} goal
                    </Text>
                    <Icon name="chevron-forward" size={18} color="#94A3B8" />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Campaigns</Text>
            </View>

            {/* Toggle Tabs */}
            <View style={styles.toggleContainer}>
                <TouchableOpacity
                    style={[styles.toggleBtn, activeTab === 'polls' && styles.toggleBtnActive]}
                    onPress={() => setActiveTab('polls')}
                >
                    <Icon
                        name="stats-chart"
                        size={16}
                        color={activeTab === 'polls' ? '#FFFFFF' : '#64748B'}
                    />
                    <Text style={[styles.toggleText, activeTab === 'polls' && styles.toggleTextActive]}>
                        Vote Polls
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.toggleBtn, activeTab === 'fundraisers' && styles.toggleBtnActive]}
                    onPress={() => setActiveTab('fundraisers')}
                >
                    <Icon
                        name="heart"
                        size={16}
                        color={activeTab === 'fundraisers' ? '#FFFFFF' : '#64748B'}
                    />
                    <Text style={[styles.toggleText, activeTab === 'fundraisers' && styles.toggleTextActive]}>
                        Fundraisers
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {activeTab === 'polls' ? (
                    visiblePolls.length > 0 ? (
                        visiblePolls.map(renderPollItem)
                    ) : (
                        <View style={styles.emptyState}>
                            <Icon name="stats-chart-outline" size={48} color="#CBD5E1" />
                            <Text style={styles.emptyTitle}>No Polls</Text>
                            <Text style={styles.emptySubtext}>
                                {isAdmin ? 'No polls have been created yet.' : 'You haven\'t created any polls yet.'}
                            </Text>
                        </View>
                    )
                ) : (
                    visibleCampaigns.length > 0 ? (
                        visibleCampaigns.map(renderCampaignItem)
                    ) : (
                        <View style={styles.emptyState}>
                            <Icon name="heart-outline" size={48} color="#CBD5E1" />
                            <Text style={styles.emptyTitle}>No Campaigns</Text>
                            <Text style={styles.emptySubtext}>
                                {isAdmin ? 'No campaigns have been created yet.' : 'You haven\'t created any campaigns yet.'}
                            </Text>
                        </View>
                    )
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: {
        backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 48, paddingBottom: 16,
        borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    },
    headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#0F172A' },
    toggleContainer: {
        flexDirection: 'row', marginHorizontal: 20, marginTop: 16, marginBottom: 8,
        backgroundColor: '#F1F5F9', borderRadius: 14, padding: 4,
    },
    toggleBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 12, borderRadius: 12, gap: 6,
    },
    toggleBtnActive: {
        backgroundColor: '#2563EB',
        shadowColor: '#2563EB', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3,
    },
    toggleText: { fontWeight: 'bold', fontSize: 14, color: '#64748B' },
    toggleTextActive: { color: '#FFFFFF' },
    scrollContent: { padding: 20, paddingBottom: 100 },
    card: {
        backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18,
        marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9',
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 6 },
    activeBadge: { backgroundColor: '#F0FDF4' },
    endedBadge: { backgroundColor: '#F1F5F9' },
    statusDot: { width: 8, height: 8, borderRadius: 4 },
    activeDot: { backgroundColor: '#22C55E' },
    endedDot: { backgroundColor: '#94A3B8' },
    statusText: { fontSize: 12, fontWeight: 'bold' },
    activeText: { color: '#16A34A' },
    endedText: { color: '#94A3B8' },
    voteCount: { color: '#64748B', fontSize: 13, fontWeight: '600' },
    cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A', marginBottom: 10, lineHeight: 24 },
    progressTrack: { height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, overflow: 'hidden', marginBottom: 10 },
    progressFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: 3 },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardMeta: { color: '#94A3B8', fontSize: 12 },
    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyTitle: { fontSize: 18, fontWeight: 'bold', color: '#64748B', marginTop: 16 },
    emptySubtext: { color: '#94A3B8', fontSize: 14, marginTop: 4, textAlign: 'center' },
});
